import { motion, useReducedMotion } from "motion/react";
import { useCms } from "../data/cms";

const fallbackHeading = "Hello, we are Three Kilograms.";

const fallbackParagraphs = [
  "Great brands aren’t manufactured. They’re born, nurtured, and grown.",
  "At 3KG, we treat every brand like a living idea; one that deserves attention, care, and bold thinking to reach its full potential.",
  "We build brands through a combination of strategic thinking, creative campaigns, and integrated execution.",
];

export default function About() {
  const cms = useCms();
  const reduceMotion = useReducedMotion();
  const about = cms?.homepage?.about;
  const headingWords = (about?.heading || fallbackHeading).split(/\s+/);
  const paragraphs = about?.paragraphs?.length ? about.paragraphs : fallbackParagraphs;
  const italicWord = about?.italicWord || headingWords.at(-1);

  return (
    <section
      id="studio"
      className="border-t border-[var(--color-line)] px-[var(--space-page)] py-[var(--space-section)]"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-foreground)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <div className="grid gap-y-12 md:grid-cols-12 md:gap-x-8">
        <p className="font-mono text-xs uppercase tracking-[0.16em] md:col-span-3">
          {about?.label || "About us"}
        </p>

        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: reduceMotion ? 0 : 0.08 },
            },
          }}
          className="flex max-w-[11ch] flex-wrap gap-x-[0.22em] text-[clamp(3rem,7.7vw,7.5rem)] font-medium leading-[0.88] tracking-[-0.055em] md:col-span-9"
        >
          {headingWords.map((word, index) => (
            <motion.span
              key={word}
              className="inline-block overflow-hidden"
              variants={{
                hidden: { opacity: 0, y: reduceMotion ? 0 : "100%" },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
            >
              {word === italicWord || index === headingWords.length - 1 && !about?.italicWord ? (
                <em className="font-normal">{word}</em>
              ) : (
                word
              )}
            </motion.span>
          ))}
        </motion.h2>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: reduceMotion ? 0 : 0.1 },
            },
          }}
          className="mt-16 grid gap-8 md:col-start-4 md:col-span-9 md:mt-28 md:grid-cols-9"
        >
          <div className="hidden md:col-span-2 md:block" aria-hidden="true" />
          <div className="flex max-w-[38rem] flex-col gap-7 text-[clamp(1.125rem,1.55vw,1.5rem)] leading-[1.45] md:col-span-7">
            {paragraphs.map((paragraph) => (
              <motion.p
                key={paragraph}
                variants={{
                  hidden: { opacity: 0, y: reduceMotion ? 0 : 24 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
              >
                {paragraph}
              </motion.p>
            ))}
            <motion.a
              href={about?.link?.href || "#team"}
              target={about?.link?.newTab ? "_blank" : undefined}
              rel={about?.link?.newTab ? "noreferrer" : undefined}
              variants={{
                hidden: { opacity: 0, y: reduceMotion ? 0 : 24 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
              className="mt-3 w-fit border-b border-[var(--color-foreground)] pb-1 text-base"
            >
              {about?.link?.label || "Meet the people behind 3KG ↗"}
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
