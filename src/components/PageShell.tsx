import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";

type PageShellProps = {
  meta: string;
  title: string;
  lede: string;
  backTo: string;
  backLabel: string;
  aside?: ReactNode;
  children: ReactNode;
};

export function PageShell({ meta, title, lede, backTo, backLabel, aside, children }: PageShellProps) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <>
      <a className="skip-link" href="#page-main">Skip to content</a>
      <Navbar />
      <main id="page-main" className="case-page">
        <div className="site-container">
          <div className="case-topbar">
            <Link className="case-back" to={backTo}>
              <span aria-hidden="true">←</span> {backLabel}
            </Link>
          </div>
          <header className="case-hero">
            <div>
              <p className="case-meta">{meta}</p>
              <h1>{title}</h1>
              <p className="case-lede">{lede}</p>
            </div>
            {aside}
          </header>
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
