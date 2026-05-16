'use client';

import type { UseViewportReturn } from './use-viewport';

export type Background = 'transparent' | 'white' | 'dark';

interface SvgCanvasProps {
  svgString: string;
  background: Background;
  viewport: UseViewportReturn;
}

const CHECKERBOARD: React.CSSProperties = {
  backgroundImage: [
    'linear-gradient(45deg, #3a3a3a 25%, transparent 25%)',
    'linear-gradient(-45deg, #3a3a3a 25%, transparent 25%)',
    'linear-gradient(45deg, transparent 75%, #3a3a3a 75%)',
    'linear-gradient(-45deg, transparent 75%, #3a3a3a 75%)',
  ].join(', '),
  backgroundSize: '16px 16px',
  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0',
  backgroundColor: '#2a2a2a',
};

export function SvgCanvas({ svgString, background, viewport }: SvgCanvasProps) {
  const { transform, containerRef, handleWheel, handlePointerDown, handlePointerMove, handlePointerUp } = viewport;

  const bgStyle: React.CSSProperties =
    background === 'transparent' ? CHECKERBOARD :
    background === 'white' ? { backgroundColor: '#ffffff' } :
    { backgroundColor: '#09090b' };

  return (
    <div
      ref={containerRef}
      className="relative flex-1 overflow-hidden cursor-grab active:cursor-grabbing select-none"
      style={bgStyle}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 256,
          height: 256,
          transform: `translate(${transform.translateX}px, ${transform.translateY}px) scale(${transform.scale})`,
          transformOrigin: '0 0',
        }}
        dangerouslySetInnerHTML={{ __html: svgString }}
      />
    </div>
  );
}
