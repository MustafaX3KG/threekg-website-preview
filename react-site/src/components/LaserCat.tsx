import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Interactive footer cat.
 * - Vanilla three.js scene layered under footer content (canvas z-index: -10,
 *   its parent creates a stacking context so it paints above the footer
 *   background but below the text/links).
 * - Pointer over the footer becomes a red laser dot mapped onto the cat's
 *   ground plane; the cat chases, crouches and pounces.
 * - Idle behaviour: grooming (lick paw, face wipe), blinking, tail sway.
 * - Reduced motion: static cat, no loop, normal cursor.
 */

// palette (matches footer inverse background + --color-accent laser)
const FUR_W = 0xf3efe6;
const FUR_B = 0x232323;
const SKIN = 0xf0a3a3;
const EYE = 0x9cc069;

type Mode = "settle" | "chase" | "crouch" | "pounce" | "bat" | "paw" | "groom";

interface CatRig {
  root: THREE.Group; // position on ground, yaw = heading
  body: THREE.Group; // bob / crouch / pitch
  head: THREE.Group; // yaw + pitch toward laser
  eyeL: THREE.Mesh;
  eyeR: THREE.Mesh;
  legFL: THREE.Group;
  legFR: THREE.Group;
  legBL: THREE.Group;
  legBR: THREE.Group;
  tongue: THREE.Object3D;
  tail: THREE.Group[];
}

function buildCat(): CatRig {
  const furW = new THREE.MeshStandardMaterial({ color: FUR_W, roughness: 0.85 });
  const furB = new THREE.MeshStandardMaterial({ color: FUR_B, roughness: 0.9 });
  const skin = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.7 });
  const eyeM = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.3 });
  const irisM = new THREE.MeshStandardMaterial({ color: EYE, roughness: 0.25 });

  const root = new THREE.Group();
  const body = new THREE.Group();
  body.position.y = 0.42;
  root.add(body);

  // torso (long axis = z, cat faces +z)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.66, 6, 14), furW);
  torso.rotation.x = Math.PI / 2;
  body.add(torso);

  // black saddle patch
  const patch = new THREE.Mesh(new THREE.CapsuleGeometry(0.345, 0.34, 4, 12), furB);
  patch.rotation.x = Math.PI / 2;
  patch.position.set(0.05, 0.05, -0.22);
  body.add(patch);

  // haunches
  for (const s of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), furW);
    h.position.set(s * 0.24, -0.02, -0.45);
    h.scale.set(0.8, 1, 1.15);
    body.add(h);
  }
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), furW);
  chest.position.set(0, -0.02, 0.42);
  body.add(chest);

  // head
  const head = new THREE.Group();
  head.position.set(0, 0.34, 0.62);
  body.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 16), furW);
  skull.scale.set(1, 0.95, 0.95);
  head.add(skull);
  // black cap over left ear/eye area
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.305, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), furB);
  cap.rotation.z = 0.55;
  cap.scale.set(1, 0.95, 0.95);
  head.add(cap);

  // muzzle
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfdfaf3, roughness: 0.8 }));
  muzzle.position.set(0, -0.09, 0.24);
  muzzle.scale.set(1.15, 0.8, 0.9);
  head.add(muzzle);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), skin);
  nose.position.set(0, -0.03, 0.345);
  head.add(nose);
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.015, 0.14), skin);
  tongue.position.set(0, -0.1, 0.32);
  tongue.visible = false;
  head.add(tongue);

  // ears
  const earGeo = new THREE.ConeGeometry(0.11, 0.26, 8);
  const earL = new THREE.Mesh(earGeo, furB);
  earL.position.set(-0.18, 0.3, 0.02);
  earL.rotation.z = 0.3;
  earL.rotation.x = -0.15;
  head.add(earL);
  const earR = new THREE.Mesh(earGeo, furW);
  earR.position.set(0.18, 0.3, 0.02);
  earR.rotation.z = -0.3;
  earR.rotation.x = -0.15;
  head.add(earR);

  // eyes
  const mkEye = (s: number) => {
    const g = new THREE.Group() as unknown as THREE.Mesh; // typed loosely, used as Object3D
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), irisM);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeM);
    pupil.position.z = 0.05;
    pupil.scale.set(0.7, 1.6, 0.8);
    g.add(ball, pupil);
    g.position.set(s * 0.13, 0.06, 0.25);
    g.rotation.y = s * -0.28;
    return g as unknown as THREE.Mesh;
  };
  const eyeL = mkEye(-1);
  const eyeR = mkEye(1);
  head.add(eyeL, eyeR);

  // legs (pivot at hip/shoulder)
  const mkLeg = (color: THREE.MeshStandardMaterial, x: number, z: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, -0.18, z);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 4, 10), color);
    upper.position.y = -0.2;
    pivot.add(upper);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), color);
    paw.position.y = -0.42;
    paw.scale.set(1, 0.65, 1.2);
    pivot.add(paw);
    body.add(pivot);
    return pivot;
  };
  const legFL = mkLeg(furW, -0.22, 0.4);
  const legFR = mkLeg(furW, 0.22, 0.4);
  const legBL = mkLeg(furW, -0.24, -0.44);
  const legBR = mkLeg(furW, 0.24, -0.44);

  // tail chain
  const tail: THREE.Group[] = [];
  let parent: THREE.Object3D = body;
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Group();
    seg.position.set(0, i === 0 ? 0.05 : 0, i === 0 ? -0.74 : -0.19);
    const mat = i === 4 ? furB : i === 0 ? furB : furW;
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.055 - i * 0.005, 0.2, 3, 8), mat);
    m.rotation.x = Math.PI / 2;
    m.position.z = -0.1;
    seg.add(m);
    parent.add(seg);
    parent = seg;
    tail.push(seg);
  }
  // base tail curve
  tail[0].rotation.x = 0.85;
  tail[1].rotation.x = -0.35;
  tail[2].rotation.x = 0.5;
  tail[3].rotation.x = -0.15;

  return { root, body, head, eyeL, eyeR, legFL, legFR, legBL, legBR, tongue, tail };
}

interface Controller {
  dispose: () => void;
}

function createScene(container: HTMLElement, host: HTMLElement, reduced: boolean): Controller {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 3.6, 3.1);
  camera.lookAt(0, 0, 0.1);

  // lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(2.5, 5, 2);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 0.7);
  rim.position.set(-3, 3, -3);
  scene.add(rim);

  // soft ground shadow via gradient blob texture
  const blobTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    g.addColorStop(0, "rgba(0,0,0,0.5)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const blob = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1.6),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.01;
  scene.add(blob);

  const cat = buildCat();
  if (reduced) {
    // static seated pose
    cat.root.position.set(0, 0, 0.4);
    cat.head.rotation.set(-0.12, 0, 0.1);
    scene.add(cat.root);
    resize();
    renderer.render(scene, camera);
    return { dispose };
  }
  scene.add(cat.root);

  // ground-plane bounds (recomputed on resize by unprojecting corners)
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const bounds = { minX: -5, maxX: 5, minZ: -1.2, maxZ: 1.2 };
  const ndc = [new THREE.Vector2(-1, -1), new THREE.Vector2(1, -1), new THREE.Vector2(1, 1), new THREE.Vector2(-1, 1)];
  function computeBounds() {
    const pts = ndc.map((n) => {
      const v = new THREE.Vector3(n.x, n.y, 0.5).unproject(camera);
      v.sub(camera.position).normalize();
      const t = -camera.position.y / v.y;
      return camera.position.clone().add(v.multiplyScalar(t));
    });
    bounds.minX = Math.min(...pts.map((p) => p.x)) + 0.9;
    bounds.maxX = Math.max(...pts.map((p) => p.x)) - 0.9;
    bounds.minZ = Math.min(...pts.map((p) => p.z)) + 0.55;
    bounds.maxZ = Math.max(...pts.map((p) => p.z)) - 0.35;
  }

  function resize() {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    computeBounds();
  }
  resize();

  // ---------------- input ----------------
  const laser = new THREE.Vector3(0, 0, 0);
  const laserSeen = new THREE.Vector3(0, 0, 0);
  const laserVel = new THREE.Vector3();
  let laserActive = false;
  let finePointer = window.matchMedia("(pointer: fine)").matches;

  let active = false; // footer on screen
  let cursorClassOn = false;

  function clampToBounds(p: THREE.Vector3) {
    p.x = THREE.MathUtils.clamp(p.x, bounds.minX, bounds.maxX);
    p.z = THREE.MathUtils.clamp(p.z, bounds.minZ, bounds.maxZ);
  }

  function floorFromEvent(e: PointerEvent): THREE.Vector3 {
    const r = host.getBoundingClientRect();
    const nd = new THREE.Vector2(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1
    );
    const v = new THREE.Vector3(nd.x, nd.y, 0.5).unproject(camera);
    v.sub(camera.position).normalize();
    const t = -camera.position.y / v.y;
    const p = camera.position.clone().add(v.multiplyScalar(t));
    clampToBounds(p);
    return p;
  }

  function placeLaser(e: PointerEvent) {
    const p = floorFromEvent(e);
    laserVel.copy(p).sub(laser).divideScalar(1 / 60); // approx instantaneous velocity
    laser.copy(p);
    laserSeen.lerp(p, 0.55); // playful reaction delay
    if (!laserActive) {
      laserActive = true;
      laserSeen.copy(p);
    }
    if (finePointer && !cursorClassOn && !reduced) {
      cursorClassOn = true;
      host.classList.add("laser-on");
    }
    const dot = dotEl;
    if (dot) {
      dot.style.opacity = "1";
      dot.style.transform = `translate(${e.clientX - 7}px, ${e.clientY - 7}px) scale(1)`;
    }
  }

  function deactivate() {
    laserActive = false;
    cursorClassOn = false;
    host.classList.remove("laser-on");
    if (dotEl) dotEl.style.opacity = "0";
  }

  let dotEl: HTMLElement | null = null;

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen" && e.buttons === 0) return;
    placeLaser(e);
  };
  const onLeave = () => deactivate();
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "touch") placeLaser(e);
  };
  const onTouchMove = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) {
      const r = host.getBoundingClientRect();
      if (t.clientY >= r.top && t.clientY <= r.bottom) {
        placeLaser({ clientX: t.clientX, clientY: t.clientY, pointerType: "touch" } as PointerEvent);
      }
    }
    // allow page scrolling: no preventDefault
  };

  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);
  host.addEventListener("pointerdown", onDown);
  host.addEventListener("touchmove", onTouchMove, { passive: true });

  const mo = new MutationObserver(updateDotRef);
  function updateDotRef() {
    dotEl = host.querySelector<HTMLElement>("[data-laser-dot]") ?? dotEl;
  }
  updateDotRef();
  mo.observe(host, { childList: true, subtree: true });

  // ---------------- cat brain ----------------
  let mode: Mode = "groom";
  let modeT = 0;
  let cool = 0;
  let staticT = 0;
  let blinkT = 2 + Math.random() * 3;
  let blinkPhase = 0;
  const vel = new THREE.Vector3();
  const home = new THREE.Vector3(0, 0, 0.6);
  const pounceFrom = new THREE.Vector3();
  const pounceTo = new THREE.Vector3();
  cat.root.position.set(0, 0, 0.6);

  const tmp = new THREE.Vector3();
  const prevPos = new THREE.Vector3();
  let visT = 0;

  function setMode(m: Mode) {
    mode = m;
    modeT = 0;
  }

  function step(dt: number) {
    visT += dt;
    // smooth the seen laser toward the real one (reaction delay)
    laserSeen.lerp(laser, Math.min(1, dt * 5.5));

    const root = cat.root;
    prevPos.copy(root.position);

    // laser stillness
    const lv = laserVel.length();
    if (laserActive && lv < 0.035) staticT += dt;
    else staticT = 0;

    const d = tmp.copy(laserSeen).sub(root.position);
    const dist = Math.hypot(d.x, d.z);

    cool = Math.max(0, cool - dt);
    modeT += dt;

    // ------- state transitions -------
    if (!laserActive) {
      if (mode !== "groom" && mode !== "settle") setMode("settle");
    } else {
      if (mode === "groom" || mode === "settle") setMode("chase");
      if (mode === "chase") {
        if (dist < 1.45 && cool <= 0) setMode("crouch");
        else if (dist > 0.25 && staticT > 0.9 && dist > 1.4) setMode("chase");
        else if (staticT > 0.9 && dist <= 1.2 && cool <= 0) setMode("paw");
      }
    }
    if (mode === "crouch" && modeT > 0.45) {
      pounceFrom.copy(root.position);
      pounceTo.copy(laserSeen);
      clampToBounds(pounceTo);
      setMode("pounce");
    }
    if (mode === "pounce" && modeT > 0.4) {
      cool = 1.4;
      setMode("bat");
    }
    if (mode === "bat" && modeT > 0.5) setMode(laserActive ? "chase" : "settle");
    if (mode === "paw" && modeT > 1.6) setMode(laserActive ? "paw" : "settle");

    // ------- locomotion -------
    let speed = 0;
    const desired = new THREE.Vector3();
    switch (mode) {
      case "chase": {
        const lead = tmp.copy(laserSeen).addScaledVector(laserVel, 0.22);
        clampToBounds(lead);
        const dir = lead.sub(root.position);
        const dd = Math.hypot(dir.x, dir.z);
        if (dd > 0.12) {
          desired.set(dir.x / dd, 0, dir.z / dd).multiplyScalar(THREE.MathUtils.clamp(dd * 2.6, 0.35, 3.4));
        }
        break;
      }
      case "settle": {
        const dir = home.clone().sub(root.position);
        const dd = Math.hypot(dir.x, dir.z);
        if (dd > 0.15) desired.copy(dir.normalize()).multiplyScalar(1.1);
        else setMode("groom");
        break;
      }
      case "pounce": {
        const p = THREE.MathUtils.clamp(modeT / 0.4, 0, 1);
        root.position.lerpVectors(pounceFrom, pounceTo, easeOut(p));
        root.position.y = Math.sin(p * Math.PI) * 0.85;
        speed = 3;
        break;
      }
      default:
        break;
    }
    if (mode !== "pounce") {
      vel.lerp(desired, Math.min(1, dt * 3.2));
      root.position.x = THREE.MathUtils.clamp(root.position.x + vel.x * dt, bounds.minX, bounds.maxX);
      root.position.z = THREE.MathUtils.clamp(root.position.z + vel.z * dt, bounds.minZ, bounds.maxZ);
      root.position.y = 0;
      speed = vel.length();
    }

    // heading (smooth turn)
    const facing = laserActive ? laserSeen : mode === "settle" ? home : null;
    if (facing) {
      const ang = Math.atan2(facing.x - root.position.x, facing.z - root.position.z);
      const cur = root.rotation.y;
      let diff = ang - cur;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      root.rotation.y = cur + diff * Math.min(1, dt * 4.5);
    }

    // ------- limb animation -------
    resetPose();
    const walk = Math.min(1, speed / 2.6);
    const stride = visT * (7 + speed * 3);
    if (walk > 0.02) {
      swing(cat.legFL, stride, walk);
      swing(cat.legBR, stride, walk);
      swing(cat.legFR, stride + Math.PI, walk);
      swing(cat.legBL, stride + Math.PI, walk);
      cat.body.position.y = 0.42 + Math.abs(Math.sin(stride * 0.5)) * 0.035 * walk;
    }

    switch (mode) {
      case "crouch": {
        const p = Math.min(1, modeT / 0.45);
        cat.body.position.y = 0.42 - 0.16 * p;
        cat.body.rotation.x = 0.22 * p;
        cat.tail[0].rotation.x = 0.85 + Math.sin(visT * 24) * 0.06 * p;
        cat.head.rotation.x = -0.1 - 0.25 * p;
        break;
      }
      case "pounce": {
        cat.body.rotation.x = -0.12;
        cat.legFR.rotation.x = -1.2;
        cat.legFL.rotation.x = -0.9;
        cat.legBR.rotation.x = 1.0;
        cat.legBL.rotation.x = 0.8;
        break;
      }
      case "bat": {
        const s = Math.sin(modeT * 16);
        cat.legFR.rotation.x = -0.5 - s * 0.9;
        cat.head.rotation.x = -0.35;
        cat.body.position.y = 0.42 - 0.04;
        break;
      }
      case "paw": {
        const leg = Math.floor(modeT / 0.8) % 2 === 0 ? cat.legFR : cat.legFL;
        const s = Math.max(0, Math.sin(modeT * 9));
        leg.rotation.x = -0.4 - s * 1.1;
        cat.head.rotation.x = -0.5;
        break;
      }
      case "groom": {
        const T = 7;
        const t = visT % T;
        if (t < 3.4) {
          cat.legFR.rotation.x = -1.5;
          cat.legFR.rotation.y = -0.5;
          cat.head.rotation.x = -0.15 - Math.sin(Math.min(t, 1.5) * 2) * 0.1;
          cat.tongue.visible = t > 0.35 && t < 1.5;
          if (t > 1.5) {
            // face wipe: head wiggle
            cat.head.rotation.z = Math.sin(t * 14) * 0.12 * Math.min(1, (t - 1.5));
            cat.head.rotation.x = -0.28;
          }
        } else {
          cat.tongue.visible = false;
          cat.head.rotation.z = 0;
          // content sit-and-sway
          cat.body.position.y = 0.42 + 0.02 * Math.sin(visT * 1.6);
        }
        break;
      }
      default:
        break;
    }

    // tail — lazy sway, faster & whip when chasing
    const tailSpeed = mode === "chase" ? 5.5 : mode === "pounce" || mode === "bat" ? 9 : 1.7;
    const tailAmp = mode === "chase" ? 0.55 : 0.3;
    for (let i = 0; i < cat.tail.length; i++) {
      const base = [0.85, -0.35, 0.5, -0.15, 0][i];
      const ph = visT * tailSpeed - i * 0.7;
      const seg = cat.tail[i];
      if (i === 0) seg.rotation.x = base + Math.sin(ph) * 0.12;
      seg.rotation.y = Math.sin(ph) * tailAmp * (0.5 + i * 0.25);
      if (i > 2) seg.rotation.x = base + Math.cos(ph) * 0.18 * tailAmp;
    }

    // head looks at the laser
    if (laserActive) {
      const ang = Math.atan2(laser.x - root.position.x, laser.z - root.position.z) - root.rotation.y;
      let yaw = wrap(ang) * 0.7;
      yaw = THREE.MathUtils.clamp(yaw, -0.9, 0.9);
      const targetPitch = THREE.MathUtils.clamp(-0.35 - (laser.z - root.position.z) * 0, -0.6, 0.2);
      cat.head.rotation.y += (yaw - cat.head.rotation.y) * Math.min(1, dt * 8);
      if (mode !== "groom" && mode !== "paw" && mode !== "crouch" && mode !== "bat") {
        cat.head.rotation.x += (targetPitch - cat.head.rotation.x) * Math.min(1, dt * 6);
      }
    } else if (mode === "chase") {
      cat.head.rotation.y *= 0.9;
    }

    // blink
    blinkT -= dt;
    if (blinkT <= 0) {
      blinkPhase = 0.22;
      blinkT = 2.4 + Math.random() * 3.4;
    }
    if (blinkPhase > 0) {
      blinkPhase = Math.max(0, blinkPhase - dt);
      const s = blinkPhase > 0.11 ? 0.12 : 1;
      cat.eyeL.scale.y = s;
      cat.eyeR.scale.y = s;
    } else {
      cat.eyeL.scale.y = cat.eyeR.scale.y = 1;
    }

    // shadow blob follows cat
    blob.position.x = cat.root.position.x;
    blob.position.z = cat.root.position.z;
    const air = Math.max(0, cat.root.position.y);
    blob.scale.setScalar(1 - air * 0.35);
    (blob.material as THREE.MeshBasicMaterial).opacity = 1 - air * 0.5;

    // laser dot screen position follows ground point (mouse already set it;
    // this keeps DOM dot in sync when clamped)
    void prevPos;
    renderer.render(scene, camera);
  }

  function wrap(a: number) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }
  function easeOut(p: number) {
    return 1 - (1 - p) * (1 - p);
  }
  function swing(leg: THREE.Group, phase: number, amp: number) {
    leg.rotation.x = Math.sin(phase) * 0.6 * amp;
  }
  function resetPose() {
    cat.legFL.rotation.set(0, 0, 0);
    cat.legFR.rotation.set(0, 0, 0);
    cat.legBL.rotation.set(0, 0, 0);
    cat.legBR.rotation.set(0, 0, 0);
    cat.head.rotation.z = 0;
    cat.tongue.visible = false;
  }

  // ---------------- loop control ----------------
  let raf = 0;
  let last = performance.now();
  let running = false;

  function tick(now: number) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    laserVel.multiplyScalar(0.86); // decay sensor noise
    step(dt);
    raf = requestAnimationFrame(tick);
  }
  function setRunning(on: boolean) {
    if (on === running) return;
    running = on;
    if (on) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(raf);
    }
  }
  setRunning(true);

  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        active = en.isIntersecting;
        setRunning(active);
        if (!active) deactivate();
      }
    },
    { threshold: 0.05 }
  );
  io.observe(host);

  window.addEventListener("resize", resize);
  const mq = window.matchMedia("(pointer: fine)");
  const onPointerKind = () => {
    finePointer = mq.matches;
  };
  mq.addEventListener?.("change", onPointerKind);

  function dispose() {
    setRunning(false);
    io.disconnect();
    mo.disconnect();
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
    host.removeEventListener("pointerdown", onDown);
    host.removeEventListener("touchmove", onTouchMove);
    mq.removeEventListener?.("change", onPointerKind);
    window.removeEventListener("resize", resize);
    host.classList.remove("laser-on");
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { dispose };
}

export default function LaserCatPlayground({ hostRef, reduced }: { hostRef: React.RefObject<HTMLElement | null>; reduced: boolean }) {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current || !holder.current) return;
    if (reduced) return; // static: no interactive layer under reduced motion
    const ctrl = createScene(holder.current, hostRef.current, false);
    return () => ctrl.dispose();
  }, [hostRef, reduced]);

  return (
    <>
      <div ref={holder} aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: -10, pointerEvents: "none" }} />
      <div
        data-laser-dot
        aria-hidden="true"
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: "var(--color-accent)",
          boxShadow: "0 0 4px 2px var(--color-accent), 0 0 18px 6px color-mix(in srgb, var(--color-accent) 55%, transparent)",
          opacity: 0,
          transition: "opacity 0.15s ease",
          pointerEvents: "none",
          zIndex: 30,
        }}
      />
      <style>{`
        footer.laser-on { cursor: none; }
      `}</style>
    </>
  );
}
