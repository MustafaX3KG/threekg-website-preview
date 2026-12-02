import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

export default function Loader() {
  const reduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mounted, setMounted] = useState(true);
  const [visible, setVisible] = useState(true);
  const [skippable, setSkippable] = useState(false);

  useEffect(() => {
    if (!mounted) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const finish = () => setVisible(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") finish();
    };

    window.addEventListener("keydown", onKeyDown);

    const video = videoRef.current;
    if (video && !reduceMotion) {
      video.playbackRate = 2;
      void video.play().catch(() => undefined);
    }

    const safetyTimer = window.setTimeout(finish, reduceMotion ? 0 : 2200);

    return () => {
      window.clearTimeout(safetyTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      video?.pause();
    };
  }, [mounted, reduceMotion]);

  if (!mounted) return null;

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
      onAnimationComplete={() => {
        if (!visible) setMounted(false);
      }}
      onPointerDown={() => setVisible(false)}
      className="fixed inset-0 z-[200] flex cursor-pointer flex-col items-center justify-center gap-[1.4rem] overflow-hidden bg-[var(--color-background)]"
    >
      <video
        ref={videoRef}
        className="aspect-square w-[clamp(13rem,38vmin,26rem)] bg-transparent object-contain mix-blend-multiply"
        muted
        autoPlay
        playsInline
        src="assets/brand/motion/loader.mp4"
        onPlaying={() => setSkippable(true)}
        onEnded={() => setVisible(false)}
        onError={() => setVisible(false)}
      />
      <span
        className="font-mono text-xs uppercase tracking-widest text-[var(--color-muted)] transition-opacity duration-400"
        style={{ opacity: skippable ? 0.8 : 0 }}
      >
        click to skip
      </span>
    </motion.div>
  );
}

