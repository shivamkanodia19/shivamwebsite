import { Suspense, lazy, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { usePageTracking } from "@/analytics/usePageTracking";
import { AdminPage } from "@/admin/AdminPage";
import { SiteFooter } from "@/components/SiteFooter";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
import { ScrollProgress } from "@/components/Motion";
import { ProfileSections } from "@/components/ProfileSections";
import { NotFoundPage } from "@/pages/NotFoundPage";

/* Case pages are lazy so the landing bundle stays small. Each page file is owned by one page agent. */
const MaticPage = lazy(() => import("@/pages/cases/MaticPage").then((m) => ({ default: m.MaticPage })));
const LegendsPage = lazy(() => import("@/pages/cases/LegendsPage").then((m) => ({ default: m.LegendsPage })));
const ClinicalHoursPage = lazy(() => import("@/pages/cases/ClinicalHoursPage").then((m) => ({ default: m.ClinicalHoursPage })));
const ZiplinePage = lazy(() => import("@/pages/cases/ZiplinePage").then((m) => ({ default: m.ZiplinePage })));
const ProjectsPage = lazy(() => import("@/pages/ProjectsPage").then((m) => ({ default: m.ProjectsPage })));
const PitchPage = lazy(() => import("@/pages/PitchPage").then((m) => ({ default: m.PitchPage })));
const TemperPage = lazy(() => import("@/pages/cases/TemperPage").then((m) => ({ default: m.TemperPage })));

function useScrollToHash() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash]);
}

function HomePage() {
  useScrollToHash();
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <ScrollProgress />
      <Navbar />
      <main id="main">
        <Hero />
        <ProfileSections />
      </main>
      <SiteFooter />
    </>
  );
}

function RouteFallback() {
  return <div className="route-fallback" aria-busy="true" />;
}

function App() {
  usePageTracking();

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/work/matic" element={<MaticPage />} />
          <Route path="/work/legends" element={<LegendsPage />} />
          <Route path="/work/clinicalhours" element={<ClinicalHoursPage />} />
          <Route path="/work/zipline" element={<ZiplinePage />} />
          <Route path="/work/temper" element={<TemperPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/pitch" element={<PitchPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </MotionConfig>
  );
}

export default App;
