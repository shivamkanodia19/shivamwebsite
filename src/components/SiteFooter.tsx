import { contactLinks } from "@/data/contact";
import { TrackedLink } from "@/analytics/TrackedLink";

export function SiteFooter() {
  return (
    <footer id="site-contact" className="site-footer">
      <div className="site-container">
        <div className="footer-grid">
          <p className="footer-name">Shivam Kanodia</p>
          <div className="footer-links">
            <TrackedLink href={`mailto:${contactLinks.email}`} tracking={{ eventName: "contact_clicked", properties: { channel: "email" } }}>Email</TrackedLink>
            <TrackedLink href={contactLinks.linkedin} target="_blank" rel="noopener noreferrer" tracking={{ eventName: "contact_clicked", properties: { channel: "linkedin" } }}>LinkedIn</TrackedLink>
            <TrackedLink href="/resume.pdf" target="_blank" rel="noopener noreferrer" tracking={{ eventName: "resume_viewed", properties: { placement: "footer" } }}>Resume</TrackedLink>
            <TrackedLink href="/pitch" tracking={{ eventName: "pitch_opened", properties: {} }}>Pitch</TrackedLink>
          </div>
        </div>
        <div className="footer-meta">
          <span>Anonymous analytics track visits and clicks. Session replays mask page text and inputs. No analytics on private admin pages.</span>
          <span>Updated Dec 2026</span>
        </div>
      </div>
    </footer>
  );
}
