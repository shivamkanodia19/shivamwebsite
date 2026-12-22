import { contactLinks } from "@/data/contact";
import { ithil } from "@/data/caseStudies";
import { Link } from "react-router-dom";
import { TrackedLink } from "@/analytics/TrackedLink";
import { CaseLink } from "@/components/CaseLink";

const pitchRoles = [
  {
    logo: "/brand/zipline-mark.png",
    slug: "zipline",
    company: "Zipline",
    role: "Commercial Strategy & Operations Intern",
    date: "Incoming / Spring 2027",
    href: "https://www.zipline.com/",
    external: true,
    elementId: "case-zipline-site",
    label: "Zipline",
  },
  {
    logo: ithil.mark,
    slug: "ithil",
    company: ithil.company,
    role: ithil.role,
    date: "Nov 2026 to now",
    href: ithil.site,
    external: true,
    elementId: "ithil-site",
    label: "Ithil Labs",
  },
  {
    logo: "/brand/matic-mark.svg",
    slug: "matic",
    company: "Matic",
    role: "Product Engineering Intern",
    date: "Summer 2026",
    href: "/work/matic",
    projectId: "matic" as const,
  },
  {
    logo: "/brand/legends-mark.png",
    slug: "legends",
    company: "Legends Global",
    role: "Business Insights Intern",
    date: "Summer 2026",
    href: "/work/legends",
    projectId: "legends" as const,
  },
  {
    logo: "/brand/clinicalhours-mark.png",
    slug: "clinicalhours",
    company: "ClinicalHours",
    role: "Co-founder",
    date: "2025 to 2026",
    href: "/work/clinicalhours",
    projectId: "clinicalhours" as const,
  },
] as const;

export function PitchPage() {
  return (
    <main className="min-h-screen bg-[var(--paper)] px-4 py-4 font-sans text-[var(--ink)] sm:px-8 sm:py-7">
      <div className="mx-auto max-w-[1200px]">
        <header className="flex items-center justify-between border-b border-[var(--line)] pb-4">
          <Link to="/" className="text-[14px] font-medium text-[var(--muted)] hover:text-[var(--ink)]">
            ← Portfolio
          </Link>
          <p className="text-[13px] text-[var(--muted)]">Brief / 2026</p>
        </header>

        <section className="grid gap-8 py-10 lg:grid-cols-[1fr_1.05fr] lg:items-end lg:py-14">
          <div>
            <p className="text-[13px] font-medium text-[var(--muted)]">Product / Data / Operations</p>
            <h1 className="mt-5 max-w-[760px] text-[clamp(40px,5.2vw,64px)] font-semibold leading-[1.04] tracking-[-0.04em]">
              Shivam Kanodia
            </h1>
            <p className="mt-3 text-[clamp(19px,1.8vw,24px)] font-medium tracking-[-0.02em]">
              I build products and the numbers behind them.
            </p>
            <p className="mt-6 max-w-[620px] text-[clamp(16px,1.5vw,19px)] leading-relaxed text-[var(--muted)]">
              Product engineering at Matic. Pricing analytics at Legends Global. Co-founder of ClinicalHours and Ithil Labs. Incoming at Zipline, Spring 2027.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <TrackedLink href={`mailto:${contactLinks.email}`} className="button button-primary" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>Email</TrackedLink>
              <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="button button-secondary" tracking={{ eventName: "resume_viewed", properties: { placement: "pitch" } }}>Resume <span className="arr arr-ne" aria-hidden="true">↗</span></TrackedLink>
            </div>
          </div>

          <div className="grid gap-0">
            {pitchRoles.map((item) => {
              const body = (
                <>
                  <span className="logo-tile">
                    <img src={item.logo} alt={`${item.company} logo`} />
                  </span>
                  <div>
                    <h2 className="text-base font-semibold tracking-[-0.02em]">{item.company}</h2>
                    <p className="mt-1 text-sm text-[var(--muted)]">{item.role}</p>
                  </div>
                  <span className="text-[13px] text-[var(--muted)]">{item.date}</span>
                </>
              );
              const className = "grid grid-cols-[36px_1fr_auto] items-center gap-4 border-b border-[var(--line)] py-3 first:border-t";
              if ("external" in item && item.external) {
                return (
                  <TrackedLink
                    key={item.company}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={className}
                    tracking={{ eventName: "element_clicked", properties: { element_id: item.elementId, label: item.label, section_id: "work", destination_type: "external" } }}
                  >
                    {body}
                  </TrackedLink>
                );
              }
              return (
                <CaseLink key={item.company} to={item.href} className={className} projectId={"projectId" in item ? item.projectId : undefined}>
                  {body}
                </CaseLink>
              );
            })}
          </div>
        </section>

        <section className="grid gap-3 border-t border-[var(--line)] pt-5 md:grid-cols-3">
          <CaseLink to="/work/clinicalhours" className="min-h-[210px] rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--ink)]" projectId="clinicalhours">
            <p className="text-[13px] font-medium text-[var(--muted)]">ClinicalHours</p>
            <h2 className="mt-8 text-2xl font-semibold tracking-[-0.03em]">Idea to a deployed MVP.</h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">1,000+ student users. Partner clinic applications rose 325% to 150+; recruiting time fell 50%.</p>
          </CaseLink>
          <CaseLink to="/work/matic" className="min-h-[210px] rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--ink)]" projectId="matic">
            <p className="text-[13px] font-medium text-[var(--muted)]">Matic</p>
            <h2 className="mt-8 text-2xl font-semibold tracking-[-0.03em]">A physician inbox.</h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">Built to give each physician back about 90 minutes a day. 90% first-pass approval, 64% lower latency, 82% lower token cost.</p>
          </CaseLink>
          <CaseLink to="/work/legends" className="min-h-[210px] rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--ink)]" projectId="legends">
            <p className="text-[13px] font-medium text-[var(--muted)]">Legends Global</p>
            <h2 className="mt-8 text-2xl font-semibold tracking-[-0.03em]">Stadium pricing.</h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">Pricing model for 1,400+ SKUs with $3.6M projected annual revenue uplift.</p>
          </CaseLink>
        </section>

        <footer className="mt-5 flex flex-col gap-4 border-t border-[var(--line)] py-5 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>Texas A&amp;M, class of 2029</p>
          <div className="flex gap-5">
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--ink)] underline-offset-3 hover:underline" tracking={{ eventName: "resume_viewed", properties: { placement: "pitch" } }}>Resume <span className="arr arr-ne" aria-hidden="true">↗</span></TrackedLink>
            <TrackedLink href={contactLinks.linkedin} target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--ink)] underline-offset-3 hover:underline" tracking={{ eventName: "contact_clicked", properties: { channel: "linkedin" } }}>LinkedIn <span className="arr arr-ne" aria-hidden="true">↗</span></TrackedLink>
            <TrackedLink href={`mailto:${contactLinks.email}`} className="font-medium text-[var(--ink)] underline-offset-3 hover:underline" tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>Email <span className="arr arr-ne" aria-hidden="true">↗</span></TrackedLink>
          </div>
        </footer>
      </div>
    </main>
  );
}
