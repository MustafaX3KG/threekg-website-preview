import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { categoryIconPaths, categoryLabels, workProjects, type WorkCategory, type WorkProject } from "../data/work";
import ProjectModal from "./ProjectModal";
import { useCms } from "../data/cms";
import { imageSizeClass, imageStyle, textSizeClass, textStyle } from "../styles/cmsStyles";

type Filter = "all" | WorkCategory;

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All work" },
  ...Object.entries(categoryLabels).map(([id, label]) => ({ id: id as WorkCategory, label })),
];

const allWorkIconPath = "M4 5h16M7 12h10M10 19h4";

function ProjectLogo({ project }: { project: WorkProject }) {
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const bundledLogo = workProjects.find((item) => item.id === project.id)?.logo;
  const source = [project.logo, bundledLogo].find(
    (candidate) => candidate && !failedSources.includes(candidate),
  );

  return (
    <div
      className="flex h-12 w-32 items-center justify-center p-2"
      style={{ backgroundColor: "var(--color-background)", color: "var(--color-foreground)" }}
    >
      {source ? (
        <img
          src={source}
          alt={`${project.clientName || project.title} logo`}
          className="h-full w-full object-contain"
          onError={() => setFailedSources((previous) => [...previous, source])}
        />
      ) : (
        <span className="text-center text-xs font-medium leading-tight">{project.clientName || project.title}</span>
      )}
    </div>
  );
}

export default function Work() {
  const cms = useCms();
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("all");
  const [showAll, setShowAll] = useState(false);
  const [selectedProject, setSelectedProject] = useState<WorkProject | null>(null);

  const allProjects = useMemo<WorkProject[]>(() => cms?.projects?.length
    ? cms.projects.map((project) => ({
        id: project.id,
        title: project.title,
        category: project.category as WorkCategory,
        image: {src: project.coverImage.url, alt: project.coverImage.alt, display: project.coverImage.display},
        logo: project.clientLogo?.url,
        tags: project.tags || [],
        gallery: (project.gallery || []).map((image) => ({src: image.url, alt: image.alt, caption: image.caption, display: image.display})),
        subtitle: project.subtitle,
        overview: project.overview,
        clientName: project.clientName,
        year: project.year,
        market: project.market,
        scope: project.scope,
        challenge: project.challenge,
        solution: project.solution,
        impact: project.impact,
        titleStyle: project.titleStyle,
        subtitleStyle: project.subtitleStyle,
        overviewStyle: project.overviewStyle,
        storyStyle: project.storyStyle,
        galleryHeadingStyle: project.galleryHeadingStyle,
      }))
    : workProjects, [cms?.projects]);

  const filteredProjects = useMemo(
    () => filter === "all" ? allProjects : allProjects.filter((project) => project.category === filter),
    [filter, allProjects],
  );
  const visibleProjects = showAll || filter !== "all" ? filteredProjects : filteredProjects.slice(0, 6);

  const openProject = (project: WorkProject) => {
    setSelectedProject(project);
    window.history.replaceState(null, "", `#project-${project.id}`);
  };

  const closeProject = () => {
    setSelectedProject(null);
    window.history.replaceState(null, "", "#work");
  };

  useEffect(() => {
    const syncFromHash = () => {
      const id = window.location.hash.match(/^#project-(.+)$/)?.[1];
      if (!id) return;
      const project = allProjects.find((item) => item.id === id);
      if (project) setSelectedProject(project);
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [allProjects]);

  return (
    <section
      id="work"
      className="border-t border-[var(--color-line)] px-[var(--space-page)] py-[var(--space-section)]"
      style={{
        backgroundColor: "var(--color-background)",
        color: "var(--color-foreground)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <div className="mb-12 grid gap-8 md:grid-cols-12 md:items-end">
        <p className="font-mono text-xs uppercase tracking-[0.16em] md:col-span-3">Portfolio / 2026</p>
        <h2 className={`${textSizeClass(cms?.homepage?.selectedWorkHeadingStyle)} max-w-[8ch] text-[clamp(4rem,11vw,10rem)] font-medium leading-[0.82] tracking-[-0.065em] md:col-span-9`} style={textStyle(cms?.homepage?.selectedWorkHeadingStyle)}>
          {cms?.homepage?.selectedWorkHeading || "Selected work."}
        </h2>
      </div>

      <div className="mb-10 flex items-center gap-2 overflow-x-auto py-2" role="group" aria-label="Filter projects">
        {filters.map((item) => {
          const count = item.id === "all" ? allProjects.length : allProjects.filter((project) => project.category === item.id).length;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => {
                setFilter(item.id);
                setShowAll(item.id !== "all");
              }}
              className="flex min-h-9 shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-foreground)]"
              style={{
                color: "var(--color-foreground)",
                backgroundColor: filter === item.id
                  ? "color-mix(in srgb, var(--color-foreground) 12%, var(--color-background))"
                  : "color-mix(in srgb, var(--color-foreground) 6%, var(--color-background))",
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.25">
                <path d={item.id === "all" ? allWorkIconPath : categoryIconPaths[item.id]} />
              </svg>
              <span>{item.label}</span>
              <sup className="relative -top-1 ml-0.5 text-[0.6rem] leading-none" style={{ color: "var(--color-foreground)" }}>{count}</sup>
            </button>
          );
        })}
      </div>

      <motion.div layout className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visibleProjects.map((project) => (
            <motion.article
              layout
              key={project.id}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              whileHover={reduceMotion ? undefined : "hover"}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: reduceMotion ? 0 : 0.45 }}
              role="button"
              tabIndex={0}
              aria-label={`Open ${project.title} project`}
              className="group relative aspect-[4/5] cursor-pointer overflow-hidden"
              onClick={() => openProject(project)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openProject(project);
                }
              }}
            >
              <motion.img
                variants={{ hover: { scale: 1.03 } }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                src={project.image.src}
                alt={project.image.alt}
                style={imageStyle(project.image)}
                className={`${imageSizeClass(project.image)} absolute inset-0 h-full w-full object-cover`}
              />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, color-mix(in srgb, var(--color-inverse-background) 82%, transparent), transparent 68%)" }} />
              <div className="absolute inset-0 flex flex-col justify-between p-6" style={{ color: "var(--color-inverse-foreground)" }}>
                <ProjectLogo project={project} />
                <div>
                  <p className="mb-2 font-mono text-xs uppercase tracking-widest">{categoryLabels[project.category]}</p>
                  <h3 className="text-[clamp(2rem,3vw,3rem)] leading-none tracking-[-0.045em]">{project.title}</h3>
                  <motion.div variants={{ hover: { opacity: 1, y: 0 } }} initial={{ opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 12 }} className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
                  </motion.div>
                  <p className="mt-6 text-sm underline underline-offset-4">View project ↗</p>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>

      <div className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-[var(--color-line)] pt-6 sm:flex-row sm:items-center">
        <p className="font-mono text-sm">{String(visibleProjects.length).padStart(2, "0")} / {String(allProjects.length).padStart(2, "0")} projects</p>
        {filter === "all" && !showAll && (
          <button type="button" onClick={() => setShowAll(true)} className="border-b border-[var(--color-foreground)] pb-1">
            view all {allProjects.length} projects ↓
          </button>
        )}
      </div>

      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            projects={filteredProjects}
            onClose={closeProject}
            onSelect={openProject}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

