import { useCallback, useEffect, useRef, useState } from 'react';

/** Spring speed, per second. Higher lands sooner; 12 is 95% there in 0.4s. */
const STIFFNESS = 12;
/** After this long a new flick may move on, even if the glide is still landing. */
const LOCK_MS = 420;
/** A pause this long between wheel events means a new gesture. */
const GESTURE_GAP_MS = 140;
/** Wheel travel needed to leave a section, so a brush of the trackpad does nothing. */
const TRIGGER_PX = 8;
/** Sections barely taller than the screen count as fitting it. */
const MIN_ROOM_PX = 40;

const KEY_DIRECTIONS: Record<string, number> = {
  ArrowDown: 1,
  PageDown: 1,
  ArrowUp: -1,
  PageUp: -1,
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smoothstep = (n: number) => n * n * (3 - 2 * n);

type SectionScroll = {
  /** Id of the section on screen, or null away from the homepage. */
  activeId: string | null;
  /** Glides to a section. Returns false if there is no such section. */
  scrollToSection: (id: string) => boolean;
};

/**
 * Drives the homepage's full-screen sections (`.home-section`): blends the page
 * color from one to the next, and moves one section per wheel flick or key press.
 * Touch uses the browser's own scroll snapping.
 *
 * `contentKey` re-reads the sections when it changes.
 */
export function useSectionScroll(enabled: boolean, contentKey: unknown): SectionScroll {
  const [activeId, setActiveId] = useState<string | null>(null);
  const goTo = useRef<((id: string) => boolean) | null>(null);

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>('.home-section')];
    const header = document.querySelector<HTMLElement>('.site-header');
    const footer = document.querySelector<HTMLElement>('.site-footer');
    if (!enabled || sections.length === 0 || !header || !footer) {
      setActiveId(null);
      return;
    }

    const root = document.documentElement;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tints = sections.map((el) => el.querySelector<HTMLElement>('.home-section-tint'));
    const colors = sections.map((el) =>
      getComputedStyle(el).getPropertyValue('--section-bg').trim(),
    );

    /* Color ---------------------------------------------------------------- */

    let paintFrame = 0;
    let shown = -1;
    let resting = -1;

    const paint = () => {
      paintFrame = 0;
      const rects = sections.map((el) => el.getBoundingClientRect());
      let from = 0;
      rects.forEach((rect, i) => {
        if (rect.top <= 1) from = i;
      });
      const to = Math.min(from + 1, sections.length - 1);
      const span = Math.min(window.innerHeight, rects[from].height);
      // How far the next section has come in, from 0 to 1.
      const blend = from === to ? 0 : smoothstep(clamp(1 - rects[to].top / span));

      // Only opacity changes per frame, so the page itself is never repainted.
      tints.forEach((tint, i) => {
        if (tint) tint.style.opacity = i <= from ? '1' : i === to ? blend.toFixed(4) : '0';
      });
      header.style.backgroundColor = `color-mix(in srgb, ${colors[to]} ${(blend * 100).toFixed(2)}%, ${colors[from]})`;

      resting = rects.findIndex((rect) => Math.abs(rect.top) < 2);
      const active = blend > 0.5 ? to : from;
      if (active !== shown) {
        shown = active;
        // Seen only when the browser overscrolls past the page.
        document.body.style.backgroundColor = colors[active];
        setActiveId(sections[active].id);
      }
    };

    const queuePaint = () => {
      paintFrame ||= requestAnimationFrame(paint);
    };

    /* Glide ---------------------------------------------------------------- */

    let glideFrame = 0;
    let glideStart = 0;
    let glideDirection = 0;
    let glideTarget = 0;
    let velocity = 0;

    const stopGlide = () => {
      cancelAnimationFrame(glideFrame);
      glideFrame = 0;
      velocity = 0;
      root.style.scrollSnapType = '';
    };

    const glideTo = (target: number) => {
      cancelAnimationFrame(glideFrame);
      if (calm.matches) {
        stopGlide();
        window.scrollTo({ top: target, behavior: 'instant' });
        return;
      }
      // Browser snapping would fight the glide.
      root.style.scrollSnapType = 'none';
      const offset = window.scrollY - target;
      // Keeping the current velocity makes a change of direction one smooth motion.
      const pull = velocity + STIFFNESS * offset;
      glideStart = performance.now();
      glideDirection = Math.sign(-offset);
      glideTarget = target;

      // Critically damped spring: eases in, lands softly, never overshoots from rest.
      const step = (now: number) => {
        const s = Math.max(0, now - glideStart) / 1000;
        const decay = Math.exp(-STIFFNESS * s);
        const left = (offset + pull * s) * decay;
        velocity = (pull - STIFFNESS * (offset + pull * s)) * decay;
        if (Math.abs(left) < 0.5 && Math.abs(velocity) < 20) {
          window.scrollTo({ top: target, behavior: 'instant' });
          stopGlide();
          return;
        }
        window.scrollTo({ top: target + left, behavior: 'instant' });
        glideFrame = requestAnimationFrame(step);
      };
      glideFrame = requestAnimationFrame(step);
    };

    /** Where each section begins, and the furthest you can scroll inside it. */
    const getStops = () => {
      const maxScroll = root.scrollHeight - window.innerHeight;
      return sections.map((el, i) => {
        const start = Math.min(el.getBoundingClientRect().top + window.scrollY, maxScroll);
        const isLast = i === sections.length - 1;
        const end = isLast ? maxScroll : start + el.offsetHeight - window.innerHeight;
        return { start, end: Math.max(start, end) };
      });
    };

    /** The next resting place, and how much of a tall section is left before it. */
    const lookAhead = (direction: number) => {
      // Mid-glide, continue from where the glide is headed.
      const isContinuing = glideFrame !== 0 && direction === glideDirection;
      const y = isContinuing ? glideTarget : window.scrollY;
      const stops = getStops();
      let current = 0;
      stops.forEach((stop, i) => {
        if (stop.start <= y + 1) current = i;
      });
      const { start, end } = stops[current];
      const isInside = y <= end + 1;
      const isSettled = glideFrame === 0 || isContinuing;
      const room = isInside && isSettled ? (direction > 0 ? end - y : y - start) : 0;
      if (room > MIN_ROOM_PX) return { room, target: direction > 0 ? end : start };
      if (direction > 0) return { room: 0, target: stops[current + 1]?.start };
      return { room: 0, target: isInside ? stops[current - 1]?.end : end };
    };

    /* Wheel and trackpad ---------------------------------------------------- */

    // Trackpads keep sending events after a flick. Those only ever slow down, so
    // a clear rise in speed means the next flick.
    let coasting = false;
    let lastTime = 0;
    let lastSize = 0;
    let speed = 0;
    let slowest = 0;
    let travel = 0;

    const handleWheel = (event: WheelEvent) => {
      if (calm.matches || event.ctrlKey) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.deltaY === 0) return;

      const unit = [1, 40, window.innerHeight][event.deltaMode];
      const delta = event.deltaY * unit;
      const size = Math.abs(delta);
      const direction = Math.sign(delta);
      const now = performance.now();
      const gap = now - lastTime;
      const locked = glideFrame !== 0 && now - glideStart < LOCK_MS;

      const paused = gap > GESTURE_GAP_MS;
      // Measured per millisecond: a busy browser merges events into bigger ones.
      const latest = size / Math.min(Math.max(gap, 8), 50);
      speed = paused ? latest : speed * 0.6 + latest * 0.4;
      slowest = locked || paused ? speed : Math.min(slowest, speed);
      const spedUp = speed > slowest * 1.8 + 0.8;
      const wheelNotch = gap > 40 && size >= 100 && size === lastSize;
      lastTime = now;
      lastSize = size;

      const reversed = glideFrame !== 0 && direction !== glideDirection && size > TRIGGER_PX;
      if (reversed || (!locked && (paused || spedUp || wheelNotch))) {
        coasting = false;
        travel = 0;
      }
      if (coasting) {
        event.preventDefault();
        return;
      }

      const { room, target } = lookAhead(direction);
      if (target === undefined) return;
      // Sections taller than the screen scroll normally until their edge.
      if (room > size && glideFrame === 0) return;

      event.preventDefault();
      travel += delta;
      if (room === 0 && Math.abs(travel) < TRIGGER_PX) return;
      coasting = true;
      slowest = speed;
      glideTo(target);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const direction = KEY_DIRECTIONS[event.key];
      if (!direction || calm.matches) return;
      const { room, target } = lookAhead(direction);
      if (target === undefined || (room > 80 && glideFrame === 0)) return;
      event.preventDefault();
      if (event.repeat && glideFrame !== 0) return;
      glideTo(target);
    };

    /* Setup ---------------------------------------------------------------- */

    const handleResize = () => {
      root.style.setProperty('--footer-height', `${footer.offsetHeight}px`);
      // Stay on the same section when the window changes size.
      if (resting >= 0 && glideFrame === 0) {
        window.scrollTo({ top: getStops()[resting].start, behavior: 'instant' });
      }
      queuePaint();
    };

    goTo.current = (id) => {
      const index = sections.findIndex((el) => el.id === id);
      if (index < 0) return false;
      glideTo(getStops()[index].start);
      return true;
    };

    root.classList.add('snap-sections');
    handleResize();
    paint();
    // The footer re-wraps when fonts load.
    const footerObserver = new ResizeObserver(handleResize);
    footerObserver.observe(footer);

    window.addEventListener('scroll', queuePaint, { passive: true });
    window.addEventListener('resize', handleResize);
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', stopGlide);

    return () => {
      goTo.current = null;
      footerObserver.disconnect();
      window.removeEventListener('scroll', queuePaint);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', stopGlide);
      cancelAnimationFrame(paintFrame);
      stopGlide();
      root.classList.remove('snap-sections');
      root.style.removeProperty('--footer-height');
      document.body.style.backgroundColor = '';
      header.style.backgroundColor = '';
    };
  }, [enabled, contentKey]);

  const scrollToSection = useCallback((id: string) => goTo.current?.(id) ?? false, []);

  return { activeId, scrollToSection };
}
