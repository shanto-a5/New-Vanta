"use client";

import { useState, useCallback } from "react";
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

  const handleDragStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    setStartX(getClientX(e));
    setCurrentX(0);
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
    if (currentX < -threshold) {
      goNext();
    } else if (currentX > threshold) {
      goPrev();
    }
    setCurrentX(0);
  }, [isDragging, currentX, goNext, goPrev]);

  const look = runwayLooks[activeIndex];

  return (
    <section
      className={`
        relative flex-1 flex items-center justify-center cursor-grab active:cursor-grabbing select-none min-h-[520px] lg:min-h-[640px] touch-pan-y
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
    >
      <Model key={look.id} look={look} position="center" isActive priority />
    </section>
  );
}
