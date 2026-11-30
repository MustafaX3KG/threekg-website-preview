import { motion, useReducedMotion } from "motion/react";
import { clientSectors } from "../data/clients";
import { useCms } from "../data/cms";
import { imageSizeClass, imageStyle, textSizeClass, textStyle } from "../styles/cmsStyles";

export default function Clients() {
  const cms = useCms();
  const reduceMotion = useReducedMotion();
  const sectors = cms?.clientSectors?.length
    ? cms.clientSectors.map((sector) => ({
        sector: sector.name,
        clients: sector.clients.map((client) => ({name: client.name, logo: client.logo.url, image: client.logo})),
      }))
    : clientSectors.map((sector) => ({
        sector: sector.sector,
        clients: sector.clients.map((client) => ({...client, image: undefined})),
      }));

  return (
    <section
      id="clients"
      className="border-t border-[var(--color-line)] px-[var(--space-page)] py-[var(--space-section)]"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-foreground)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <div className="mb-16 grid gap-8 md:grid-cols-12 md:items-end">
        <p className="font-mono text-xs uppercase tracking-[0.16em] md:col-span-3">Who we work with</p>
        <h2 className={`${textSizeClass(cms?.homepage?.clientsHeadingStyle)} text-[clamp(4rem,11vw,10rem)] font-medium leading-[0.82] tracking-[-0.065em] md:col-span-9`} style={textStyle(cms?.homepage?.clientsHeadingStyle)}>
          {cms?.homepage?.clientsHeading || "Clients."}
        </h2>
      </div>

      <div>
        {sectors.map((group, groupIndex) => (
          <section
            key={group.sector}
            aria-labelledby={`sector-${group.sector.replaceAll(" ", "-").toLowerCase()}`}
            className="grid gap-8 border-t border-[var(--color-line)] py-10 md:grid-cols-12 md:py-14"
          >
            <div className="md:col-span-3">
              <span className="mb-4 block font-mono text-[0.65rem] tracking-[0.14em] text-[var(--color-muted)]">
                {String(groupIndex + 1).padStart(2, "0")}
              </span>
              <h3
                id={`sector-${group.sector.replaceAll(" ", "-").toLowerCase()}`}
                className="max-w-[18rem] text-[clamp(1.25rem,2vw,1.75rem)] leading-tight tracking-[-0.03em]"
              >
                {group.sector}
              </h3>
            </div>

            <motion.ul
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: reduceMotion ? 0 : 0.03 },
                },
              }}
              className="grid grid-cols-2 md:col-span-9 sm:grid-cols-3 lg:grid-cols-4"
            >
              {group.clients.map((client) => (
                <motion.li
                  key={client.name}
                  whileHover="hover"
                  variants={{
                    hidden: { opacity: 0, y: reduceMotion ? 0 : 14 },
                    visible: { opacity: 1, y: 0 },
                    hover: { backgroundColor: "color-mix(in srgb, var(--color-foreground) 4%, transparent)" },
                  }}
                  transition={{ duration: reduceMotion ? 0 : 0.35 }}
                  className="grid min-h-32 place-items-center border-b border-r border-[var(--color-line)] p-6 first:border-l sm:min-h-40 [&:nth-child(2n+1)]:border-l sm:[&:nth-child(2n+1)]:border-l-0 sm:[&:nth-child(3n+1)]:border-l lg:[&:nth-child(3n+1)]:border-l-0 lg:[&:nth-child(4n+1)]:border-l"
                >
                  <motion.img
                    src={client.logo}
                    alt={`${client.name} logo`}
                    className={`${imageSizeClass(client.image)} max-h-14 w-full max-w-36 object-contain`}
                    style={{...(client.image ? imageStyle(client.image) : {}), filter: "grayscale(1)"}}
                    variants={{
                      hover: { filter: "grayscale(0)" },
                    }}
                    transition={{ duration: reduceMotion ? 0 : 0.25 }}
                  />
                </motion.li>
              ))}
            </motion.ul>
          </section>
        ))}
      </div>
    </section>
  );
}
