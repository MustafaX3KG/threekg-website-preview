import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { categoryIconPaths, categoryLabels, type WorkProject } from "../data/work";
import { imageSizeClass, imageStyle, textSizeClass, textStyle } from "../styles/cmsStyles";

type ProjectModalProps = {
  project: WorkProject;
  projects: WorkProject[];
  onClose: () => void;
  onSelect: (project: WorkProject) => void;
};

const fallbackOverview = "A closer look at the thinking, craft and execution behind this selected 3KG project.";

export default function ProjectModal({ project, projects, onClose, onSelect }: ProjectModalProps) {
  const reduceMotion = useReducedMotion();
  const [activeStory, setActiveStory] = useState<"challenge" | "solution" | "impact">("challenge");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const currentIndex = projects.findIndex((item) => item.id === project.id);
  const previousProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const story = useMemo(() => [
    { id: "challenge" as const, label: "Challenge", copy: project.challenge },
    { id: "solution" as const, label: "Solution", copy: project.solution },
    { id: "impact" as const, label: "Impact", copy: project.impact },
  ], [project]);
  const visibleGallery = project.gallery.slice(1).length ? project.gallery.slice(1) : project.gallery;

  useEffect(() => {
    setActiveStory("challenge");
    setLightbox(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [project.id]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") lightbox === null ? onClose() : setLightbox(null);
      if (lightbox !== null && event.key === "ArrowLeft") setLightbox((lightbox - 1 + visibleGallery.length) % visibleGallery.length);
      if (lightbox !== null && event.key === "ArrowRight") setLightbox((lightbox + 1) % visibleGallery.length);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightbox, onClose, visibleGallery.length]);

  return (
    <motion.div role="dialog" aria-modal="true" aria-labelledby="project-modal-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.45 }} className="fixed inset-0 z-50 overflow-y-auto bg-[var(--color-background)] text-[var(--color-foreground)]">
      <header className="sticky top-0 z-20 grid grid-cols-3 items-center border-b border-[var(--color-line)] px-[var(--space-page)] py-4 backdrop-blur-xl" style={{ backgroundColor: "color-mix(in srgb, var(--color-background) 90%, transparent)" }}>
        <button type="button" onClick={onClose} className="justify-self-start text-sm">← All work</button>
        <span className="justify-self-center text-center text-sm">{categoryLabels[project.category]} / {project.title}</span>
        <a href="#project-gallery" className="justify-self-end text-sm"><span className="hidden sm:inline">Explore the work </span>↓</a>
      </header>

      <main>
        <section className="px-[var(--space-page)] pb-10 pt-[clamp(4rem,10vw,8rem)]">
          <div className="mb-8 flex items-end justify-between font-mono text-[0.65rem] uppercase tracking-[0.14em]"><span>Selected work</span><span>{String(currentIndex + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span></div>
          <motion.h1 id="project-modal-title" initial={{ opacity: 0, y: reduceMotion ? 0 : 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.7, ease: "easeOut" }} className={`${textSizeClass(project.titleStyle)} text-[clamp(5rem,20vw,18rem)] font-medium leading-[0.72] tracking-[-0.075em]`} style={textStyle(project.titleStyle)}>{project.title}</motion.h1>
          <p className={`${textSizeClass(project.subtitleStyle)} mt-10 max-w-3xl text-[clamp(1.4rem,3vw,3rem)] leading-tight tracking-[-0.035em]`} style={textStyle(project.subtitleStyle)}>{project.subtitle || project.tags.join(" · ")}</p>
        </section>

        <img src={project.image.src} alt={project.image.alt} className={`${imageSizeClass(project.image)} w-full object-cover ${project.image.display ? '' : 'min-h-[55vh] md:min-h-[82vh]'}`} style={imageStyle(project.image)} />

        <section className="grid gap-16 px-[var(--space-page)] py-[var(--space-section)] lg:grid-cols-[1.5fr_0.7fr]">
          <div><p className="mb-10 font-mono text-xs uppercase tracking-[0.14em]">The project</p><p className={`${textSizeClass(project.overviewStyle)} max-w-5xl text-[clamp(1.55rem,3vw,3.2rem)] leading-[1.05] tracking-[-0.04em]`} style={textStyle(project.overviewStyle)}>{project.overview || fallbackOverview}</p></div>
          <div className="grid content-start gap-12 text-sm">
            <dl className="grid gap-5 border-t border-[var(--color-line)] pt-5">
              <div className="grid grid-cols-3 gap-4"><dt className="text-[var(--color-muted)]">Client</dt><dd className="col-span-2">{project.clientName || project.title}</dd></div>
              <div className="grid grid-cols-3 gap-4"><dt className="text-[var(--color-muted)]">Year</dt><dd className="col-span-2">{project.year || "Selected work"}</dd></div>
              {project.market && <div className="grid grid-cols-3 gap-4"><dt className="text-[var(--color-muted)]">Market</dt><dd className="col-span-2">{project.market}</dd></div>}
            </dl>
            <div>
              <p className="mb-5 border-t border-[var(--color-line)] pt-5 text-[var(--color-muted)]">What we did</p>
              <ul className="flex flex-wrap gap-2">
                {(project.scope?.length ? project.scope : project.tags).map((item) => (
                  <li
                    key={item}
                    className="flex min-h-8 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs"
                    style={{ backgroundColor: "color-mix(in srgb, var(--color-foreground) 6%, var(--color-background))" }}
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.25">
                      <path d={categoryIconPaths[project.category]} />
                    </svg>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {(project.challenge || project.solution || project.impact) && (
          <section className="border-t border-[var(--color-line)] px-[var(--space-page)] py-[var(--space-section)]">
            <h2 className="mb-16 text-[clamp(4.5rem,15vw,13rem)] font-medium leading-[0.8] tracking-[-0.07em]">The story.</h2>
            <div className="ml-auto max-w-5xl">
              {story.map((item, index) => item.copy && <div key={item.id} className="border-t border-[var(--color-line)]">
                <button type="button" onClick={() => setActiveStory(item.id)} aria-expanded={activeStory === item.id} className="flex w-full items-center justify-between py-6 text-left text-[clamp(1.4rem,2.5vw,2.5rem)]"><span><span className="mr-6 font-mono text-xs">0{index + 1}</span>{item.label}</span><span>{activeStory === item.id ? "−" : "+"}</span></button>
                <AnimatePresence initial={false}>{activeStory === item.id && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.4 }} className="overflow-hidden"><p className={`${textSizeClass(project.storyStyle)} pb-10 text-lg leading-relaxed text-[var(--color-muted)] sm:pl-14`} style={textStyle(project.storyStyle)}>{item.copy}</p></motion.div>}</AnimatePresence>
              </div>)}
            </div>
          </section>
        )}

        <section id="project-gallery" className="px-[var(--space-page)] py-[var(--space-section)]">
          <div className="mb-16 flex items-end justify-between gap-6"><h2 className={`${textSizeClass(project.galleryHeadingStyle)} text-[clamp(4rem,13vw,12rem)] font-medium leading-[0.8] tracking-[-0.07em]`} style={textStyle(project.galleryHeadingStyle)}>A closer look.</h2><span className="shrink-0 font-mono text-xs uppercase tracking-[0.14em]">{String(visibleGallery.length).padStart(2, "0")} images</span></div>
          <div className="grid gap-[var(--space-page)] md:grid-cols-2">
            {visibleGallery.map((image, index) => <motion.button key={`${image.src}-${index}`} type="button" onClick={() => setLightbox(index)} initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: reduceMotion ? 0 : 0.55 }} className="group text-left"><div className="overflow-hidden"><img src={image.src} alt={image.alt} className={`${imageSizeClass(image)} aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]`} style={imageStyle(image)} /></div><div className="mt-3 flex justify-between gap-5 text-xs"><span>{image.caption || image.alt}</span><span>Enlarge ↗</span></div></motion.button>)}
          </div>
        </section>
      </main>

      <footer className="grid min-h-[70vh] content-between bg-[var(--color-inverse-background)] px-[var(--space-page)] py-[var(--space-section)] text-[var(--color-inverse-foreground)]">
        <div className="flex justify-between text-sm"><button type="button" onClick={() => onSelect(previousProject)}>← Previous project</button><span>Next project</span></div>
        <button type="button" onClick={() => onSelect(nextProject)} className="mt-14 grid items-end gap-8 text-left md:grid-cols-[1fr_0.7fr]"><span className="text-[clamp(5rem,16vw,14rem)] leading-[0.72] tracking-[-0.075em]">{nextProject.title}</span><img src={nextProject.image.src} alt={nextProject.image.alt} className="aspect-[4/3] w-full object-cover" /></button>
      </footer>

      <AnimatePresence>{lightbox !== null && <motion.div role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid bg-[var(--color-inverse-background)] p-[var(--space-page)] text-[var(--color-inverse-foreground)]"><button type="button" onClick={() => setLightbox(null)} className="justify-self-end self-start">close ×</button><img src={visibleGallery[lightbox].src} alt={visibleGallery[lightbox].alt} className="max-h-[78vh] max-w-full place-self-center object-contain" /><div className="flex items-end justify-between gap-6"><button type="button" onClick={() => setLightbox((lightbox - 1 + visibleGallery.length) % visibleGallery.length)}>← Previous</button><span>{lightbox + 1} / {visibleGallery.length}</span><button type="button" onClick={() => setLightbox((lightbox + 1) % visibleGallery.length)}>Next →</button></div></motion.div>}</AnimatePresence>
    </motion.div>
  );
}

