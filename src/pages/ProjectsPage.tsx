import { TrackedLink } from "@/analytics/TrackedLink";
import type { CSSProperties } from "react";
import { CaseLayout } from "@/components/board";
import "./projects.css";
import { TradingDiagram } from "@/components/TradingDiagram";
import { BeyondBoard } from "@/components/landing/BeyondTiles";
import { builds, competitionProjects, tools } from "@/data/projects";

const accent = (color: string) => ({ "--c": color }) as CSSProperties;

export function ProjectsPage() {
  return (
    <CaseLayout accent="neutral" title="Projects | Shivam Kanodia" hideSwitcher backTo="/#selected" backLabel="Home">
      <header className="projects-hero">
        <h1>Beyond the internships.</h1>
        <p>Investing, hackathons, research, and things I&apos;ve built on my own time.</p>
      </header>
      <section id="beyond" className="case-block" aria-labelledby="beyond-title">
        <div className="case-block-head">
          <h2 id="beyond-title" className="sr-only">Outside the day job</h2>
        </div>
        <BeyondBoard />
      </section>
      <section id="builds" className="case-block" aria-labelledby="builds-title">
        <div className="case-block-head">
          <h2 id="builds-title">Things I build for myself</h2>
        </div>
        <div className="builds-grid">
          {builds.map((build) => (
            <article key={build.id} className="build" style={accent(build.accent)}>
              <div className="build-visual">
                {build.diagram ? <TradingDiagram /> : <img src={build.shot!.src} alt={build.shot!.alt} loading="lazy" />}
              </div>
              <p className="card-kicker">{build.kicker}</p>
              <h3>{build.title}</h3>
              <p className="build-line">{build.line}</p>
              {build.href ? (<div className="build-foot">
                  <TrackedLink className="build-link" href={build.href} target="_blank" rel="noopener noreferrer" tracking={{ eventName: "element_clicked", properties: { element_id: "build-felt", label: "Felt", section_id: "builds", destination_type: "external" } }}>
                    {build.linkLabel} <span className="arr arr-ne" aria-hidden="true">↗</span>
                  </TrackedLink>
                </div>) : null}
            </article>
          ))}
        </div>

        <p className="tools-kicker card-kicker">Small tools</p>
        <div className="tools-strip">
          {tools.map((tool) => {
            const inner = (
              <>
                <span className="tool-mark" aria-hidden="true">{tool.mark}</span>
                <div className="tool-body">
                  <h4>{tool.name}</h4>
                  <p>{tool.blurb}</p>
                </div>
                {tool.href ? <span className="tool-link">{tool.linkLabel} <span className="arr arr-ne" aria-hidden="true">↗</span></span> : null}
              </>
            );
            return tool.href ? (
              <TrackedLink key={tool.name} className="tool" href={tool.href} target="_blank" rel="noopener noreferrer" tracking={{ eventName: "element_clicked", properties: { element_id: "build-sticky-markdown-notes", label: "Sticky Markdown Notes", section_id: "builds", destination_type: "external" } }}>
                {inner}
              </TrackedLink>
            ) : (
              <article key={tool.name} className="tool">{inner}</article>
            );
          })}
        </div>
      </section>

      <section id="competitions" className="case-block" aria-labelledby="competitions-title">
        <div className="case-block-head">
          <h2 id="competitions-title">Competition builds</h2>
        </div>
        <div className="featured-projects">
          {competitionProjects.map((project) => (
            <article key={project.id} className={project.photo ? "project-card project-card-photo" : "project-card"} style={accent(project.accent)}>
              {project.photo ? <img src={project.photo.src} alt={project.photo.alt} width={1500} height={1000} loading="lazy" /> : null}
              <p className="project-meta"><span>{project.type}</span><time>{project.date}</time></p>
              <h3>{project.name}</h3>
              <p className="project-description">{project.description}</p>
              {project.ownership ? <p className="project-owned">{project.ownership}</p> : null}
              <strong>{project.proof}</strong>
              {project.article ? (
                <TrackedLink className="project-article" href={project.article} target="_blank" rel="noopener noreferrer" tracking={{ eventName: "element_clicked", properties: { element_id: "problems-worth-solving", label: "Problems Worth Solving", section_id: "projects", destination_type: "external" } }}>
                  Read the article <span className="arr arr-ne" aria-hidden="true">↗</span>
                </TrackedLink>
              ) : null}
            </article>
          ))}
        </div>
      </section>
    </CaseLayout>
  );
}
