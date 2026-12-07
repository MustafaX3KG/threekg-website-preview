import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "meshoptimizer";

/**
 * Interactive footer cat.
 * - Vanilla three.js scene layered under footer content (canvas z-index: -10,
 *   its parent creates a stacking context so it paints above the footer
 *   background but below the text/links).
 * - Cat comes from public/assets/models/cat.glb (Tripo model, yarn ball
 *   stripped). No skeletal rig: the whole model moves/turns as one, with a
 *   gentle whole-body bob and squash for liveliness.
 * - Pointer over the footer becomes a red laser dot mapped onto the cat's
 *   ground plane; the cat chases, crouches and pounces.
 * - Idle behaviour: grooming-ish sway; tail sway approximated with a gentle
 *   whole-body wiggle.
 * - Reduced motion: static cat, no loop, normal cursor.
 */

type Mode = "settle" | "chase" | "crouch" | "pounce" | "bat" | "paw" | "groom";

const MODEL_URL = "assets/models/cat.glb";

/**
 * Orientation/units clean-up for the Tripo mesh: normalize scale, stand it on
 * y=0, face +z (toward camera). Model bbox (pre-strip): 0.33 x 0.98 x 0.47 —
 * an upright cat standing on hind legs, so we lay it forward slightly and
 * treat Y-up.
 */
function normalizeModel(scene: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const targetH = 0.78; // world height for the standing cat
  const s = targetH / maxDim;
  scene.scale.setScalar(s);
  // recompute box after scale
  const box2 = new THREE.Box3().setFromObject(scene);
  const c = box2.getCenter(new THREE.Vector3());
  // center x/z, put feet on y=0
  scene.position.x -= c.x;
  scene.position.z -= c.z;
  scene.position.y -= box2.min.y;
  // Tripo model faces -z? The preview images show the cat facing camera; triplet
  // convention: choose -z forward. Test visually: rotate so it faces +z.
  scene.rotation.y = Math.PI; // flip if needed after visual check
  return { size: size.multiplyScalar(s) };
}

interface CatRig {
  root: THREE.Group; // position on ground, yaw = heading
  body: THREE.Group; // bob / crouch / squash
  modelPivot: THREE.Group; // visual lean / tilt
  loader: Promise<void>;
}

async function buildCat(root: THREE.Group, body: THREE.Group, modelPivot: THREE.Group): Promise<void> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder); // model is gltfpack -cc compressed
  const gltf = await loader.loadAsync(MODEL_URL);
  const model = gltf.scene;
  normalizeModel(model);
  modelPivot.add(model);

  const mat = (model.children[0] as THREE.Mesh)?.material as THREE.MeshStandardMaterial | undefined;
  if (mat) {
    mat.roughness = 0.92;
    mat.metalness = 0;
  }

  // material enhancements happen per material: turn shadows consistent
  model.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });
}

interface Controller {
  dispose: () => void;
}

function createScene(container: HTMLElement, host: HTMLElement): Controller {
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

  const root = new THREE.Group();
  const body = new THREE.Group();
  const modelPivot = new THREE.Group();
  modelPivot.position.y = 0; // feet at y=0
  body.add(modelPivot);
  root.add(body);
  scene.add(root);

  const rig: CatRig = { root, body, modelPivot, loader: buildCat(root, body, modelPivot) };

  // ground-plane bounds (recomputed on resize by unprojecting corners)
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

  let cursorClassOn = false;
  let dotEl: HTMLElement | null = null;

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
    clampToBounds(boundarySafety(p));
    return p;
  }
  function boundarySafety(p: THREE.Vector3) {
    return p;
  }

  function placeLaser(e: PointerEvent) {
    const p = floorFromEvent(e);
    laserVel.copy(p).sub(laser).multiplyScalar(30); // approx per-second velocity
    laser.copy(p);
    if (!laserActive) {
      laserActive = true;
      laserSeen.copy(p);
    }
    if (finePointer && !cursorClassOn) {
      cursorClassOn = true;
      host.classList.add("laser-on");
    }
    if (dotEl) {
      dotEl.style.opacity = "1";
      dotEl.style.transform = `translate(${e.clientX - 7}px, ${e.clientY - 7}px) scale(1)`;
    }
  }

  function deactivate() {
    laserActive = false;
    cursorClassOn = false;
    host.classList.remove("laser-on");
    if (dotEl) dotEl.style.opacity = "0";
  }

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
  const vel = new THREE.Vector3();
  const home = new THREE.Vector3(0, 0, 0.6);
  const pounceFrom = new THREE.Vector3();
  const pounceTo = new THREE.Vector3();
  root.position.set(0, 0, 0.6);

  const tmp = new THREE.Vector3();
  let visT = 0;
  const bobBase = 0;

  function setMode(m: Mode) {
    mode = m;
    modeT = 0;
  }

  function step(dt: number) {
    visT += dt;
    // smooth the seen laser toward the real one (reaction delay)
    laserSeen.lerp(laser, Math.min(1, dt * 5.5));

    void rig.loader;

    // laser stillness
    const lv = laserVel.length();
    if (laserActive && lv < 0.5) staticT += dt;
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

    // heading (smooth turn toward laser; both movement and body orientation)
    const facingTarget = laserActive ? laserSeen : mode === "settle" ? home : null;
    if (facingTarget) {
      const ang = Math.atan2(facingTarget.x - root.position.x, facingTarget.z - root.position.z);
      const cur = root.rotation.y;
      let diff = ang - cur;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      root.rotation.y = cur + diff * Math.min(1, dt * 4.5);
    }

    // ------- body animation (no limb rig in the imported mesh) -------
    resetPose();
    const walk = Math.min(1, speed / 2.6);
    const stride = visT * (7 + speed * 3);
    // running bounce + slight forward lean with speed
    body.position.y = bobBase + Math.abs(Math.sin(stride * 0.5)) * 0.045 * walk;
    modelPivot.rotation.x = walk * 0.12;

    switch (mode) {
      case "crouch": {
        const p = Math.min(1, modeT / 0.45);
        body.position.y = bobBase - 0.1 * p;
        body.scale.y = 1 - 0.18 * p;
        modelPivot.rotation.x = 0.2 * p;
        break;
      }
      case "pounce": {
        body.scale.y = 1.06;
        modelPivot.rotation.x = -0.18;
        break;
      }
      default:
        break;
    }
    if (mode === "groom") {
      // content sway + occasional paw-lick-ish lean
      const t = visT % 7;
      if (t < 3.2) {
        modelPivot.rotation.z = Math.sin(t * 5) * 0.06;
        body.position.y += Math.sin(t * 2.2) * 0.01;
      } else {
        body.position.y += 0.015 * Math.sin(visT * 1.6);
      }
    } else {
      body.scale.y = 1 + 0.015 * Math.sin(visT * 9);

      // tail sway is approximated by a gentle rear wiggle of the whole model
      const tailAmp = mode === "chase" ? 0.1 : 0.045;
      modelPivot.rotation.y = Math.sin(visT * (mode === "chase" ? 5.5 : 1.7)) * tailAmp;
    }

    // head tracking: a gentle bob toward the laser
    if (laserActive) {
      const pitch = THREE.MathUtils.clamp(-0.12 - 0.1 * Math.sin(visT * 2), -0.25, 0);
      modelPivot.rotation.x += (pitch - modelPivot.rotation.x) * Math.min(1, dt * 6);
    }

    blinkLogic(dt);

    // shadow blob follows cat
    blob.position.x = root.position.x;
    blob.position.z = root.position.z;
    const air = Math.max(0, root.position.y);
    blob.scale.setScalar(1 - air * 0.35);
    (blob.material as THREE.MeshBasicMaterial).opacity = 1 - air * 0.5;

    renderer.render(scene, camera);
  }

  function resetPose() {
    body.scale.y = 1;
    modelPivot.rotation.set(0, 0, 0);
  }

  function blinkLogic(dt: number) {
    // no eyelids in the mesh; skip (handled via texture? no) — nothing
    void dt;
  }

  function wrap(a: number) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }
  function easeOut(p: number) {
    return 1 - (1 - p) * (1 - p);
  }

  // ---------------- loop control ----------------
  let raf = 0;
  let last = performance.now();
  let running = false;

  function tick(now: number) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    laserVel.multiplyScalar(0.86);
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
        setRunning(en.isIntersecting);
        if (!en.isIntersecting) deactivate();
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
    const ctrl = createScene(holder.current, hostRef.current);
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
