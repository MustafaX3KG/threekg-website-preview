import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const SESSION_KEY = "3kg-loader-shown-v5";

export default function Loader() {
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(
    () => {
      try {
        return sessionStorage.getItem(SESSION_KEY) !== "true";
      } catch {
        return true;
      }
    },
  );
  const [visible, setVisible] = useState(true);

  const dismiss = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, "true");
    } catch {
      // The loader can still close when storage is unavailable.
    }
    setVisible(false);
  };

  useEffect(() => {
    if (!mounted) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <motion.div
      aria-label="Loading 3KG website"
      initial={{ opacity: 1 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.45 }}
      onAnimationComplete={() => {
        if (!visible) setMounted(false);
      }}
      onClick={dismiss}
      className="fixed inset-0 z-[9999] grid cursor-pointer place-items-center overflow-hidden"
      style={{
        backgroundColor: "var(--color-loader-background)",
        color: "var(--color-foreground)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <video
        className="h-auto w-[min(64vw,24rem)] object-contain sm:w-[min(48vw,28rem)]"
        muted
        autoPlay
        playsInline
        onEnded={dismiss}
      >
        <source src="./assets/brand/motion/loader-transparent.webm" type="video/webm" />
        <source src="./assets/brand/motion/loader.mp4" type="video/mp4" />
      </video>
      <span className="absolute bottom-[var(--space-page)] text-xs uppercase tracking-widest">
        click to skip
      </span>
    </motion.div>
  );
}
