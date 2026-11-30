import { MotionConfig } from "motion/react";
import About from "./components/About";
import Clients from "./components/Clients";
import ContentSection from "./components/ContentSection";
import Disciplines from "./components/Disciplines";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Loader from "./components/Loader";
import Navbar from "./components/Navbar";
import Team from "./components/Team";
import Work from "./components/Work";
import { CmsProvider, useCms, type CmsPageSection } from "./data/cms";
import { siteTypographyClasses, siteTypographyStyle } from "./styles/cmsStyles";

const defaultSections: CmsPageSection[] = [
  { _key: "hero", _type: "sectionReference", sectionType: "hero" },
  { _key: "about", _type: "sectionReference", sectionType: "about" },
  { _key: "disciplines", _type: "sectionReference", sectionType: "disciplines" },
  { _key: "work", _type: "sectionReference", sectionType: "work" },
  { _key: "clients", _type: "sectionReference", sectionType: "clients" },
];

function Homepage() {
  const cms = useCms();
  const sections = cms?.homepage?.sections?.length ? cms.homepage.sections : defaultSections;

  return (
    <main>
      {sections.filter((section) => !section.hidden).map((section) => {
        if (section._type === "contentSection") return <ContentSection key={section._key} section={section} />;

        const components = {
          hero: <Hero />,
          about: <About />,
          disciplines: <Disciplines />,
          work: <Work />,
          clients: <Clients />,
          team: <Team />,
        };

        return <div key={section._key}>{components[section.sectionType]}</div>;
      })}
    </main>
  );
}

function SiteShell() {
  const cms = useCms();
  return (
    <div className={siteTypographyClasses(cms?.settings)} style={siteTypographyStyle(cms?.settings)}>
      <Loader />
      <Navbar />
      <Homepage />
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CmsProvider>
        <SiteShell />
      </CmsProvider>
    </MotionConfig>
  );
}
