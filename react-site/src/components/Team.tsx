import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useCms } from "../data/cms";
import { imageSizeClass, imageStyle } from "../styles/cmsStyles";

const positions = [
  { x: "14%", y: "41%" },
  { x: "27%", y: "31%" },
  { x: "40%", y: "39%" },
  { x: "52%", y: "28%" },
  { x: "65%", y: "38%" },
  { x: "77%", y: "30%" },
  { x: "87%", y: "43%" },
];

export default function Team() {
  const cms = useCms();
  const reduceMotion = useReducedMotion();
  const [activePerson, setActivePerson] = useState<number | null>(null);
  const members = cms?.teamMembers?.length
    ? cms.teamMembers
    : positions.map((_, index) => ({name: "Name", specialty: "Specialty", order: index + 1}));
  const team = members.slice(0, positions.length).map((person, index) => ({
    id: index + 1,
    name: person.name,
    specialty: person.specialty,
    ...positions[index],
  }));

  return (
    <section
      id="team"
      className="border-t border-[var(--color-line)] px-[var(--space-page)] py-[var(--space-section)]"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-foreground)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <div className="mb-10 grid gap-8 md:grid-cols-12 md:items-end">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--color-muted)] md:col-span-3">
          From the 3KG company profile
        </p>
        <h2 className="max-w-[8ch] text-[clamp(3.5rem,8vw,7.5rem)] font-medium leading-[0.86] tracking-[-0.06em] md:col-span-9">
          {cms?.homepage?.teamHeading || "The people behind 3KG."}
        </h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: reduceMotion ? 0 : 0.65, ease: "easeOut" }}
        className="relative overflow-hidden"
        onMouseLeave={() => setActivePerson(null)}
      >
        <motion.img
          src={cms?.homepage?.teamPhoto?.url || "assets/team/team-breakfast.webp"}
          alt={cms?.homepage?.teamPhoto?.alt || "Seven people gathered around a breakfast table"}
          animate={{ filter: activePerson === null ? "grayscale(1)" : "grayscale(0)", scale: activePerson === null || reduceMotion ? 1 : 1.015 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
          className={`${imageSizeClass(cms?.homepage?.teamPhoto)} aspect-[4/3] w-full object-cover md:aspect-[16/9]`}
          style={imageStyle(cms?.homepage?.teamPhoto)}
        />

        {team.map((person) => (
          <motion.button
            key={person.id}
            type="button"
            aria-label={`Show team member ${person.id}`}
            onFocus={() => setActivePerson(person.id)}
            onBlur={() => setActivePerson(null)}
            onMouseEnter={() => setActivePerson(person.id)}
            whileHover={reduceMotion ? undefined : { scale: 1.12 }}
            className="absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[var(--color-inverse-foreground)] bg-[var(--color-inverse-background)] font-mono text-[0.65rem] text-[var(--color-inverse-foreground)] md:size-10"
            style={{ left: person.x, top: person.y }}
          >
            {String(person.id).padStart(2, "0")}
          </motion.button>
        ))}
      </motion.div>

      <ol className="grid border-l border-t border-[var(--color-line)] sm:grid-cols-2 lg:grid-cols-4">
        {team.map((person) => (
          <motion.li
            key={person.id}
            onMouseEnter={() => setActivePerson(person.id)}
            onMouseLeave={() => setActivePerson(null)}
            animate={{ opacity: activePerson === null || activePerson === person.id ? 1 : 0.38 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="flex min-h-28 items-end justify-between border-b border-r border-[var(--color-line)] p-5"
          >
            <span>
              <strong className="block font-medium">{person.name}</strong>
              <span className="text-sm text-[var(--color-muted)]">{person.specialty}</span>
            </span>
            <span className="font-mono text-xs text-[var(--color-muted)]">
              {String(person.id).padStart(2, "0")}
            </span>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
