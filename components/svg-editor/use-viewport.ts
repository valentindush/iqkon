'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

interface Transform {
  scale: number;
  translateX: number;
  translateY: number;
}

const SVG_SIZE = 256;
const MIN_SCALE = 0.1;
const MAX_SCALE = 10;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export interface UseViewportReturn {
  transform: Transform;
  containerRef: React.RefObject<HTMLDivElement | null>;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  handleWheel: React.WheelEventHandler<HTMLDivElement>;
  handlePointerDown: React.PointerEventHandler<HTMLDivElement>;
  handlePointerMove: React.PointerEventHandler<HTMLDivElement>;
  handlePointerUp: React.PointerEventHandler<HTMLDivElement>;
}

export function useViewport(): UseViewportReturn {
  const [transform, setTransform] = useState<Transform>({ scale: 1, translateX: 0, translateY: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const isPanning = useRef(false);
  const initialized = useRef(false);

  // Center the SVG once we know the container size
  useEffect(() => {
    if (initialized.current || !containerRef.current) return;
    const { width, height } = containerRef.current.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    initialized.current = true;
    setTransform({
      scale: 1,
      translateX: (width - SVG_SIZE) / 2,
      translateY: (height - SVG_SIZE) / 2,
    });
  });

  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const cursorX = e.clientX - rect.left;
    const cursorY = e.clientY - rect.top;

    setTransform((prev) => {
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      const newScale = clamp(prev.scale * factor, MIN_SCALE, MAX_SCALE);
      const ratio = newScale / prev.scale;
      return {
        scale: newScale,
        translateX: cursorX - (cursorX - prev.translateX) * ratio,
        translateY: cursorY - (cursorY - prev.translateY) * ratio,
      };
    });
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    isPanning.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning.current) return;
    setTransform((prev) => ({
      ...prev,
      translateX: prev.translateX + e.movementX,
      translateY: prev.translateY + e.movementY,
    }));
  }, []);

  const handlePointerUp = useCallback(() => {
    isPanning.current = false;
  }, []);

  const zoomIn = useCallback(() => {
    setTransform((prev) => {
      const cx = containerRef.current ? containerRef.current.getBoundingClientRect().width / 2 : 0;
      const cy = containerRef.current ? containerRef.current.getBoundingClientRect().height / 2 : 0;
      const newScale = clamp(prev.scale * 1.25, MIN_SCALE, MAX_SCALE);
      const ratio = newScale / prev.scale;
      return {
        scale: newScale,
        translateX: cx - (cx - prev.translateX) * ratio,
        translateY: cy - (cy - prev.translateY) * ratio,
      };
    });
  }, []);

  const zoomOut = useCallback(() => {
    setTransform((prev) => {
      const cx = containerRef.current ? containerRef.current.getBoundingClientRect().width / 2 : 0;
      const cy = containerRef.current ? containerRef.current.getBoundingClientRect().height / 2 : 0;
      const newScale = clamp(prev.scale / 1.25, MIN_SCALE, MAX_SCALE);
      const ratio = newScale / prev.scale;
      return {
        scale: newScale,
        translateX: cx - (cx - prev.translateX) * ratio,
        translateY: cy - (cy - prev.translateY) * ratio,
      };
    });
  }, []);

  const resetZoom = useCallback(() => {
    if (!containerRef.current) return;
    const { width, height } = containerRef.current.getBoundingClientRect();
    setTransform({
      scale: 1,
      translateX: (width - SVG_SIZE) / 2,
      translateY: (height - SVG_SIZE) / 2,
    });
  }, []);

  return {
    transform,
    containerRef,
    zoomIn,
    zoomOut,
    resetZoom,
    handleWheel,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}
