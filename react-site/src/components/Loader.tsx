import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const SESSION_KEY = "3kg-loader-shown-v3";

export default function Loader() {
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(
    () => sessionStorage.getItem(SESSION_KEY) !== "true",
  );
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!mounted) return;

    sessionStorage.setItem(SESSION_KEY, "true");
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
      onClick={() => setVisible(false)}
      className="fixed inset-0 z-50 grid cursor-pointer place-items-center overflow-hidden"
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
        onEnded={() => setVisible(false)}
      >
        <source src="assets/brand/motion/loader-transparent.webm" type="video/webm" />
      </video>
      <span className="absolute bottom-[var(--space-page)] text-xs uppercase tracking-widest">
        click to skip
      </span>
    </motion.div>
  );
}
