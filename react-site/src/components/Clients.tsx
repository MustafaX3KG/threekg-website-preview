import { motion, useReducedMotion } from "motion/react";
import { clientSectors } from "../data/clients";
import { useCms, type CmsImage } from "../data/cms";
import { imageSizeClass, imageStyle, textSizeClass, textStyle } from "../styles/cmsStyles";

type ClientLogo = {
  name: string;
  logo: string;
  image?: CmsImage;
};

export default function Clients() {
  const cms = useCms();
  const reduceMotion = useReducedMotion();
  const clients: ClientLogo[] = cms?.clientSectors?.length
    ? cms.clientSectors.flatMap((sector) =>
        sector.clients.map((client) => ({
          name: client.name,
          logo: client.logo.url,
          image: client.logo,
        })),
      )
    : clientSectors.flatMap((sector) => sector.clients);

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
      <div className="mb-16 grid gap-8 md:mb-24 md:grid-cols-12 md:items-end">
        <p className="font-mono text-xs uppercase tracking-[0.16em] md:col-span-3">Who we work with</p>
        <h2
          className={`${textSizeClass(cms?.homepage?.clientsHeadingStyle)} text-[clamp(4rem,11vw,10rem)] font-medium leading-[0.82] tracking-[-0.065em] md:col-span-9`}
          style={textStyle(cms?.homepage?.clientsHeadingStyle)}
        >
          {cms?.homepage?.clientsHeading || "Clients."}
        </h2>
      </div>

      <motion.ul
        aria-label="3KG clients"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: reduceMotion ? 0 : 0.03 },
          },
        }}
        className="grid grid-cols-2 gap-x-8 gap-y-16 sm:grid-cols-3 md:gap-x-12 md:gap-y-20 lg:grid-cols-5 xl:grid-cols-6"
      >
        {clients.map((client) => (
          <motion.li
            key={client.name}
            variants={{
              hidden: { opacity: 0, y: reduceMotion ? 0 : 12 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: reduceMotion ? 0 : 0.35 }}
            className="flex min-h-20 items-center justify-center md:min-h-24"
          >
            <motion.img
              src={client.logo}
              alt={`${client.name} logo`}
              loading="lazy"
              className={`${imageSizeClass(client.image)} max-h-12 w-full max-w-36 object-contain md:max-h-14 md:max-w-40`}
              style={{
                ...(client.image ? imageStyle(client.image) : {}),
                filter: "grayscale(1) contrast(1.8)",
                mixBlendMode: "multiply",
                opacity: 0.82,
              }}
              whileHover={reduceMotion ? undefined : { scale: 1.04, opacity: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
            />
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
