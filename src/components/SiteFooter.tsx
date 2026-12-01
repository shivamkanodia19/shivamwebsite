import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";

export function SiteFooter() {
  return (
    <footer id="site-contact" className="site-footer">
      <div className="site-container">
        <div className="footer-grid">
          <div>
            <p className="footer-name">Shivam Kanodia</p>
            <p className="footer-position">Building things at Texas A&amp;M. Joining Zipline in Spring 2027.</p>
          </div>
          <div className="footer-links">
            <TrackedLink href={`mailto:${contactLinks.email}`} tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>Email</TrackedLink>
            <TrackedLink href={contactLinks.linkedin} target="_blank" rel="noopener noreferrer" tracking={{ eventName: "contact_clicked", properties: { channel: "linkedin" } }}>LinkedIn <span aria-hidden="true">↗</span></TrackedLink>
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" tracking={{ eventName: "resume_viewed", properties: { placement: "footer" } }}>Resume <span aria-hidden="true">↗</span></TrackedLink>
            <TrackedLink href="/pitch" tracking={{ eventName: "pitch_opened", properties: {} }}>Pitch <span aria-hidden="true">→</span></TrackedLink>
          </div>
        </div>
        <div className="footer-meta">
          <span>Texas A&amp;M · Industrial &amp; Systems Engineering · Engineering Honors · Integrated M.S. Finance</span>
          <span>Updated Dec 2026</span>
        </div>
        <p className="footer-privacy">Privacy: anonymous analytics track visits and clicks. Session replays mask page text and inputs. No analytics on private admin pages.</p>
      </div>
    </footer>
  );
}
