import { useRef, useState, type FocusEvent, type KeyboardEvent, type UIEvent } from "react";
import { photos } from "@/data/photos";
import { useInViewLoop, useLoopTimer } from "@/components/board/useInViewLoop";
import "./photo-carousel.css";

const SECONDS_PER_PHOTO = 6;

/* Every file in src/photos, resized to three widths and converted to WebP by the build. */
const files = import.meta.glob<string>("../photos/*.{jpg,jpeg,png,webp}", {
  eager: true,
  import: "default",
  query: { w: "480;800;1200", withoutEnlargement: "", format: "webp", quality: "76", as: "srcset" },
});

/* A listed photo whose file is missing is left out, never shown broken. A unit test catches it first. */
const slides = photos.flatMap((photo) => {
  const srcSet = files[`../photos/${photo.file}`];
  return srcSet ? [{ ...photo, srcSet }] : [];
});

/**
 * A strip of photos that scrolls sideways, so swiping is the browser's own. It moves by itself until
 * the visitor touches it. With reduced motion it never moves by itself.
 */
export function PhotoCarousel() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  /** The photo a button or key is moving to, so photos passed on the way are not announced. */
  const aim = useRef<number | null>(null);
  const [wanted, setWanted] = useState(true);
  const [hover, setHover] = useState(false);
  const { active, reduced } = useInViewLoop(root, { amount: 0.4 });
  const playing = active && wanted && !hover && slides.length > 1;

  const show = (next: number) => {
    const strip = track.current;
    if (!strip) return;
    const target = (next + slides.length) % slides.length;
    aim.current = target;
    setIndex(target);
    strip.scrollTo({ left: target * strip.clientWidth, behavior: reduced ? "auto" : "smooth" });
  };
  useLoopTimer(playing, SECONDS_PER_PHOTO * 1000, () => show(index + 1));

  const stop = () => setWanted(false);
  const go = (next: number) => {
    stop();
    show(next);
  };
  const stopOnKeyboardFocus = (event: FocusEvent<HTMLElement>) => {
    if (event.currentTarget.matches(":focus-visible")) stop();
  };
  const takeOver = () => {
    aim.current = null;
    stop();
  };
  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const strip = event.currentTarget;
    const at = strip.scrollLeft / Math.max(1, strip.clientWidth);
    if (aim.current !== null && Math.abs(at - aim.current) > 0.02) return;
    aim.current = null;
    setIndex(Math.round(at));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: slides.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next);
  };

  if (!slides.length) return null;

  return (
    <section
      ref={root}
      className="photos"
      aria-roledescription="carousel"
      aria-label="Photos of Shivam"
      onPointerEnter={(event) => event.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div className="photos-frame">
        <div
          ref={track}
          className="photos-track"
          role="group"
          aria-label="Photos, use the arrow keys to move"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onFocus={stopOnKeyboardFocus}
          onPointerDown={takeOver}
          onWheel={(event) => Math.abs(event.deltaX) > Math.abs(event.deltaY) && takeOver()}
          onScroll={onScroll}
        >
          {slides.map((slide, i) => (
            <img
              key={slide.file}
              className="photos-img"
              srcSet={slide.srcSet}
              sizes="(max-width: 860px) 100vw, 520px"
              alt={`${slide.alt}. Photo ${i + 1} of ${slides.length}`}
              aria-hidden={i !== index}
              style={{ objectPosition: slide.focus }}
              width={1000}
              height={800}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
            />
          ))}
        </div>
      </div>
      <div className="photos-bar">
        <p className="photos-caption" aria-live={playing ? "off" : "polite"}>{slides[index]?.caption}</p>
        {slides.length > 1 ? (
          <div className="photos-controls">
            <span className="photos-ticks" aria-hidden="true">
              {slides.map((slide, i) => <i key={slide.file} data-on={i === index ? "" : undefined} />)}
            </span>
            {reduced ? null : (
              <button type="button" aria-label={wanted ? "Pause photos" : "Play photos"} onClick={() => setWanted(!wanted)}>
                <svg viewBox="0 0 16 16" aria-hidden="true">{wanted ? <path d="M5.5 4v8M10.5 4v8" /> : <path d="M5.5 3.5v9l7-4.5z" />}</svg>
              </button>
            )}
            <button type="button" aria-label="Previous photo" onFocus={stopOnKeyboardFocus} onClick={() => go(index - 1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
            </button>
            <button type="button" aria-label="Next photo" onFocus={stopOnKeyboardFocus} onClick={() => go(index + 1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
