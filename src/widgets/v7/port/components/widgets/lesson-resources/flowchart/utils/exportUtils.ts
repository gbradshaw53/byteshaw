import { FlowchartData } from '../../../../../types';
import { getShapePort } from '../canvasGeometry';

export interface Point {
  x: number;
  y: number;
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getMidpoint(points: Point[]): Point {
  if (points.length < 2) return { x: 0, y: 0 };
  if (points.length % 2 === 0) {
    const i = points.length / 2 - 1;
    const j = i + 1;
    return { x: (points[i].x + points[j].x) / 2, y: (points[i].y + points[j].y) / 2 };
  } else {
    const i = Math.floor(points.length / 2);
    return points[i];
  }
}

export function getExportConnectorPath(
  conn: FlowchartData['connectors'][0],
  shapes: FlowchartData['shapes']
): string {
  let points = [...conn.points];
  const fromShape = shapes.find((s) => s.id === conn.fromNodeId);
  const toShape = shapes.find((s) => s.id === conn.toNodeId);

  if (fromShape) {
    points[0] = getShapePort(fromShape, conn.fromPort || 'bottom');
  }
  if (toShape) {
    points[points.length - 1] = getShapePort(toShape, conn.toPort || 'top');
  }

  if (points.length < 2) return '';

  const type = conn.type || 'curve';

  if (type === 'straight') {
    return `M ${points[0].x} ${points[0].y} L ${points[points.length - 1].x} ${
      points[points.length - 1].y
    }`;
  }

  if (type === 'angular') {
    return `M ${points[0].x} ${points[0].y} ` + points.slice(1).map((p) => `L ${p.x} ${p.y}`).join(' ');
  }

  // Curve rendering
  if (points.length === 2) {
    const p0 = points[0];
    const p1 = points[1];
    const cp1x = p0.x + (p1.x - p0.x) / 2;
    const cp1y = p0.y;
    const cp2x = p0.x + (p1.x - p0.x) / 2;
    const cp2y = p1.y;
    return `M ${p0.x} ${p0.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const prev = points[i - 1] || p0;
    const next = points[i + 2] || p1;

    const cp1x = p0.x + (p1.x - prev.x) / 6;
    const cp1y = p0.y + (p1.y - prev.y) / 6;
    const cp2x = p1.x - (next.x - p0.x) / 6;
    const cp2y = p1.y - (next.y - p0.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

// Exported images used to always come out with the same dark editing-canvas
// background (and colour-coded shape fills) regardless of what they were
// for — fine for a quick in-app screenshot, but pasted into an A-level
// report or printed, a near-black background wastes ink and looks like a
// mistake. `background: 'light'` swaps in a white page + dark
// text/outlines instead; `monochrome: true` additionally drops every
// shape's own colour coding down to a plain outline-only look (white/dark
// fill, single outline colour) — closer to how exam board mark schemes
// themselves draw a system flowchart.
export interface FlowchartExportStyle {
  background: 'dark' | 'light';
  monochrome: boolean;
}

export const DEFAULT_FLOWCHART_EXPORT_STYLE: FlowchartExportStyle = { background: 'dark', monochrome: false };

export function generateFlowchartSvgString(data: FlowchartData, style: FlowchartExportStyle = DEFAULT_FLOWCHART_EXPORT_STYLE): {
  svgString: string;
  width: number;
  height: number;
  minX: number;
  minY: number;
  pageBackground: string;
} {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  if (data.shapes.length === 0) {
    minX = 0;
    minY = 0;
    maxX = 400;
    maxY = 250;
  } else {
    data.shapes.forEach((s) => {
      const extraWidth = s.type === 'parallelogram' ? 20 : 0;
      minX = Math.min(minX, s.x);
      minY = Math.min(minY, s.y);
      maxX = Math.max(maxX, s.x + s.width + extraWidth);
      maxY = Math.max(maxY, s.y + s.height);
    });

    data.connectors.forEach((c) => {
      c.points.forEach((p) => {
        minX = Math.min(minX, p.x);
        minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x);
        maxY = Math.max(maxY, p.y);
      });
    });

    const padding = 24;
    minX -= padding;
    minY -= padding;
    maxX += padding;
    maxY += padding;
  }

  const width = Math.max(150, Math.ceil(maxX - minX));
  const height = Math.max(100, Math.ceil(maxY - minY));

  const pageBackground = style.background === 'light' ? '#ffffff' : '#020617';
  // Every shape outline, and any text sitting directly on the page (as
  // opposed to inside a coloured shape, which keeps its own white text —
  // see shapeTextFill below), follows the PAGE background so it's never
  // invisible-on-invisible (a white outline on a white page, dark text on
  // a dark page, etc).
  const outlineColor = style.background === 'light' ? '#0f172a' : '#ffffff';
  // Monochrome strips every shape down to a plain, uncoloured box (white on
  // a light page, a neutral dark grey on a dark page) — the "print-ready,
  // no colour-coding" look a mark scheme's own diagrams use.
  const shapeFillColor = style.background === 'light' ? '#ffffff' : '#1e293b';

  let svgElements = '';

  let customMarkers = '';

  // Render connectors first (so they stay behind shapes)
  data.connectors.forEach((conn) => {
    const pathD = getExportConnectorPath(conn, data.shapes);
    const strokeColor = style.monochrome ? outlineColor : (conn.color || '#94a3b8');
    const arrowMode = conn.arrowMode || 'end';

    let markerAttrs = '';
    if (arrowMode === 'end' || arrowMode === 'both') {
      markerAttrs += ` marker-end="url(#arrow-end-${conn.id})"`;
      customMarkers += `<marker id="arrow-end-${conn.id}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 2 L 10 5 L 0 8 z" fill="${strokeColor}" /></marker>\n`;
    }
    if (arrowMode === 'start' || arrowMode === 'both') {
      markerAttrs += ` marker-start="url(#arrow-start-${conn.id})"`;
      customMarkers += `<marker id="arrow-start-${conn.id}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 2 L 10 5 L 0 8 z" fill="${strokeColor}" /></marker>\n`;
    }

    svgElements += `<path d="${pathD}" fill="none" stroke="${strokeColor}" stroke-width="2"${markerAttrs} />\n`;

    if (conn.label) {
      let points = [...conn.points];
      const fromShape = data.shapes.find((s) => s.id === conn.fromNodeId);
      const toShape = data.shapes.find((s) => s.id === conn.toNodeId);
      if (fromShape) points[0] = getShapePort(fromShape, conn.fromPort || 'bottom');
      if (toShape) points[points.length - 1] = getShapePort(toShape, conn.toPort || 'top');
      const mid = getMidpoint(points);

      const labelFill = style.monochrome ? outlineColor : (style.background === 'light' ? '#0f172a' : '#38bdf8');
      svgElements += `<text x="${mid.x}" y="${mid.y}" text-anchor="middle" dominant-baseline="central" fill="${labelFill}" font-size="11" font-weight="700" font-family="system-ui, -apple-system, sans-serif" stroke="${pageBackground}" stroke-width="4" paint-order="stroke">${escapeXml(
        conn.label
      )}</text>\n`;
    }
  });

  // Render shapes
  data.shapes.forEach((shape) => {
    const color = style.monochrome ? shapeFillColor : (shape.color || '#2563eb');
    const borderStroke = outlineColor;
    let shapeSvg = '';

    if (shape.type === 'start' || shape.type === 'stop') {
      shapeSvg = `<rect x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${
        shape.height
      }" rx="${shape.height / 2}" ry="${
        shape.height / 2
      }" fill="${color}" stroke="${borderStroke}" stroke-width="2" filter="url(#drop-shadow-exp)" />`;
    } else if (shape.type === 'rectangle') {
      shapeSvg = `<rect x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" rx="6" ry="6" fill="${color}" stroke="${borderStroke}" stroke-width="2" filter="url(#drop-shadow-exp)" />`;
    } else if (shape.type === 'diamond') {
      const pointsStr = `${shape.x + shape.width / 2},${shape.y} ${
        shape.x + shape.width
      },${shape.y + shape.height / 2} ${shape.x + shape.width / 2},${
        shape.y + shape.height
      } ${shape.x},${shape.y + shape.height / 2}`;
      shapeSvg = `<polygon points="${pointsStr}" fill="${color}" stroke="${borderStroke}" stroke-width="2" filter="url(#drop-shadow-exp)" />`;
    } else if (shape.type === 'parallelogram') {
      const pointsStr = `${shape.x + 20},${shape.y} ${shape.x + shape.width + 20},${
        shape.y
      } ${shape.x + shape.width},${shape.y + shape.height} ${shape.x},${
        shape.y + shape.height
      }`;
      shapeSvg = `<polygon points="${pointsStr}" fill="${color}" stroke="${borderStroke}" stroke-width="2" filter="url(#drop-shadow-exp)" />`;
    } else if (shape.type === 'document') {
      const { x, y, width: w, height: h } = shape;
      shapeSvg = `<path d="M ${x},${y} L ${x + w},${y} L ${x + w},${y + h - 8} Q ${x + w / 2},${y + h + 12} ${x},${y + h - 8} Z" fill="${color}" stroke="${borderStroke}" stroke-width="2" filter="url(#drop-shadow-exp)" />`;
    } else if (shape.type === 'manual_input') {
      const { x, y, width: w, height: h } = shape;
      shapeSvg = `<polygon points="${x},${y + 12} ${x + w},${y} ${x + w},${y + h} ${x},${y + h}" fill="${color}" stroke="${borderStroke}" stroke-width="2" filter="url(#drop-shadow-exp)" />`;
    } else if (shape.type === 'storage') {
      const { x, y, width: w, height: h } = shape;
      const rx = w / 2;
      const ry = 8;
      shapeSvg = `<path d="M ${x},${y + ry} A ${rx},${ry} 0 0 1 ${x + w},${y + ry} L ${x + w},${y + h - ry} A ${rx},${ry} 0 0 1 ${x},${y + h - ry} Z" fill="${color}" stroke="${borderStroke}" stroke-width="2" filter="url(#drop-shadow-exp)" /><ellipse cx="${x + rx}" cy="${y + ry}" rx="${rx}" ry="${ry}" fill="none" stroke="${borderStroke}" stroke-width="2" />`;
    } else if (shape.type === 'display') {
      const { x, y, width: w, height: h } = shape;
      shapeSvg = `<path d="M ${x},${y} L ${x + w * 0.7},${y} Q ${x + w},${y} ${x + w},${y + h / 2} Q ${x + w},${y + h} ${x + w * 0.7},${y + h} L ${x},${y + h} Z" fill="${color}" stroke="${borderStroke}" stroke-width="2" filter="url(#drop-shadow-exp)" />`;
    } else if (shape.type === 'comm_link') {
      const { x, y, width: w, height: h } = shape;
      const midY = y + h / 2;
      shapeSvg = `<path d="M ${x},${y} L ${x + w / 2},${midY} L ${x},${y + h} Z M ${x + w},${y} L ${x + w / 2},${midY} L ${x + w},${y + h} Z" fill="${color}" stroke="${borderStroke}" stroke-width="2" filter="url(#drop-shadow-exp)" />`;
    }

    svgElements += `${shapeSvg}\n`;

    // Render text — inside a coloured shape, white text stays readable
    // against that shape's own saturated fill regardless of the page
    // background; in monochrome mode the shape fill itself is near-white/
    // near-black instead, so the text needs to match the outline colour to
    // stay visible against it.
    const shapeTextFill = style.monochrome ? outlineColor : '#ffffff';
    if (shape.text) {
      const textX = shape.x + shape.width / 2 + (shape.type === 'parallelogram' ? 10 : 0);
      const textY = shape.y + shape.height / 2;
      const lines = shape.text.split('\n');

      if (lines.length === 1) {
        svgElements += `<text x="${textX}" y="${textY}" text-anchor="middle" dominant-baseline="central" fill="${shapeTextFill}" font-size="12" font-weight="600" font-family="system-ui, -apple-system, sans-serif">${escapeXml(
          shape.text
        )}</text>\n`;
      } else {
        const startDy = -((lines.length - 1) * 7);
        let tspans = '';
        lines.forEach((line, idx) => {
          const dy = idx === 0 ? startDy : 14;
          tspans += `<tspan x="${textX}" dy="${dy}">${escapeXml(line)}</tspan>`;
        });
        svgElements += `<text x="${textX}" y="${textY}" text-anchor="middle" dominant-baseline="central" fill="${shapeTextFill}" font-size="12" font-weight="600" font-family="system-ui, -apple-system, sans-serif">${tspans}</text>\n`;
      }
    }
  });

  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${minX} ${minY} ${width} ${height}">
<defs>
  <filter id="drop-shadow-exp" x="-10%" y="-10%" width="120%" height="120%">
    <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000000" floodOpacity="0.4" />
  </filter>
  ${customMarkers}
</defs>
<rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="${pageBackground}" />
${svgElements}
</svg>`;

  return { svgString, width, height, minX, minY, pageBackground };
}

export function exportFlowchart(
  data: FlowchartData,
  format: 'png' | 'jpg' | 'svg',
  filename = 'flowchart',
  style: FlowchartExportStyle = DEFAULT_FLOWCHART_EXPORT_STYLE
) {
  const { svgString, width, height, pageBackground } = generateFlowchartSvgString(data, style);

  if (format === 'svg') {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${filename}.svg`;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  // Render SVG string onto HTML5 Canvas for PNG/JPG export
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();

  img.onload = () => {
    const scale = 1; // 1x scale for compact 1:1 pixel output
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.scale(scale, scale);
      if (format === 'jpg') {
        ctx.fillStyle = pageBackground;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0, width, height);
      const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
      const dataUrl = canvas.toDataURL(mimeType, 0.95);

      const link = document.createElement('a');
      link.download = `${filename}.${format}`;
      link.href = dataUrl;
      link.click();
    }
    URL.revokeObjectURL(url);
  };

  img.onerror = (err) => {
    console.error('Flowchart image rasterization failed:', err);
    URL.revokeObjectURL(url);
  };

  img.src = url;
}

export function copyFlowchartImageToClipboard(data: FlowchartData, style: FlowchartExportStyle = DEFAULT_FLOWCHART_EXPORT_STYLE): Promise<boolean> {
  return new Promise((resolve) => {
    const { svgString, width, height, pageBackground } = generateFlowchartSvgString(data, style);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      const scale = 1; // 1x scale for compact 1:1 pixel output
      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        ctx.scale(scale, scale);
        ctx.fillStyle = pageBackground;
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob((blob) => {
          URL.revokeObjectURL(url);
          if (blob && navigator.clipboard && typeof ClipboardItem !== 'undefined') {
            const item = new ClipboardItem({ 'image/png': blob });
            navigator.clipboard.write([item])
              .then(() => resolve(true))
              .catch((err) => {
                console.error('Clipboard write failed:', err);
                resolve(false);
              });
          } else {
            resolve(false);
          }
        }, 'image/png');
      } else {
        URL.revokeObjectURL(url);
        resolve(false);
      }
    };

    img.onerror = (err) => {
      console.error('Clipboard image load failed:', err);
      URL.revokeObjectURL(url);
      resolve(false);
    };

    img.src = url;
  });
}

export function saveFlowchartJson(data: FlowchartData, filename = 'flowchart') {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `${filename}.json`;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyFlowchartJsonToClipboard(data: FlowchartData): Promise<boolean> {
  try {
    const jsonStr = JSON.stringify(data, null, 2);
    await navigator.clipboard.writeText(jsonStr);
    return true;
  } catch (err) {
    console.error('Copy JSON failed:', err);
    return false;
  }
}

