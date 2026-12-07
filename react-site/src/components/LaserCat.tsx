import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * Interactive footer cat — Tux.
 * - Model: public/assets/models/tux-cat.glb (~100 KB, embedded clips:
 *   Idle / Groom / Run / Pounce). Articulated object hierarchy animated with
 *   AnimationMixer; navigate by moving/rotating the WRAPPER group, never the
 *   Body node inside.
 * - Idle + Groom alternate when no pointer is inside the footer.
 * - Pointer inside the footer becomes a red glowing laser dot mapped onto the
 *   ground plane (cursor hidden, normal cursor over links — see Footer.tsx).
 * - Cat turns/moves smoothly toward the dot (Run), plays Pounce near the
 *   target (LoopOnce, clampWhenFinished). Wrapper stays on the floor.
 * - Reduced motion: static cat playing Idle slowly / loop paused, no
 *   interactive layer.
 * - Rendering pauses via IntersectionObserver when the footer is offscreen.
 */

type LaserState = "idle" | "chase" | "pounce";

const MODEL_URL = "assets/models/tux-cat.glb";
const POUNCE_RANGE = 1.6;
const LASER_LERP = 5.5; // reaction delay on the "seen" dot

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
  camera.position.set(0, 3.4, 3.4);
  camera.lookAt(0, 0.35, 0.3);

  // soft lighting; extra fill so the near-black fur keeps its shape
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 1.35);
  key.position.set(2.5, 5, 2);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xcfe0ff, 0.55);
  fill.position.set(-3, 2.4, -1);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 0.5);
  rim.position.set(-2, 3, -3);
  scene.add(rim);

  // soft contact shadow (radial gradient blob)
  const blobTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    g.addColorStop(0, "rgba(0,0,0,0.45)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const blob = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.9),
    new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })
  );
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.01;
  scene.add(blob);

  // wrapper group: puppet moved by application logic (model's Body is
  // controlled by the clips)
  const cat = new THREE.Group();
  scene.add(cat);

  type Actions = Record<string, THREE.AnimationAction>;
  let mixer: THREE.AnimationMixer | null = null;
  let actions: Actions = {};
  let modelHeight = 2.4; // refined after load (model units)

  const load = new GLTFLoader()
    .loadAsync(MODEL_URL)
    .then((gltf) => {
      const model = gltf.scene;
      cat.add(model);
      mixer = new THREE.AnimationMixer(model);
      actions = Object.fromEntries(
        gltf.animations.map((clip) => [clip.name, mixer!.clipAction(clip)])
      );
      // Idle is the baseline action; crossfades layer on top of it.
      actions.Idle?.play();
      setBaseAction("idle");
      // contact shadow size from model bounds
      const box = new THREE.Box3().setFromObject(model);
      modelHeight = box.getSize(new THREE.Vector3()).y;
      const s = 1.1 / modelHeight; // wrapper scale so cat stands ~1.1 units tall
      cat.scale.setScalar(Number.isFinite(s) ? Math.min(2, Math.max(0.05, s)) : 0.5);
      blob.scale.setScalar(cat.scale.x * modelHeight * 0.8);
      renderer.render(scene, camera);
    })
    .catch((err) => {
      console.warn("[LaserCat] failed to load tux-cat.glb", err);
    });

  // ---------------- action blending ----------------
  const fades: Partial<Record<LaserState, THREE.AnimationAction>> = {};
  let currentBase: THREE.AnimationAction | null = null;

  function playClip(name: string, loop: 2200 | 2201, reset = false): THREE.AnimationAction | null {
    const a = actions[name];
    if (!a) return null;
    if (reset) {
      a.reset();
      a.setLoop(THREE.LoopOnce, 1);
      a.clampWhenFinished = true;
    } else {
      a.setLoop(loop, Infinity);
    }
    a.setEffectiveWeight(1);
    if (currentBase && currentBase !== a) a.crossFadeFrom(currentBase, 0.2, false);
    a.play();
    return a;
  }

  function setBaseAction(state: LaserState) {
    let next: THREE.AnimationAction | null = null;
    if (state === "chase") next = playClip("Run", 2200);
    else if (state === "pounce") next = playClip("Pounce", 2201, true);
    else {
      // idle default; alternate with Groom
      const useGroom = actions.Groom && Math.random() < 0.45;
      next = playClip(useGroom ? "Groom" : "Idle", 2200);
    }
    if (next) currentBase = next;
  }
  void fades;

  // ---------------- ground-plane bounds ----------------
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
  const laserSeen = new THREE.Vector3();
  let laserActive = false;
  let seenInit = false;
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
    clampToBounds(p);
    return p;
  }

  function placeLaser(e: PointerEvent) {
    const p = floorFromEvent(e);
    laser.copy(p);
    if (!seenInit) {
      laserSeen.copy(p);
      seenInit = true;
    }
    if (!laserActive) laserActive = true;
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
    // allow page scrolling: passive listener, no preventDefault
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
  let state: LaserState = "idle";
  let stateT = 0;
  let cool = 0;
  let idleSwapT = 4 + Math.random() * 4; // next Idle/Groom interchange
  const home = new THREE.Vector3(0, 0, 0.55);
  const vel = new THREE.Vector3();
  const pounceFrom = new THREE.Vector3();
  const pounceTo = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  let visT = 0;
  cat.position.set(0, 0, 0.55);

  function setState(s: LaserState) {
    state = s;
    stateT = 0;
    setBaseAction(s);
  }

  function step(dt: number) {
    void load;
    visT += dt;
    stateT += dt;
    cool = Math.max(0, cool - dt);
    if (mixer) mixer.update(dt);

    // seen-dot easing (playful reaction delay)
    if (laserActive) laserSeen.lerp(laser, Math.min(1, dt * LASER_LERP));

    const dx = laserSeen.x - cat.position.x;
    const dz = laserSeen.z - cat.position.z;
    const dist = Math.hypot(dx, dz);

    // ------- transitions -------
    if (!laserActive) {
      if (state !== "idle") setState("idle");
    } else if (state === "idle") setState("chase");

    if (state === "chase") {
      if (dist < POUNCE_RANGE && cool <= 0) setState("pounce");
    } else if (state === "pounce") {
      if (stateT > 0.85) {
        cool = 1.3;
        setState(laserActive ? "chase" : "idle");
      }
    }

    // idle: periodically alternate Idle / Groom
    if (state === "idle") {
      idleSwapT -= dt;
      if (idleSwapT <= 0) {
        idleSwapT = 5 + Math.random() * 5;
        const curIsGroom = currentBase?.getClip().name === "Groom";
        const next = curIsGroom ? "Idle" : "Groom";
        const a = playClip(next, 2200);
        if (a) currentBase = a;
      }
    }

    // ------- wrapper locomotion (floor only) -------
    const desired = new THREE.Vector3();
    if (state === "chase") {
      const lead = tmp.copy(laserSeen).addScaledVector(vel, 0.18);
      clampToBounds(lead);
      const dir = lead.sub(cat.position);
      const dd = Math.hypot(dir.x, dir.z);
      if (dd > 0.14) desired.set(dir.x / dd, 0, dir.z / dd).multiplyScalar(THREE.MathUtils.clamp(dd * 2.4, 0.4, 3.2));
    } else if (state === "idle") {
      const dir = tmp.copy(home).sub(cat.position);
      const dd = Math.hypot(dir.x, dir.z);
      if (dd > 0.12) desired.set(dir.x / dd, 0, dir.z / dd).multiplyScalar(1.0);
    } else if (state === "pounce") {
      const p = THREE.MathUtils.clamp(stateT / 0.6, 0, 1);
      // ease-out hop toward the dot; clip itself adds the vertical motion
      cat.position.x = pounceFrom.x + (pounceTo.x - pounceFrom.x) * p;
      cat.position.z = pounceFrom.z + (pounceTo.z - pounceFrom.z) * p;
    }

    if (state !== "pounce") {
      vel.lerp(desired, Math.min(1, dt * 3.0));
      cat.position.x = THREE.MathUtils.clamp(cat.position.x + vel.x * dt, bounds.minX, bounds.maxX);
      cat.position.z = THREE.MathUtils.clamp(cat.position.z + vel.z * dt, bounds.minZ, bounds.maxZ);
      cat.position.y = 0;
    }

    // ------- heading -------
    const facingTarget = laserActive ? laserSeen : state === "idle" ? home : null;
    if (facingTarget) {
      const ang = Math.atan2(facingTarget.x - cat.position.x, facingTarget.z - cat.position.z);
      let diff = ang - cat.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      cat.rotation.y += diff * Math.min(1, dt * 4.2);
    }

    // pounce hop (wrapper adds a little vertical arc on top of the clip)
    if (state === "pounce") {
      const p = THREE.MathUtils.clamp(stateT / 0.6, 0, 2);
      cat.position.y = Math.sin(Math.min(p, 1) * Math.PI) * 0.22 * cat.scale.x * (modelHeight * 0.4);
    } else {
      cat.position.y = 0;
    }

    // shadow follows
    blob.position.x = cat.position.x;
    blob.position.z = cat.position.z;
    const air = Math.max(0, cat.position.y);
    blob.scale.setScalar(cat.scale.x * modelHeight * 0.8 * (1 - air * 0.3));
    (blob.material as THREE.MeshBasicMaterial).opacity = 1 - air * 0.5;

    renderer.render(scene, camera);
  }

  // ---------------- loop control ----------------
  let raf = 0;
  let last = performance.now();
  let running = true;

  function tick(now: number) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);

  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (running === en.isIntersecting) continue;
        running = en.isIntersecting;
        if (running) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(raf);
          deactivate();
        }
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
    running = false;
    cancelAnimationFrame(raf);
    io.disconnect();
    mo.disconnect();
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
    host.removeEventListener("pointerdown", onDown);
    host.removeEventListener("touchmove", onTouchMove);
    mq.removeEventListener?.("change", onPointerKind);
    window.removeEventListener("resize", resize);
    host.classList.remove("laser-on");
    mixer?.stopAllAction();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { dispose };
}

export default function LaserCatPlayground({ hostRef, reduced }: { hostRef: React.RefObject<HTMLElement | null>; reduced: boolean }) {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current || !holder.current) return;
    if (reduced) return; // no interactive layer under reduced motion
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
          boxShadow:
            "0 0 4px 2px var(--color-accent), 0 0 18px 6px color-mix(in srgb, var(--color-accent) 55%, transparent)",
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
