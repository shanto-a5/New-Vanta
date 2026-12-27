"use client";

import { useState, useCallback, useRef } from "react";
import { Model } from "./Model";
import { runwayLooks } from "@/data/runway";

interface RunwayProps {
  className?: string;
  activeIndex?: number;
  onModelIndex?: (index: number) => void;
}

function getClientX(e: React.MouseEvent | React.TouchEvent): number {
  const event = e as unknown as { touches?: TouchList; clientX: number };
  if (event.touches && event.touches.length > 0) {
    return event.touches[0].clientX;
  }
  return event.clientX;
}

/**
 * Three-model runway stage: previous look (left), active look (centre, dominant)
 * and next look (right), all on one horizontal stage using the canonical
 * runway records with wrap-around. Drag horizontally or select a side model.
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
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const suppressClickRef = useRef(false);

  const totalLooks = runwayLooks.length;

  const goToIndex = useCallback(
    (index: number) => {
      const next = ((index % totalLooks) + totalLooks) % totalLooks;
      setActiveIndex(next);
    },
    [totalLooks, setActiveIndex]
  );

  const goNext = useCallback(() => goToIndex(activeIndex + 1), [activeIndex, goToIndex]);
  const goPrev = useCallback(() => goToIndex(activeIndex - 1), [activeIndex, goToIndex]);

  const selectPrev = useCallback(() => {
    if (suppressClickRef.current) return;
    goPrev();
  }, [goPrev]);

  const selectNext = useCallback(() => {
    if (suppressClickRef.current) return;
    goNext();
  }, [goNext]);

  const handleDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    setStartX(getClientX(e));
    setCurrentX(0);
    suppressClickRef.current = false;
  }, []);

  const handleDragMove = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!isDragging) return;
      setCurrentX(getClientX(e) - startX);
    },
    [isDragging, startX]
  );

  const handleDragEnd = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    const threshold = 80;
    if (Math.abs(currentX) > 10) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
    if (currentX < -threshold) {
      goNext();
    } else if (currentX > threshold) {
      goPrev();
    }
    setCurrentX(0);
  }, [isDragging, currentX, goNext, goPrev]);

  const activeLook = runwayLooks[activeIndex];
  const prevLook = runwayLooks[(activeIndex - 1 + totalLooks) % totalLooks];
  const nextLook = runwayLooks[(activeIndex + 1) % totalLooks];

  return (
    <section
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
      aria-label={`Runway look ${activeIndex + 1} of ${totalLooks}`}
      data-testid="runway-stage"
    >
      <Model look={prevLook} position="left" isActive={false} onSelect={selectPrev} />
      <Model key={activeLook.id} look={activeLook} position="center" isActive priority />
      <Model look={nextLook} position="right" isActive={false} onSelect={selectNext} />
    </section>
  );
}
