import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const slides = [
  {
    type: "video" as const,
    src: "assets/brand/motion/hero-wide.mp4",
    poster: "assets/brand/motion/hero-wide-poster.webp",
    alt: "3KG brand film",
  },
  {
    type: "image" as const,
    src: "assets/profile/srnty-goldenhour.webp",
    alt: "SRNTY Hotels brand identity",
  },
  {
    type: "image" as const,
    src: "assets/profile/zinger_04.webp",
    alt: "Americana recipe film",
  },
];

const headline = ["Strategy first.", "Impact always."];

export default function Hero() {
  const reduceMotion = useReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);

  const changeSlide = (direction: number) => {
    setActiveSlide((current) => (current + direction + slides.length) % slides.length);
  };

  const slide = slides[activeSlide];

  return (
    <section
      id="top"
      aria-label="3KG featured work"
      className="relative min-h-svh overflow-hidden pt-20"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-foreground)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={activeSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.8 }}
          className="absolute inset-x-0 bottom-0 top-20"
        >
          {slide.type === "video" ? (
            <>
              <video
                className="hidden h-full w-full object-cover md:block"
                src={slide.src}
                poster={slide.poster}
                muted
                loop
                autoPlay
                playsInline
                aria-label={slide.alt}
              />
              <img
                className="h-full w-full object-cover md:hidden"
                src={slide.poster}
                alt={slide.alt}
              />
            </>
          ) : (
            <img className="h-full w-full object-cover" src={slide.src} alt={slide.alt} />
          )}
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 flex min-h-[calc(100svh-5rem)] flex-col px-[var(--space-page)] py-6 sm:py-8">
        <div className="my-auto max-w-[42rem] pb-16 pt-12 sm:pb-20">
          <motion.h1
            initial="hidden"
            animate="visible"
            className="max-w-[8.5ch] text-[clamp(3.25rem,7.4vw,6rem)] font-medium leading-[0.88] tracking-[-0.065em]"
            variants={{
              hidden: {},
              visible: {
                transition: { staggerChildren: reduceMotion ? 0 : 0.12 },
              },
            }}
          >
            {headline.map((line) => (
              <motion.span
                key={line}
                className="block"
                variants={{
                  hidden: { opacity: 0, y: reduceMotion ? 0 : 30 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{ duration: reduceMotion ? 0 : 0.6, ease: "easeOut" }}
              >
                {line}
              </motion.span>
            ))}
          </motion.h1>

          <div className="mt-10 flex flex-wrap gap-x-10 gap-y-4 text-sm">
            <a href="#studio" className="border-b border-[var(--color-foreground)] pb-2">
              Meet 3KG ↓
            </a>
            <a href="#work" className="border-b border-[var(--color-foreground)] pb-2">
              Explore our work ↗
            </a>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs" aria-label="Slide controls">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => changeSlide(-1)}
              aria-label="Previous slide"
              className="grid size-11 place-items-center rounded-full border border-[var(--color-foreground)] text-lg"
            >
              ←
            </button>
            <span aria-live="polite" className="font-mono">
              {String(activeSlide + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </span>
            <div className="flex gap-4" aria-label="Choose slide">
              {slides.map((item, index) => (
                <button
                  key={item.src}
                  type="button"
                  aria-label={`Show slide ${index + 1}`}
                  aria-pressed={activeSlide === index}
                  onClick={() => setActiveSlide(index)}
                  className="h-px w-5"
                  style={{
                    backgroundColor: activeSlide === index
                      ? "var(--color-foreground)"
                      : "var(--color-line)",
                  }}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => changeSlide(1)}
            aria-label="Next slide"
            className="grid size-11 place-items-center rounded-full border border-[var(--color-foreground)] text-lg"
          >
            →
          </button>
        </div>
      </div>
    </section>
  );
}
