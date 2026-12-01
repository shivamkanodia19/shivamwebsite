import { TrackedLink } from "@/analytics/TrackedLink";
import {
  Board,
  CaseCover,
  CaseLayout,
  Chapter,
  ChapterNav,
  DecisionTable,
  Figure,
  NextCase,
  NotClaiming,
  StackLine,
  StatusStamp,
  SystemMap,
  Tile,
} from "@/components/board";
import { EngineClock } from "@/components/demos/temper/EngineClock";
import { EngineDiagram } from "@/components/demos/temper/EngineDiagram";
import { RepriceLadder } from "@/components/demos/temper/RepriceLadder";
import { SizingRamp } from "@/components/demos/temper/SizingRamp";
import {
  DashboardEmbed,
  DashboardNotes,
  FailureModes,
  SkippedSignals,
  TradeAnatomy,
} from "@/components/demos/temper/TemperTiles";
import { TrialsLedger } from "@/components/demos/temper/TrialsLedger";
import {
  TEMPER_DASHBOARD_URL,
  researchMap,
  temperChapters,
  temperDecisions,
  temperMeta,
  temperNotClaiming,
  temperOwned,
  temperReceipts,
  temperStack,
} from "@/data/cases/temper";
import "./temper.css";

/* Facts: review/temper-local.md. Paper trading only. Never show commit, test, or quote counts.
   Number budget outside demos: 30s, 60s, ~4.7 pts, 32%. */

export function TemperPage() {
  return (
    <CaseLayout accent="temper" current="temper" title="Temper, paper-trading strategy lab | Shivam Kanodia">
      <div className="tp-cover">
        <CaseCover
          meta={temperMeta}
          thesis="A strategy lab that trades options on a paper account."
          lede="Temper tests options swing strategies live on an Alpaca paper account. It shows every trade, and why a signal didn't become one. No real money."
          receipts={temperReceipts}
          owned={{ items: temperOwned }}
          actions={
            <TrackedLink
              className="tp-cover-link"
              href={TEMPER_DASHBOARD_URL}
              target="_blank"
              rel="noopener noreferrer"
              tracking={{ eventName: "element_clicked", properties: { element_id: "temper-dashboard", label: "Temper dashboard", section_id: "options-bots", destination_type: "external" } }}
            >
              Live dashboard <span aria-hidden="true">↗</span>
            </TrackedLink>
          }
        />
      </div>

      <ChapterNav items={temperChapters} />

      {/* 01 */}
      <Chapter
        id="idea"
        number="01"
        title="Every trade, and every non-trade."
        visual={
          <Board>
            <TradeAnatomy />
            <SkippedSignals />
          </Board>
        }
      >
        <p>
          Most trading dashboards show what a strategy bought. I wanted to see what it chose not to do. That&apos;s where
          the judgment is.
        </p>
        <p>
          Every trade logs the fill, the exit plan, why it closed, and the P&amp;L. Every skipped signal logs why.
        </p>
        <p>It&apos;s a paper account on purpose. No real money.</p>
      </Chapter>

      {/* 02 */}
      <Chapter
        id="engine"
        number="02"
        title="Each piece of data has one owner."
        visual={
          <Board>
            <Figure
              span={12}
              number="01"
              label="ENGINE ARCHITECTURE"
              title="Four jobs, one owner per piece of data."
              description="Each job has its own timer and lock, and only writes its own data. They share the database and the broker."
              badge="illustrative"
              legend={[
                { label: "writes (one owner each)", kind: "solid", color: "var(--accent)" },
                { label: "broker calls", kind: "dashed" },
                { label: "one lock per job", kind: "dot", color: "var(--ink)" },
              ]}
              caption="Cadences are the live engine's. State names are simplified."
            >
              <EngineDiagram />
            </Figure>
            <EngineClock />
            <FailureModes />
          </Board>
        }
      >
        <p>
          Trading engines break in boring ways: two runs overlap, two parts of the code edit the same order, or a slow step
          blocks an urgent one. I designed around those.
        </p>
        <p>
          It&apos;s one Supabase Edge Function running as four jobs on their own timers, each with a lock so two runs never overlap.
        </p>
        <p>
          Each piece of data has one owner. An update checks the current value first, so an old update can&apos;t
          overwrite a newer one.
        </p>
      </Chapter>

      {/* 03 */}
      <Chapter
        id="fills"
        number="03"
        title="Walk the price. Never chase it."
        visual={
          <Board>
            <RepriceLadder />
            <Figure
              span={{ lg: 5, md: 6 }}
              number="02"
              label="POSITION SIZING"
              title="Size follows conviction."
              description="How far a signal clears its threshold sets the size. Under the line, no order."
              badge="illustrative"
              caption="The formula is the live engine's. The axes are unscaled."
              className="tp-ramp-fig"
            >
              <SizingRamp />
            </Figure>
          </Board>
        }
      >
        <p>
          Option spreads are wide. A market order gives up the edge before the trade even starts.
        </p>
        <p>
          So entries go in as limits at the mid and step toward the ask. If the price runs away or the order sits too long,
          it gets cancelled and logged. Missing a trade is fine.
        </p>
        <p>
          Exits never give up. They keep walking toward the bid, because an abandoned exit leaves open risk on the book.
        </p>
        <p>Size depends on how far a signal clears its threshold. Under the line, no order.</p>
      </Chapter>

      {/* 04 */}
      <Chapter
        id="dashboard"
        number="04"
        title="The real thing, on paper."
        visual={
          <Board>
            <DashboardEmbed />
            <DashboardNotes />
          </Board>
        }
      >
        <p>
          This is the production dashboard, live. It shows the same records the engine writes, all from a paper account.
        </p>
      </Chapter>

      {/* 05 */}
      <Chapter
        id="research"
        number="05"
        title="Built to catch me fooling myself."
        visual={
          <Board>
            <Figure
              span={12}
              number="03"
              label="RESEARCH HARNESS"
              title="Four checks before I trust a backtest."
              description="A strategy clears every check, in order, or it gets discarded. No going back to tune it."
              badge="illustrative"
              legend={[
                { label: "evidence moves forward", kind: "solid" },
                { label: "modeled, with measured error", kind: "dashed" },
                { label: "fails a guard", kind: "escalate" },
              ]}
            >
              <SystemMap config={researchMap} stepper />
            </Figure>
            <TrialsLedger />
            <div className="tp-side-stack">
            <Tile tone="paper" className="tp-model">
              <div className="tp-tile-head">
                <p className="kicker kicker-accent">I checked the model first</p>
                <StatusStamp status="VALIDATED" />
              </div>
              <p className="tp-model-num">~4.7 points</p>
              <p className="tp-model-label">of premium: typical error of the exit model vs. real option quotes</p>
              <p className="tp-runner-body">Research entries use the real ask. Only exits are modeled, so every result carries this error.</p>
            </Tile>
            <Tile className="tp-runner">
              <div className="tp-tile-head">
                <p className="kicker kicker-accent">The runner I threw away</p>
                <StatusStamp status="DISCARDED" dashed />
              </div>
              <p className="tp-runner-big">
                <span className="tp-runner-num">32%</span> of its trades stayed open past their max hold.
              </p>
              <p className="tp-runner-body">
                An old backtest runner let trades outlive their exit plan. Its results described a strategy that didn&apos;t
                exist, so I scrapped it.
              </p>
            </Tile>
            </div>
          </Board>
        }
      >
        <p>
          Backtests are easy to fool yourself with. I built the harness around the specific ways backtests go wrong.
        </p>
        <p>
          It uses real historical option chains. Exits are modeled with Black-Scholes, since the exit quote is often
          missing, and I checked that model against real quotes first.
        </p>
        <p>
          Then it has to beat a control on the same dates. It has to hold up when trades from the same week count as one,
          since they share a market. Last, it survives the trials ledger and gets one shot at data it has never seen.
        </p>
      </Chapter>

      {/* 06 */}
      <Chapter
        id="tradeoffs"
        number="06"
        title="Every rule costs something."
        visual={<DecisionTable rows={temperDecisions} />}
      >
        <p>
          Every rule here gives something up. These are the ones I&apos;d make again.
        </p>
      </Chapter>

      <div className="tp-closing">
        <NotClaiming items={temperNotClaiming} />
        <StackLine items={temperStack} />
      </div>

      <NextCase projectId="zipline" to="/work/zipline" name="Zipline" line="Next stop: commercial strategy for drone delivery." />
    </CaseLayout>
  );
}
