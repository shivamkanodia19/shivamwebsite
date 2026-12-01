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
          thesis={<>A strategy lab that trades options on a <em>paper account.</em></>}
          lede="Temper tests options swing strategies live on an Alpaca paper account and shows every trade: the fill, the exit plan, the exit reason, and why a signal did not become an order. No real money."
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
        title={<>Every trade, <em>and every non-trade.</em></>}
        visual={
          <Board>
            <TradeAnatomy />
            <SkippedSignals />
          </Board>
        }
      >
        <p>
          Most trading dashboards show what a strategy bought. I wanted a lab that also shows what it decided not to do,
          because that is where most of the judgment lives.
        </p>
        <p>
          Temper tests options swing strategies live on an Alpaca paper account. For every trade it records the fill, the
          exit plan (stop, target, trailing stop, max hold), the exit reason, and the P&amp;L. For every signal that did not
          become an order, it records why. No real money is involved, on purpose: the system and the strategies get tested
          honestly with nothing at stake but the result.
        </p>
      </Chapter>

      {/* 02 */}
      <Chapter
        id="engine"
        number="02"
        title={<>One writer <em>per concern.</em></>}
        visual={
          <Board>
            <Figure
              span={12}
              number="01"
              label="ENGINE ARCHITECTURE"
              title="Four engines, one writer per concern."
              description="Each role runs on its own schedule, holds its own lock, and is the only writer of its own state. They share the database and the broker, and nothing else."
              badge="illustrative"
              legend={[
                { label: "writes (one writer each)", kind: "solid", color: "var(--accent)" },
                { label: "broker calls", kind: "dashed" },
                { label: "lock row per role", kind: "dot", color: "var(--ink)" },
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
          A trading engine fails in boring ways. Two runs overlap. Two parts of the code update the same order. A slow step
          holds up an urgent one. I designed the engine around those failure modes.
        </p>
        <p>
          The engine is one Supabase Edge Function that runs as four roles on their own cron schedules, each with its own
          lock row. Orders runs every 30s: it syncs fills, reprices or cancels working orders, and recovers stuck ones.
          Entries, exits, and the ledger each run every 60s.
        </p>
        <p>
          Each concern has exactly one writer, and every state change is a compare-and-set, so a role acting on stale state
          fails instead of overwriting newer state. The trading universe is sized so the worst-case pass stays well under
          Alpaca&apos;s per-minute API limit.
        </p>
      </Chapter>

      {/* 03 */}
      <Chapter
        id="fills"
        number="03"
        title={<>Walk the price. <em>Never chase it.</em></>}
        visual={
          <Board>
            <RepriceLadder />
            <Figure
              span={{ lg: 5, md: 6 }}
              number="02"
              label="POSITION SIZING"
              title="Size follows conviction."
              description="How far a signal clears its threshold sets the size. Under the line, there is no order."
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
          Option spreads are wide, so a market order gives away the edge before the trade starts. Entries go in as limit
          orders at the mid and step toward the ask on a fixed ladder. If the price runs away or the order sits too long,
          the entry is cancelled and logged. Missing a trade is fine.
        </p>
        <p>
          Exits get the opposite rule: they are never abandoned. A position that needs to close keeps walking toward the bid
          until it does, because an exit that gives up leaves open risk on the book.
        </p>
        <p>
          Size comes from how far a signal clears its threshold. A signal just over the line gets a small position, a strong
          one gets a full position, and anything under the line never becomes an order.
        </p>
      </Chapter>

      {/* 04 */}
      <Chapter
        id="dashboard"
        number="04"
        title={<>The real thing, <em>on paper.</em></>}
        visual={
          <Board>
            <DashboardEmbed />
            <DashboardNotes />
          </Board>
        }
      >
        <p>
          This is the production dashboard, embedded live. It shows the same records the engine writes: fills, exit plans,
          exit reasons, and the signals that were skipped, with their reasons. Every number on it comes from a paper account.
        </p>
      </Chapter>

      {/* 05 */}
      <Chapter
        id="research"
        number="05"
        title={<>Built to catch me <em>fooling myself.</em></>}
        visual={
          <Board>
            <Figure
              span={12}
              number="03"
              label="RESEARCH HARNESS"
              title="Four guards between a backtest and a belief."
              description="A strategy has to clear every guard, in order, before I trust it. Failing one sends it to the discard pile, not back for tuning."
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
                <p className="kicker kicker-accent">Checking the model first</p>
                <StatusStamp status="VALIDATED" />
              </div>
              <p className="tp-model-num">~4.7 points</p>
              <p className="tp-model-label">of premium: typical error of the Black-Scholes exit model against real option quotes</p>
              <p className="tp-runner-body">Entries in research use the real ask. Only exits are modeled, so every result carries this error.</p>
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
                An older backtest runner let trades outlive the exit plan it was supposed to test. Its results described a
                strategy that did not exist, so I threw the runner out.
              </p>
            </Tile>
            </div>
          </Board>
        }
      >
        <p>
          A backtest is an argument with yourself, and it is easy to win. So I built the research harness around the specific
          ways backtests lie.
        </p>
        <p>
          It runs on real historical option chains. Entries use the real ask. Exits are modeled with Black-Scholes, because
          the exact exit quote is often missing, and I checked the model against real quotes before trusting it. Every result
          carries that measured error.
        </p>
        <p>
          Then a strategy has to beat a date-matched control, hold up when trades are clustered by week, survive a trials
          ledger that counts every variant I tried, and pass a one-shot out-of-sample exam.
        </p>
      </Chapter>

      {/* 06 */}
      <Chapter
        id="tradeoffs"
        number="06"
        title={<>The calls, <em>and what they cost.</em></>}
        visual={<DecisionTable rows={temperDecisions} />}
      >
        <p>
          Almost every rule in Temper trades a little opportunity for a lot of predictability. These are the ones I would make
          again.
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
