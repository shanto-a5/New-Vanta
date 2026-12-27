"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import gsap from "gsap";
import { Model, type RunwaySlot } from "./Model";
import { runwayLooks } from "@/data/runway";

interface RunwayProps {
  className?: string;
  activeIndex?: number;
  onModelIndex?: (index: number) => void;
}

const DESKTOP_QUERY = "(min-width: 900px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const SWIPE_THRESHOLD = 80;
const TOTAL_LOOKS = runwayLooks.length;

function getClientX(e: React.MouseEvent | React.TouchEvent): number {
  const event = e as unknown as { touches?: TouchList; clientX: number };
  if (event.touches && event.touches.length > 0) {
    return event.touches[0].clientX;
  }
  return event.clientX;
}

/** Shortest signed distance between two look indices on the circular runway. */
function wrapDelta(delta: number, total: number): number {
  let d = ((delta % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}

/** Piecewise-linear interpolation over sorted [x, y] keyframes. */
function piecewise(keys: ReadonlyArray<readonly [number, number]>, x: number): number {
  if (x <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (x <= keys[i][0]) {
      const [x0, y0] = keys[i - 1];
      const [x1, y1] = keys[i];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return keys[keys.length - 1][1];
}

function slotForOffset(offset: number): RunwaySlot {
  const distance = Math.abs(offset);
  if (distance < 0.5) return "center";
  if (distance >= 2.5) return "hidden";
  if (distance < 1.5) return offset < 0 ? "left" : "right";
  return offset < 0 ? "far-left" : "far-right";
}

/**
 * Continuous runway.
 *
 * All eleven looks live on one horizontal track, positioned by a single
 * continuous float `position` (the active look index, fractional while the
 * catwalk is moving). Every look's offset from that float — wrapped around the
 * eleven-look loop — drives its centre x, width, opacity, blur and depth, so a
 * step forward slides the whole line. One GSAP tween drives `position`; a new
 * navigation kills the running tween and starts from the current float, so
 * rapid clicks never overlap or snap.
 *
 * Desktop shows five models (centre, near-left/right, far-left/right). Mobile
 * shows three models (centre, left, right) using the same interpolation so the
 * animation speed and easing match exactly. Geometry is written straight to the
 * DOM per frame (no React re-render per frame).
 */
export function Runway({ className = "", activeIndex: controlledIndex, onModelIndex }: RunwayProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const activeIndex = controlledIndex ?? internalIndex;
  const setActiveIndex = useCallback(
    (index: number) => {
      if (onModelIndex) {
        onModelIndex(index);
      } else {
        setInternalIndex(index);
      }
    },
    [onModelIndex]
  );

  const dragRef = useRef({ active: false, startX: 0, deltaX: 0 });
  const suppressClickRef = useRef(false);

  const stageRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Map<string, HTMLElement>>(new Map());
  const positionRef = useRef(activeIndex);
  const targetRef = useRef(activeIndex);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const registerEl = useCallback((id: string, el: HTMLElement | null) => {
    if (el) {
      itemRefs.current.set(id, el);
    } else {
      itemRefs.current.delete(id);
    }
  }, []);

  /** Paint the whole track for a (possibly fractional) runway position. */
  const applyLayout = useCallback((position: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const items = itemRefs.current;
    const desktop = window.matchMedia(DESKTOP_QUERY).matches;
    const width = stage.getBoundingClientRect().width;

    // Geometry keyframes: different scales for the five-model desktop track
    // and the three-model mobile track, but the same continuous interpolation.
    let cxKeys: readonly [number, number][];
    let widthKeys: readonly [number, number][];
    let opacityKeys: readonly [number, number][];
    let blurKeys: readonly [number, number][];
    let hiddenDistance: number;

    if (desktop) {
      const centerW = Math.min(width * 0.46, 430);
      const nearW = Math.min(width * 0.27, 250);
      const farW = Math.min(width * 0.21, 190);
      const centerX = width / 2;
      const nearX = centerX - (centerW / 2 + nearW * 0.3);
      const farX = farW / 2 - farW * 0.28; // far model peeks in from the edge

      cxKeys = [
        [0, centerX],
        [1, nearX],
        [2, farX],
        [2.5, farX + 0.5 * (farX - nearX)],
      ] as const;
      widthKeys = [
        [0, centerW],
        [1, nearW],
        [2, farW],
        [2.5, farW * 0.94],
      ] as const;
      opacityKeys = [
        [0, 1],
        [0.4, 1],
        [1, 0.62],
        [2, 0.34],
        [2.25, 0.08],
        [2.5, 0],
      ] as const;
      blurKeys = [
        [0, 0],
        [1, 1.4],
        [2, 2.8],
        [2.5, 3.5],
      ] as const;
      hiddenDistance = 2.5;
    } else {
      // Three-model mobile track: keep the centre model at its existing
      // CSS size (78% of the stage, capped at 330px). Side models sit
      // behind the centre model, partially visible in the gutters.
      const centerW = Math.min(width * 0.78, 330);
      const sideW = Math.min(width * 0.36, 130);
      const centerX = width / 2;
      const sideX = sideW / 2;

      cxKeys = [
        [0, centerX],
        [1, sideX],
        [1.5, -sideW / 2],
      ] as const;
      widthKeys = [
        [0, centerW],
        [1, sideW],
        [1.5, sideW],
      ] as const;
      opacityKeys = [
        [0, 1],
        [0.5, 1],
        [1, 0.5],
        [1.5, 0],
      ] as const;
      blurKeys = [
        [0, 0],
        [1, 2],
        [1.5, 3],
      ] as const;
      hiddenDistance = 1.5;
    }

    const interactive = stage.dataset.animating !== "true";

    for (let index = 0; index < TOTAL_LOOKS; index++) {
      const el = items.get(runwayLooks[index].id);
      if (!el) continue;
      const offset = wrapDelta(index - position, TOTAL_LOOKS);
      const distance = Math.abs(offset);
      const fromCenter = piecewise(cxKeys, distance);
      const cx = offset < 0 ? fromCenter : width - fromCenter;
      const w = piecewise(widthKeys, distance);
      const opacity = piecewise(opacityKeys, distance);
      const blur = piecewise(blurKeys, distance);
      const zIndex = Math.max(1, Math.round(30 - 10 * distance));
      const hidden = distance >= hiddenDistance;

      el.style.display = "block";
      el.style.position = "absolute";
      el.style.top = "0";
      el.style.bottom = "0";
      el.style.left = "0";
      el.style.right = "auto";
      el.style.height = "100%";
      el.style.width = `${w.toFixed(2)}px`;
      el.style.maxWidth = "none";
      el.style.transform = `translate3d(${(cx - w / 2).toFixed(2)}px, 0, 0)`;
      el.style.opacity = hidden ? "0" : opacity.toFixed(3);
      el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
      el.style.zIndex = String(zIndex);
      el.style.visibility = hidden ? "hidden" : "visible";
      el.style.pointerEvents = hidden || !interactive ? "none" : "auto";
      el.dataset.offset = offset.toFixed(2);
      el.dataset.position = slotForOffset(offset);
    }
  }, []);

  // Drive the track whenever the active look changes (arrows, dots, side models, drag).
  useEffect(() => {
    const stage = stageRef.current;
    const current = positionRef.current;
    let target = activeIndex;
    // Take the shortest way around the loop (e.g. 01 → 11 is one step back, not ten forward).
    while (target - current > TOTAL_LOOKS / 2) target -= TOTAL_LOOKS;
    while (current - target > TOTAL_LOOKS / 2) target += TOTAL_LOOKS;
    targetRef.current = target;

    tweenRef.current?.kill();
    tweenRef.current = null;

    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    const distance = Math.abs(target - current);

    if (reduced || distance < 0.001) {
      if (stage) stage.dataset.animating = "false";
      positionRef.current = target;
      applyLayout(target);
      return;
    }

    if (stage) stage.dataset.animating = "true";
    applyLayout(current);

    const proxy = { p: current };
    tweenRef.current = gsap.to(proxy, {
      p: target,
      duration: Math.min(0.55, 0.36 + 0.07 * distance),
      ease: "power2.out",
      overwrite: true,
      onUpdate: () => {
        positionRef.current = proxy.p;
        applyLayout(proxy.p);
      },
      onComplete: () => {
        positionRef.current = target;
        if (stage) stage.dataset.animating = "false";
        applyLayout(target);
      },
    });
  }, [activeIndex, applyLayout]);

  // Stop any in-flight tween on unmount, and keep the track aligned on resize.
  useEffect(() => {
    const handleResize = () => {
      tweenRef.current?.kill();
      tweenRef.current = null;
      positionRef.current = targetRef.current;
      const stage = stageRef.current;
      if (stage) stage.dataset.animating = "false";
      applyLayout(targetRef.current);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      tweenRef.current?.kill();
    };
  }, [applyLayout]);

  const goToIndex = useCallback(
    (index: number) => {
      const next = ((index % TOTAL_LOOKS) + TOTAL_LOOKS) % TOTAL_LOOKS;
      setActiveIndex(next);
    },
    [setActiveIndex]
  );

  const goNext = useCallback(() => goToIndex(activeIndex + 1), [activeIndex, goToIndex]);
  const goPrev = useCallback(() => goToIndex(activeIndex - 1), [activeIndex, goToIndex]);

  const selectByOffset = useCallback(
    (offset: number) => {
      if (suppressClickRef.current) return;
      goToIndex(activeIndex + offset);
    },
    [activeIndex, goToIndex]
  );

  const handleDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    // Track the gesture in a ref so fast swipes never depend on a re-render
    // landing between touchmove events.
    dragRef.current = { active: true, startX: getClientX(e), deltaX: 0 };
    suppressClickRef.current = false;
  }, []);

  const handleDragMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!dragRef.current.active) return;
    dragRef.current.deltaX = getClientX(e) - dragRef.current.startX;
  }, []);

  const handleDragEnd = useCallback(() => {
    if (!dragRef.current.active) return;
    const deltaX = dragRef.current.deltaX;
    dragRef.current = { active: false, startX: 0, deltaX: 0 };
    if (Math.abs(deltaX) > 10) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
    if (deltaX < -SWIPE_THRESHOLD) {
      goNext();
    } else if (deltaX > SWIPE_THRESHOLD) {
      goPrev();
    }
  }, [goNext, goPrev]);

  return (
    <section
      ref={stageRef}
      className={`
        relative flex h-[clamp(320px,56vh,470px)] desk:h-auto desk:flex-1 min-h-0 w-full items-end justify-center desk:my-3 cursor-grab active:cursor-grabbing select-none touch-pan-y
        ${className}
      `.trim()}
      onMouseDown={handleDragStart}
      onMouseMove={handleDragMove}
      onMouseUp={handleDragEnd}
      onMouseLeave={handleDragEnd}
      onTouchStart={handleDragStart}
      onTouchMove={handleDragMove}
      onTouchEnd={handleDragEnd}
      aria-roledescription="carousel"
      aria-label={`Runway look ${activeIndex + 1} of ${TOTAL_LOOKS}`}
      data-testid="runway-stage"
      data-animating="false"
    >
      {runwayLooks.map((look, index) => {
        const offset = wrapDelta(index - activeIndex, TOTAL_LOOKS);
        const slot = slotForOffset(offset);
        const isActive = offset === 0;
        return (
          <Model
            key={look.id}
            look={look}
            slot={slot}
            isActive={isActive}
            priority={isActive}
            registerEl={registerEl}
            onSelect={isActive ? undefined : () => selectByOffset(offset)}
          />
        );
      })}
    </section>
  );
}
