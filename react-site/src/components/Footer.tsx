import { motion, useReducedMotion } from "motion/react";

export default function Footer() {
  const reduceMotion = useReducedMotion();

  return (
    <footer
      id="contact"
      className="px-[var(--space-page)] pb-10 pt-[var(--space-section)]"
      style={{
        backgroundColor: "var(--color-inverse-background)",
        color: "var(--color-inverse-foreground)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <p className="mb-8 font-mono text-xs uppercase tracking-[0.16em]">(get in touch)</p>

      <motion.a
        href="https://threekg.com"
        initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: reduceMotion ? 0 : 0.65, ease: "easeOut" }}
        whileHover={reduceMotion ? undefined : { x: 12 }}
        className="mb-[var(--space-section)] block max-w-[12ch] text-[clamp(3.75rem,11vw,10rem)] font-medium leading-[0.84] tracking-[-0.065em]"
      >
        Start a conversation ↗
      </motion.a>

      <div className="grid gap-10 border-t border-[color-mix(in_srgb,var(--color-inverse-foreground)_20%,transparent)] pt-8 font-mono text-sm sm:grid-cols-3">
        <div className="flex flex-col gap-3">
          <span className="text-[var(--color-muted)]">studio</span>
          <span>3KG</span>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[var(--color-muted)]">web</span>
          <a href="https://threekg.com" className="w-fit border-b border-transparent hover:border-[var(--color-inverse-foreground)]">threekg.com ↗</a>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[var(--color-muted)]">explore</span>
          <a href="#work" className="w-fit border-b border-transparent hover:border-[var(--color-inverse-foreground)]">Work ↗</a>
          <a href="#services" className="w-fit border-b border-transparent hover:border-[var(--color-inverse-foreground)]">What we do ↗</a>
          <a href="#top" className="w-fit border-b border-transparent hover:border-[var(--color-inverse-foreground)]">Back to top ↑</a>
        </div>
      </div>

      <div className="mt-16 flex items-end justify-between border-t border-[color-mix(in_srgb,var(--color-inverse-foreground)_20%,transparent)] pt-5 font-mono text-xs text-[var(--color-muted)]">
        <span>© 2026 3KG</span>
        <span>Strategy first. Impact always.</span>
      </div>
    </footer>
  );
}
