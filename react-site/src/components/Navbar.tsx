import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import MenuOverlay from "./MenuOverlay";
import { useCms } from "../data/cms";
import { imageSizeClass, imageStyle } from "../styles/cmsStyles";

const defaultLinks = [
  { label: "Studio", href: "#studio", newTab: false },
  { label: "Services", href: "#services", newTab: false },
  { label: "Work", href: "#work", newTab: false },
  { label: "Clients", href: "#clients", newTab: false },
  { label: "Contact", href: "#contact", newTab: false },
];

export default function Navbar() {
  const cms = useCms();
  const links = cms?.settings?.navigation?.length ? cms.settings.navigation : defaultLinks;
  const brandMark = cms?.settings?.brandMark?.url || "assets/brand/3kg-mark.png";
  const reduceMotion = useReducedMotion();
  const previousScroll = useRef(0);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;
      setScrolled(currentScroll > 80);
      setHidden(currentScroll > previousScroll.current && currentScroll > 80);
      previousScroll.current = currentScroll;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: hidden && !menuOpen ? "-100%" : "0%" }}
        transition={{ duration: reduceMotion ? 0 : 0.3 }}
        className="fixed inset-x-0 top-0 z-50 flex h-20 items-center justify-between border-b border-[var(--color-line)] px-[var(--space-page)]"
        style={{
          backgroundColor: scrolled
            ? "color-mix(in srgb, var(--color-background) 85%, transparent)"
            : "var(--color-background)",
          color: "var(--color-foreground)",
          fontFamily: "var(--font-sans)",
          backdropFilter: scrolled ? "blur(16px)" : "none",
        }}
      >
        <a href="#top" aria-label="3KG home">
          <img
            src={brandMark}
            alt="3KG"
            className={`${imageSizeClass(cms?.settings?.brandMark)} h-10 w-auto`}
            style={imageStyle(cms?.settings?.brandMark)}
          />
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} target={link.newTab ? "_blank" : undefined} rel={link.newTab ? "noreferrer" : undefined} className="text-sm">
              {link.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(true)}
          className="text-sm md:hidden"
        >
          menu
        </button>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <div id="mobile-menu">
            <MenuOverlay onClose={() => setMenuOpen(false)} links={links} heading={cms?.settings?.menuHeading} />
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
