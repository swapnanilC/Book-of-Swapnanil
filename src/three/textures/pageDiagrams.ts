import { DiagramId } from '../../data/bookData';

const INK = '#2b1b12';
const INK_SOFT = '#5d4230';
const GOLD = '#9e7634';
const GOLD_FILL = 'rgba(176, 134, 62, 0.14)';
const CRIMSON = '#7a2c24';
const PAPER_ACCENT = 'rgba(75, 51, 34, 0.08)';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  sub?: string,
  accent = false
) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = accent ? GOLD_FILL : PAPER_ACCENT;
  ctx.fill();
  ctx.strokeStyle = accent ? GOLD : INK_SOFT;
  ctx.lineWidth = accent ? 2.2 : 1.6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.font = '600 18px "Cinzel", Georgia, serif';
  ctx.fillText(title, x + w / 2, sub ? y + h * 0.38 : y + h / 2);

  if (sub) {
    ctx.fillStyle = INK_SOFT;
    ctx.font = '500 14px "EB Garamond", Georgia, serif';
    ctx.fillText(sub, x + w / 2, y + h * 0.7);
  }
  ctx.restore();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  label?: string
) {
  ctx.save();
  ctx.strokeStyle = INK_SOFT;
  ctx.fillStyle = INK_SOFT;
  ctx.lineWidth = 1.8;

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = 8;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(ang - Math.PI / 6), y2 - head * Math.sin(ang - Math.PI / 6));
  ctx.lineTo(x2 - head * Math.cos(ang + Math.PI / 6), y2 - head * Math.sin(ang + Math.PI / 6));
  ctx.closePath();
  ctx.fill();

  if (label) {
    ctx.font = 'italic 500 14px "EB Garamond", Georgia, serif';
    ctx.fillStyle = CRIMSON;
    ctx.textAlign = 'center';
    ctx.fillText(label, (x1 + x2) / 2, (y1 + y2) / 2 - 7);
  }
  ctx.restore();
}

/**
 * Renders sepia-and-gold antique technical diagrams and literary ornaments onto a page canvas.
 */
export function drawPageDiagram(
  ctx: CanvasRenderingContext2D,
  diagram: DiagramId,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();

  // Subtle engraving plate frame
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(130, 98, 52, 0.05)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(130, 98, 52, 0.38)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (diagram === 'ex-libris') {
    const cx = x + w / 2;
    const cy = y + h / 2 - 10;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 88, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0, Math.PI * 2);
    ctx.stroke();

    // 8-point star
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? 68 : 40;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }

    ctx.fillStyle = '#f3e7cf';
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = CRIMSON;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 28px "Cinzel", Georgia, serif';
    ctx.fillText('SC', cx, cy + 1);

    ctx.fillStyle = INK_SOFT;
    ctx.font = 'italic 500 17px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Ex Libris · Anno MMXXVI', cx, y + h - 22);
  } else if (diagram === 'academic-timeline') {
    const lineX = x + 62;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(lineX, y + 32);
    ctx.lineTo(lineX, y + h - 32);
    ctx.stroke();

    const nodes = [
      { yr: '2021', title: 'Secondary (WBBSE)', detail: '93.28% Aggregate' },
      { yr: '2023', title: 'Higher Secondary (WBCHSE)', detail: '86% · Science Stream' },
      { yr: '2023–27', title: 'B.Tech CSE · RCCIIT', detail: 'CGPA 9.203 (Through 6th Sem)' },
    ];
    nodes.forEach((n, idx) => {
      const ny = y + 48 + idx * 82;
      ctx.fillStyle = idx === 2 ? CRIMSON : GOLD;
      ctx.beginPath();
      ctx.arc(lineX, ny, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = GOLD;
      ctx.font = '700 18px "Cinzel", Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(n.yr, lineX + 24, ny - 6);

      ctx.fillStyle = INK;
      ctx.font = '600 21px "EB Garamond", Georgia, serif';
      ctx.fillText(n.title, lineX + 125, ny - 6);

      ctx.fillStyle = INK_SOFT;
      ctx.font = 'italic 500 18px "EB Garamond", Georgia, serif';
      ctx.fillText(n.detail, lineX + 125, ny + 18);
    });
  } else if (diagram === 'hotel-pricing') {
    ctx.fillStyle = INK_SOFT;
    ctx.font = 'italic 600 16px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FIG I. COMPOSABLE DECORATOR PRICING CHAIN', x + w / 2, y + 22);

    const steps = ['Base', 'Surge', 'Occupancy', 'Urgency', 'Holiday'];
    const bw = 112;
    const gap = 24;
    const startX = x + (w - (steps.length * bw + (steps.length - 1) * gap)) / 2;
    const by = y + 48;
    steps.forEach((s, i) => {
      const bx = startX + i * (bw + gap);
      drawBox(ctx, bx, by, bw, 56, s, i === 0 ? 'Room Base' : 'Decorator', i === steps.length - 1);
      if (i < steps.length - 1) {
        drawArrow(ctx, bx + bw, by + 28, bx + bw + gap, by + 28);
      }
    });
    ctx.fillStyle = INK_SOFT;
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText('BigDecimal Hourly Refresh · PESSIMISTIC_WRITE Lock', x + w / 2, y + 132);
  } else if (diagram === 'hotel-architecture') {
    ctx.fillStyle = INK_SOFT;
    ctx.font = 'italic 600 16px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FIG II. TRANSACTIONAL CHECKOUT & CLOUD DELIVERY', x + w / 2, y + 22);

    const cy = y + 44;
    drawBox(ctx, x + 28, cy, 175, 64, 'Spring API', '39 REST · JWT', true);
    drawArrow(ctx, x + 203, cy + 32, x + 258, cy + 32, 'Lock');
    drawBox(ctx, x + 258, cy, 185, 64, 'PostgreSQL 16', 'Flyway · JPA');
    drawArrow(ctx, x + 443, cy + 32, x + 498, cy + 32, 'Pay');
    drawBox(ctx, x + 498, cy, 188, 64, 'Stripe API', 'Signed Webhooks', true);

    drawBox(ctx, x + 130, cy + 92, 460, 52, 'Docker & Nginx · AWS EC2 + CI/CD', 'Containerized Runtime & Designed Cloud Pipeline');
  } else if (diagram === 'microservices-topology') {
    ctx.fillStyle = INK_SOFT;
    ctx.font = 'italic 600 16px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FIG III. SIX-SERVICE TOPOLOGY & POLYGLOT STORES', x + w / 2, y + 22);

    drawBox(ctx, x + w / 2 - 135, y + 40, 270, 50, 'Spring Cloud Gateway', 'Port :8080 · JWT Auth', true);
    const svcY = y + 118;
    const svcs = [
      { name: 'User', sub: 'Postgres :5433' },
      { name: 'Posts', sub: 'Postgres + Feign' },
      { name: 'Connection', sub: 'Neo4j Graph' },
      { name: 'Uploader', sub: 'Media :9060' },
    ];
    const bw = 158;
    const gap = 16;
    const sx = x + (w - (svcs.length * bw + (svcs.length - 1) * gap)) / 2;
    svcs.forEach((s, i) => {
      const bx = sx + i * (bw + gap);
      drawBox(ctx, bx, svcY, bw, 58, s.name, s.sub, i === 2);
      drawArrow(ctx, x + w / 2, y + 90, bx + bw / 2, svcY);
    });
  } else if (diagram === 'kafka-flow') {
    ctx.fillStyle = INK_SOFT;
    ctx.font = 'italic 600 16px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FIG IV. APACHE KAFKA (KRAFT) EVENT STREAM', x + w / 2, y + 22);

    drawBox(ctx, x + 28, y + 44, 188, 72, 'Producers', 'User · Posts · Conn');
    drawArrow(ctx, x + 216, y + 80, x + 266, y + 80, 'Events');
    drawBox(ctx, x + 266, y + 44, 210, 72, 'Kafka Topics', '5 Domain Topics', true);
    drawArrow(ctx, x + 476, y + 80, x + 524, y + 80, 'Async');
    drawBox(ctx, x + 524, y + 44, 184, 72, 'Notification', 'Postgres :5435');

    ctx.fillStyle = INK_SOFT;
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText('Docker Compose (10 Containers) · Jib · /k8s StatefulSets', x + w / 2, y + 144);
  } else if (diagram === 'rag-memory') {
    ctx.fillStyle = INK_SOFT;
    ctx.font = 'italic 600 16px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FIG V. DUAL-PATH RAG & LONG-TERM MEMORY LOOP', x + w / 2, y + 22);

    drawBox(ctx, x + 28, y + 44, 148, 66, 'User Query', 'Embed 3072-d');
    drawArrow(ctx, x + 176, y + 66, x + 234, y + 54);
    drawArrow(ctx, x + 176, y + 88, x + 234, y + 102);

    drawBox(ctx, x + 234, y + 32, 200, 44, 'Past Chats', 'pgvector Search');
    drawBox(ctx, x + 234, y + 86, 200, 44, 'Long-Term Memory', 'Threshold >= 0.30', true);

    drawArrow(ctx, x + 434, y + 54, x + 492, y + 72);
    drawArrow(ctx, x + 434, y + 102, x + 492, y + 84);

    drawBox(ctx, x + 492, y + 44, 212, 66, 'Google Gemini', 'LangChain4j · Extract', true);
  } else if (diagram === 'arogya-hierarchy') {
    ctx.fillStyle = INK_SOFT;
    ctx.font = 'italic 600 16px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FIG VI. AROGYA JAL IOT TELEMETRY PIPELINE', x + w / 2, y + 22);

    drawBox(ctx, x + 24, y + 44, 194, 58, 'ESP32 & ASHA', 'pH · TDS · Turbidity');
    drawArrow(ctx, x + 218, y + 73, x + 264, y + 73);
    drawBox(ctx, x + 264, y + 44, 194, 58, 'WQI Engine', '30-Day Avg Score', true);
    drawArrow(ctx, x + 458, y + 73, x + 504, y + 73);
    drawBox(ctx, x + 504, y + 44, 204, 58, 'Municipality', 'Booth → Ward View');
  } else if (diagram === 'beyond-keyboard-music') {
    const cx = x + w / 2;
    const cy = y + h / 2;
    // Delicate antique musical staff with warm golden notes
    ctx.strokeStyle = 'rgba(158, 118, 52, 0.55)';
    ctx.lineWidth = 1.6;
    for (let s = -2; s <= 2; s++) {
      const sy = cy + s * 14;
      ctx.beginPath();
      ctx.moveTo(x + 48, sy);
      ctx.bezierCurveTo(cx - 120, sy - 10, cx + 120, sy + 10, x + w - 48, sy);
      ctx.stroke();
    }
    const notes = [
      { nx: x + 150, ny: cy + 14 },
      { nx: x + 245, ny: cy - 14 },
      { nx: x + 345, ny: cy },
      { nx: x + 460, ny: cy - 22 },
      { nx: x + 565, ny: cy - 6 },
    ];
    notes.forEach((n) => {
      ctx.fillStyle = CRIMSON;
      ctx.beginPath();
      ctx.ellipse(n.nx, n.ny, 9, 6.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = CRIMSON;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(n.nx + 7, n.ny);
      ctx.lineTo(n.nx + 7, n.ny - 36);
      ctx.stroke();
    });

    ctx.fillStyle = INK_SOFT;
    ctx.textAlign = 'center';
    ctx.font = 'italic 500 18px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('“Where logic rests, melody speaks — Sa · Re · Ga · Ma · Pa”', cx, y + h - 20);
  } else if (diagram === 'epilogue-seal') {
    const cx = x + w / 2;
    const cy = y + h / 2;
    // Crimson wax seal illustration
    const grad = ctx.createRadialGradient(cx - 10, cy - 10, 6, cx, cy, 48);
    grad.addColorStop(0, '#a63a31');
    grad.addColorStop(0.7, '#75221b');
    grad.addColorStop(1, '#4c130e');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(229, 198, 135, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 35, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#e5c687';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 28px "Cinzel", Georgia, serif';
    ctx.fillText('S', cx, cy + 2);
  }

  ctx.restore();
}
