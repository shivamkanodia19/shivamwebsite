import { TrackedLink } from "@/analytics/TrackedLink";
import { tileProps } from "@/components/board/tileProps";
import { AvfTile, VeloTile } from "@/components/landing/AvfVelo";
import { TemperLive } from "@/components/landing/TemperLive";
import "@/components/board/board.css";
import "./beyond.css";

function ResearchTile() {
  return (
    <TrackedLink
      href="/img/research-poster.jpg"
      target="_blank"
      rel="noopener noreferrer"
      {...tileProps({ span: { lg: 12, md: 6 }, lift: true, className: "research-tile" })}
      tracking={{ eventName: "element_clicked", properties: { element_id: "research-poster", label: "Research poster", section_id: "selected", destination_type: "project" } }}
    >
      <div className="research-copy">
        <p className="kicker">Research · Texas A&amp;M</p>
        <h3 className="beyond-title beyond-title-sm">Cattle futures forecasting</h3>
        <p>
          A cattle-economics tool with 65 inputs, plus forecasts for CME cattle futures. SARIMA is a model that learns seasonal price patterns. An ensemble blends it with other models. I presented it at Student Research Week.
        </p>
        <span className="beyond-open">View the poster <span className="arr arr-ne" aria-hidden="true">↗</span></span>
      </div>
      <div className="research-poster">
        <img src="/img/research-poster.jpg" alt="Cattle futures forecasting research poster" width="483" height="378" loading="lazy" />
      </div>
    </TrackedLink>
  );
}

/** The four larger pieces outside the internships: venture fund, hackathon build, research, trading lab. */
export function BeyondBoard() {
  return (
    <div className="board">
      <AvfTile />
      <VeloTile />
      <ResearchTile />
      <TemperLive />
    </div>
  );
}
