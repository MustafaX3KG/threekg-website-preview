import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useCms } from "../data/cms";
import LaserCatPlayground from "./LaserCat";

export default function Footer() {
  const cms = useCms();
  const footerRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const settings = cms?.settings;
  const footerLinks = settings?.footerLinks?.length
    ? settings.footerLinks
    : [
        {label: "Work ↗", href: "#work"},
        {label: "What we do ↗", href: "#services"},
        {label: "Back to top ↑", href: "#top"},
      ];

  return (
    <footer
      ref={footerRef}
      id="contact"
      className="relative px-[var(--space-page)] pb-10 pt-[var(--space-section)]"
      style={{
        backgroundColor: "var(--color-inverse-background)",
        color: "var(--color-inverse-foreground)",
        fontFamily: "var(--font-sans)",
        isolation: "isolate",
      }}
    >
      <LaserCatPlayground hostRef={footerRef} reduced={!!reduceMotion} />
      {/* content sits above the cat canvas; links keep the normal pointer */}
      <div className="relative z-10 [&_a]:!cursor-pointer">
      <p className="mb-8 font-mono text-xs uppercase tracking-[0.16em]">{settings?.contactLabel || "(get in touch)"}</p>

      <motion.a
        href={settings?.contactUrl || "https://threekg.com"}
        initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: reduceMotion ? 0 : 0.65, ease: "easeOut" }}
        whileHover={reduceMotion ? undefined : { x: 12 }}
        className="mb-[var(--space-section)] block max-w-[12ch] text-[clamp(3.75rem,11vw,10rem)] font-medium leading-[0.84] tracking-[-0.065em]"
      >
        {settings?.contactHeading || "Start a conversation ↗"}
      </motion.a>

      <div className="grid gap-10 border-t border-[color-mix(in_srgb,var(--color-inverse-foreground)_20%,transparent)] pt-8 font-mono text-sm sm:grid-cols-3">
        <div className="flex flex-col gap-3">
          <span className="text-[var(--color-muted)]">studio</span>
          <span>{settings?.siteTitle || "3KG"}</span>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[var(--color-muted)]">web</span>
          <a href={settings?.contactUrl || "https://threekg.com"} className="w-fit border-b border-transparent hover:border-[var(--color-inverse-foreground)]">threekg.com ↗</a>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[var(--color-muted)]">explore</span>
          {footerLinks.map((link) => (
            <a key={`${link.label}-${link.href}`} href={link.href} target={link.newTab ? "_blank" : undefined} rel={link.newTab ? "noreferrer" : undefined} className="w-fit border-b border-transparent hover:border-[var(--color-inverse-foreground)]">
              {link.label}
            </a>
          ))}
        </div>
      </div>

      <div className="mt-16 flex items-end justify-between border-t border-[color-mix(in_srgb,var(--color-inverse-foreground)_20%,transparent)] pt-5 font-mono text-xs text-[var(--color-muted)]">
        <span>{settings?.copyright || "© 2026 3KG"}</span>
        <span>Strategy first. Impact always.</span>
      </div>
      </div>
    </footer>
  );
}
