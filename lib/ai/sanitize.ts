import DOMPurify from 'isomorphic-dompurify';

export function sanitizeSvg(svg: string): string {
  const clean = DOMPurify.sanitize(svg, {
    USE_PROFILES: { svg: true, svgFilters: true },
    FORBID_TAGS: ['script', 'foreignObject'],
    FORBID_ATTR: ['onclick', 'onload', 'onerror', 'onmouseover', 'onmouseout', 'onmousedown', 'onmouseup'],
  });

  if (!clean.includes('xmlns=')) {
    return clean.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }

  return clean;
}

export function validateSvg(svg: string): { valid: boolean; reason?: string } {
  if (!svg.includes('<svg') || !svg.includes('</svg>')) {
    return { valid: false, reason: 'Not a valid SVG structure' };
  }
  if (svg.length > 100_000) {
    return { valid: false, reason: 'SVG too large (>100KB)' };
  }
  const elementCount = (svg.match(/<[a-z]/gi) ?? []).length;
  if (elementCount > 500) {
    return { valid: false, reason: 'Too many SVG elements (>500)' };
  }
  return { valid: true };
}
