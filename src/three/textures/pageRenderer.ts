import * as THREE from 'three';
import { IDENTITY, PageLink, PageSpec } from '../../data/bookData';
import { drawPageDiagram } from './pageDiagrams';

export interface RenderedPageResult {
  texture: THREE.CanvasTexture;
  links: PageLink[];
}

const W = 1024;
const H = 1440;
const MARGIN_X = 96;
const CONTENT_W = W - MARGIN_X * 2;

const INK = '#281911';
const INK_SOFT = '#593e2c';
const GOLD = '#9c7332';
const CRIMSON = '#7d261f';

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function paintParchmentBase(ctx: CanvasRenderingContext2D, pageNumber: number, isVerso: boolean) {
  const rand = seededRandom(1400 + pageNumber * 97);

  // Warm aged ivory parchment base
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 80, W * 0.5, H * 0.5, H * 0.72);
  bg.addColorStop(0, '#f6ebd5');
  bg.addColorStop(0.7, '#efe0c1');
  bg.addColorStop(1, '#dfc89f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle paper fiber grain & tiny organic foxing flecks
  for (let i = 0; i < 1900; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 0.6 + rand() * 1.8;
    const dark = rand() > 0.35;
    ctx.fillStyle = dark
      ? `rgba(115, 82, 46, ${0.025 + rand() * 0.055})`
      : `rgba(255, 250, 240, ${0.04 + rand() * 0.08})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Occasional subtle age blotches near outer corners
  for (let i = 0; i < 8; i++) {
    const bx = rand() > 0.5 ? rand() * 160 : W - rand() * 160;
    const by = rand() > 0.5 ? rand() * 200 : H - rand() * 200;
    const br = 24 + rand() * 48;
    const fg = ctx.createRadialGradient(bx, by, 2, bx, by, br);
    fg.addColorStop(0, 'rgba(136, 98, 52, 0.075)');
    fg.addColorStop(1, 'rgba(136, 98, 52, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Book gutter shadow on the binding side
  // Recto (odd page, right side of book): spine is on the LEFT (x=0)
  // Verso (even page, left side of book): spine is on the RIGHT (x=W)
  const gutterGrad = isVerso
    ? ctx.createLinearGradient(W - 120, 0, W, 0)
    : ctx.createLinearGradient(0, 0, 120, 0);

  if (isVerso) {
    gutterGrad.addColorStop(0, 'rgba(42, 24, 14, 0)');
    gutterGrad.addColorStop(0.7, 'rgba(42, 24, 14, 0.08)');
    gutterGrad.addColorStop(1, 'rgba(28, 15, 8, 0.28)');
  } else {
    gutterGrad.addColorStop(0, 'rgba(28, 15, 8, 0.28)');
    gutterGrad.addColorStop(0.3, 'rgba(42, 24, 14, 0.08)');
    gutterGrad.addColorStop(1, 'rgba(42, 24, 14, 0)');
  }
  ctx.fillStyle = gutterGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle fine double margin rule
  ctx.strokeStyle = 'rgba(156, 115, 50, 0.36)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(52, 54, W - 104, H - 108);
  ctx.strokeStyle = 'rgba(89, 62, 44, 0.22)';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(60, 62, W - 120, H - 124);
}

function drawRunningHeaderAndFooter(ctx: CanvasRenderingContext2D, spec: PageSpec, isVerso: boolean) {
  ctx.save();
  ctx.fillStyle = INK_SOFT;
  ctx.font = '600 17px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(spec.runningHeader, W / 2, 102);

  // Fine hairline under running header
  ctx.strokeStyle = 'rgba(156, 115, 50, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, 120);
  ctx.lineTo(W - MARGIN_X, 120);
  ctx.stroke();

  // Footer page number
  const numLabel = spec.pageNumber === 0 ? 'i' : String(spec.pageNumber);
  ctx.fillStyle = INK_SOFT;
  ctx.font = '600 20px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`—  ${numLabel}  —`, W / 2, H - 78);

  // Corner page-turn cue
  ctx.font = 'italic 500 17px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = 'rgba(125, 38, 31, 0.72)';
  if (isVerso && spec.pageNumber > 0) {
    ctx.textAlign = 'left';
    ctx.fillText('← Turn back', 82, H - 78);
  } else if (!isVerso && spec.pageNumber < 15) {
    ctx.textAlign = 'right';
    ctx.fillText('Turn page →', W - 82, H - 78);
  }

  ctx.restore();
}

function drawChapterHeader(
  ctx: CanvasRenderingContext2D,
  spec: PageSpec,
  startY = 175
): number {
  ctx.save();
  ctx.textAlign = 'center';

  ctx.fillStyle = GOLD;
  ctx.font = '600 21px "Cinzel", Georgia, serif';
  ctx.fillText(spec.chapterCode, W / 2, startY);

  ctx.fillStyle = INK;
  ctx.font = '700 42px "Cinzel", Georgia, serif';
  ctx.fillText(spec.title, W / 2, startY + 50);

  if (spec.subtitle) {
    ctx.fillStyle = INK_SOFT;
    ctx.font = 'italic 500 23px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(spec.subtitle, W / 2, startY + 86);
  }

  // Ornamental divider with diamond center
  const divY = spec.subtitle ? startY + 114 : startY + 82;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 190, divY);
  ctx.lineTo(W / 2 - 18, divY);
  ctx.moveTo(W / 2 + 18, divY);
  ctx.lineTo(W / 2 + 190, divY);
  ctx.stroke();

  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(W / 2, divY - 7);
  ctx.lineTo(W / 2 + 10, divY);
  ctx.lineTo(W / 2, divY + 7);
  ctx.lineTo(W / 2 - 10, divY);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
  return divY + 34;
}

/** Word-wraps and draws justified-feel serif prose; returns next y cursor */
function drawParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight = 35,
  font = '400 25px "EB Garamond", Georgia, serif',
  color = INK
): number {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';

  const words = text.split(' ');
  let line = '';
  let cy = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line ? `${line} ${words[n]}` : words[n];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = words[n];
      cy += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineHeight;
  }
  ctx.restore();
  return cy;
}

/** Draws a gilded antique drop-cap paragraph */
function drawDropCapParagraph(
  ctx: CanvasRenderingContext2D,
  firstLetter: string,
  restText: string,
  x: number,
  y: number,
  maxWidth: number
): number {
  const boxSize = 72;
  ctx.save();
  ctx.fillStyle = 'rgba(156, 115, 50, 0.14)';
  ctx.fillRect(x, y - 4, boxSize, boxSize);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y - 4, boxSize, boxSize);

  ctx.fillStyle = CRIMSON;
  ctx.font = '700 54px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(firstLetter, x + boxSize / 2, y + boxSize / 2 - 2);
  ctx.restore();

  // Wrap first 2 lines beside the drop cap, then full width below
  ctx.save();
  ctx.font = '400 25px "EB Garamond", Georgia, serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';

  const indentX = x + boxSize + 18;
  const indentW = maxWidth - boxSize - 18;
  const words = restText.split(' ');
  let line = '';
  let cy = y + 22;
  let lineIdx = 0;

  for (let i = 0; i < words.length; i++) {
    const curX = lineIdx < 2 ? indentX : x;
    const curW = lineIdx < 2 ? indentW : maxWidth;
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > curW && line) {
      ctx.fillText(line, curX, cy);
      line = words[i];
      cy += 35;
      lineIdx++;
    } else {
      line = test;
    }
  }
  if (line) {
    const curX = lineIdx < 2 ? indentX : x;
    ctx.fillText(line, curX, cy);
    cy += 35;
  }
  ctx.restore();
  return Math.max(cy, y + boxSize + 18);
}

function drawBulletList(
  ctx: CanvasRenderingContext2D,
  items: string[],
  x: number,
  y: number,
  maxWidth: number,
  font = '400 23px "EB Garamond", Georgia, serif',
  lineHeight = 32
): number {
  let cy = y;
  for (const item of items) {
    ctx.save();
    ctx.fillStyle = GOLD;
    ctx.font = '600 20px "Cinzel", Georgia, serif';
    ctx.fillText('✦', x, cy);
    ctx.restore();
    cy = drawParagraph(ctx, item, x + 28, cy, maxWidth - 28, lineHeight, font, INK);
    cy += 5;
  }
  return cy;
}

function drawSectionHeading(ctx: CanvasRenderingContext2D, title: string, x: number, y: number): number {
  ctx.save();
  ctx.fillStyle = CRIMSON;
  ctx.font = '700 21px "Cinzel", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x, y);
  ctx.restore();
  return y + 32;
}

function drawTechPills(ctx: CanvasRenderingContext2D, tags: string[], x: number, y: number, maxWidth: number): number {
  ctx.save();
  ctx.font = '500 17px "JetBrains Mono", monospace';
  let cx = x;
  let cy = y;
  const pillH = 30;

  for (const tag of tags) {
    const tw = ctx.measureText(tag).width + 22;
    if (cx + tw > x + maxWidth) {
      cx = x;
      cy += pillH + 10;
    }
    ctx.fillStyle = 'rgba(156, 115, 50, 0.13)';
    ctx.strokeStyle = 'rgba(156, 115, 50, 0.52)';
    ctx.lineWidth = 1.2;
    ctx.fillRect(cx, cy, tw, pillH);
    ctx.strokeRect(cx, cy, tw, pillH);

    ctx.fillStyle = INK;
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, cx + 11, cy + pillH / 2 + 1);
    cx += tw + 10;
  }
  ctx.restore();
  return cy + pillH + 18;
}

function addInteractiveLink(
  ctx: CanvasRenderingContext2D,
  links: PageLink[],
  id: string,
  label: string,
  url: string,
  x: number,
  y: number,
  w = 380,
  h = 44
): number {
  ctx.save();
  ctx.fillStyle = 'rgba(125, 38, 31, 0.08)';
  ctx.strokeStyle = 'rgba(125, 38, 31, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = CRIMSON;
  ctx.font = '600 19px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`↗  ${label}`, x + w / 2, y + h / 2 + 1);
  ctx.restore();

  links.push({
    id,
    label,
    url,
    rect: { x: x / W, y: y / H, w: w / W, h: h / H },
  });

  return y + h + 16;
}

/**
 * Renders a high-DPI antique book page texture and extracts exact normalized link hitboxes.
 */
export function renderBookPage(spec: PageSpec): RenderedPageResult {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const isVerso = spec.pageNumber % 2 === 0;
  const links: PageLink[] = [];

  paintParchmentBase(ctx, spec.pageNumber, isVerso);
  drawRunningHeaderAndFooter(ctx, spec, isVerso);

  let y = 175;

  switch (spec.layout) {
    case 'ex-libris': {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = GOLD;
      ctx.font = '600 22px "Cinzel", Georgia, serif';
      ctx.fillText('ANNO DOMINI MMXXVI', W / 2, 188);

      ctx.fillStyle = INK;
      ctx.font = '700 46px "Cinzel", Georgia, serif';
      ctx.fillText('THE BOOK OF', W / 2, 260);
      ctx.fillText('SWAPNANIL', W / 2, 316);

      ctx.fillStyle = INK_SOFT;
      ctx.font = 'italic 500 26px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Java Backend Developer · Software Engineering Student', W / 2, 368);
      ctx.restore();

      drawPageDiagram(ctx, 'ex-libris', MARGIN_X + 120, 415, CONTENT_W - 240, 260);

      y = 720;
      y = drawSectionHeading(ctx, 'CONTENTS OF THIS VOLUME', MARGIN_X, y);
      const tocLines = [
        'Prologue — A Little About Me  ·  p. 1',
        'I. The Academic Journey  ·  p. 2',
        'II. The Tools of My Trade  ·  p. 3',
        'III. Hotel Booking Backend  ·  pp. 4–5',
        'IV. Social Media Microservices  ·  pp. 6–7',
        'V. Talk To Past Self (In Development)  ·  p. 8',
        'VI. Other Selected Works  ·  pp. 9–10',
        'VII. Professional Experiences  ·  p. 11',
        'VIII. Leadership & IX. Beyond the Keyboard  ·  pp. 12–13',
        'X. Certifications & Epilogue  ·  pp. 14–15',
      ];
      for (const line of tocLines) {
        ctx.save();
        ctx.fillStyle = INK;
        ctx.font = '500 22px "EB Garamond", Georgia, serif';
        ctx.fillText(line, MARGIN_X + 12, y);
        ctx.restore();
        y += 36;
      }

      addInteractiveLink(
        ctx,
        links,
        'ex-github',
        'GitHub · @swapnanilC',
        IDENTITY.githubUrl,
        MARGIN_X,
        1140,
        395,
        44
      );
      addInteractiveLink(
        ctx,
        links,
        'ex-linkedin',
        'LinkedIn Profile',
        IDENTITY.linkedinUrl,
        MARGIN_X + 418,
        1140,
        395,
        44
      );
      break;
    }

    case 'prologue': {
      y = drawChapterHeader(ctx, spec);
      y = drawDropCapParagraph(
        ctx,
        'I',
        'am Swapnanil Chakraborty, a Computer Science and Engineering undergraduate at RCC Institute of Information Technology (RCCIIT). My craft centers on Java backend engineering, transactional software architecture, distributed systems, and Generative AI.',
        MARGIN_X,
        y,
        CONTENT_W
      );
      y += 14;
      y = drawParagraph(
        ctx,
        'I build software around real operational problems — designing reliable REST APIs, protecting concurrent state with database transactions and locking, wiring event-driven microservices with Apache Kafka, and grounding large language models with vector retrieval.',
        MARGIN_X,
        y,
        CONTENT_W
      );
      y += 14;
      y = drawParagraph(
        ctx,
        'Above all, I consider myself a continuous learner. Every architecture diagram, production bug, and side project is an invitation to understand systems more deeply.',
        MARGIN_X,
        y,
        CONTENT_W
      );
      y += 14;
      y = drawParagraph(
        ctx,
        'Away from the terminal, curiosity takes another shape: singing Indian classical and light music as lead vocalist of the band COS THETA, and reading books on technology and self-improvement.',
        MARGIN_X,
        y,
        CONTENT_W
      );

      y += 28;
      ctx.save();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(MARGIN_X + 30, y, CONTENT_W - 60, 124);
      ctx.fillStyle = INK_SOFT;
      ctx.font = 'italic 500 24px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('“Java Backend Developer · Distributed Systems · GenAI · A Learner”', W / 2, y + 48);
      ctx.fillStyle = CRIMSON;
      ctx.font = '600 18px "Cinzel", Georgia, serif';
      ctx.fillText('RCC INSTITUTE OF INFORMATION TECHNOLOGY · KOLKATA', W / 2, y + 88);
      ctx.restore();
      break;
    }

    case 'academic': {
      y = drawChapterHeader(ctx, spec);
      drawPageDiagram(ctx, 'academic-timeline', MARGIN_X, y, CONTENT_W, 275);
      y += 312;

      y = drawSectionHeading(ctx, 'BACHELOR OF TECHNOLOGY IN COMPUTER SCIENCE & ENGINEERING', MARGIN_X, y);
      y = drawBulletList(
        ctx,
        [
          'RCC Institute of Information Technology (RCCIIT) — 2023 to 2027.',
          'Cumulative Grade Point Average: 9.203 through the sixth semester.',
          'Core study across algorithms, operating systems, DBMS, computer networks, and software design.',
        ],
        MARGIN_X,
        y,
        CONTENT_W
      );

      y += 16;
      y = drawSectionHeading(ctx, 'SCHOOLING & BOARD EXAMINATIONS', MARGIN_X, y);
      drawBulletList(
        ctx,
        [
          'Higher Secondary Examination (WBCHSE) — 86%, Class of 2023.',
          'Secondary Examination (WBBSE) — 93.28%, Class of 2021.',
        ],
        MARGIN_X,
        y,
        CONTENT_W
      );
      break;
    }

    case 'tools': {
      y = drawChapterHeader(ctx, spec);
      const groups: { title: string; items: string[] }[] = [
        { title: 'PROGRAMMING LANGUAGES', items: ['Java', 'C', 'SQL', 'Python (Basic)'] },
        {
          title: 'BACKEND & SECURITY',
          items: ['Spring Boot', 'Spring Security', 'Spring Cloud', 'REST APIs', 'Hibernate / JPA', 'JDBC', 'JWT', 'OAuth2', 'Flyway'],
        },
        {
          title: 'DISTRIBUTED SYSTEMS',
          items: ['Microservices', 'Apache Kafka', 'OpenFeign', 'API Gateway', 'Kubernetes (local)'],
        },
        {
          title: 'CLOUD & DEVOPS',
          items: ['AWS EC2', 'Docker', 'Docker Compose', 'GitHub Actions', 'CI/CD', 'Nginx', 'Linux', 'HTTPS'],
        },
        { title: 'DATABASES & VECTOR STORES', items: ['PostgreSQL', 'MySQL', 'Neo4j', 'pgvector'] },
        { title: 'GENERATIVE AI', items: ['LangChain4j', 'Google Gemini', 'RAG', 'Vector Embeddings'] },
        {
          title: 'TOOLS & PLATFORMS',
          items: ['Git', 'GitHub', 'Maven', 'IntelliJ IDEA', 'VS Code', 'Postman', 'Cuckoo Sandbox', 'Google Earth Engine'],
        },
      ];

      for (const g of groups) {
        ctx.save();
        ctx.fillStyle = CRIMSON;
        ctx.font = '700 17px "Cinzel", Georgia, serif';
        ctx.fillText(g.title, MARGIN_X, y);
        ctx.restore();
        y += 14;
        y = drawTechPills(ctx, g.items, MARGIN_X, y, CONTENT_W);
        y += 4;
      }
      break;
    }

    case 'hotel-1': {
      y = drawChapterHeader(ctx, spec);
      y = drawDropCapParagraph(
        ctx,
        'A',
        'n Airbnb-inspired Spring Boot 3.4 hotel reservation backend built in Java 21. It exposes 39 REST API endpoints spanning hotel discovery, room inventory, guest management, host onboarding, dynamic pricing, and Stripe payments.',
        MARGIN_X,
        y,
        CONTENT_W
      );
      y += 12;
      drawPageDiagram(ctx, 'hotel-pricing', MARGIN_X, y, CONTENT_W, 156);
      y += 186;

      y = drawSectionHeading(ctx, 'ENGINEERING HIGHLIGHTS', MARGIN_X, y);
      y = drawBulletList(
        ctx,
        [
          'Stateless JWT access & refresh authentication with BCrypt hashing and RBAC across Guest, Hotel Manager, and Super Admin roles.',
          'Composable dynamic pricing via Strategy & Decorator patterns (Base, Surge, Occupancy >80%, Urgency, Holiday) refreshed hourly.',
          'Date-wise room inventory protected by PESSIMISTIC_WRITE database locking within transactional boundaries.',
        ],
        MARGIN_X,
        y,
        CONTENT_W
      );

      y += 10;
      drawTechPills(
        ctx,
        ['Java 21', 'Spring Boot 3.4', 'Spring Security', 'PostgreSQL 16', 'Flyway', 'Swagger'],
        MARGIN_X,
        y,
        CONTENT_W
      );
      break;
    }

    case 'hotel-2': {
      y = drawChapterHeader(ctx, spec);
      drawPageDiagram(ctx, 'hotel-architecture', MARGIN_X, y, CONTENT_W, 195);
      y += 228;

      y = drawSectionHeading(ctx, 'PAYMENTS, REFUNDS & CLOUD DELIVERY', MARGIN_X, y);
      y = drawBulletList(
        ctx,
        [
          'Stripe Checkout sessions in INR with signed webhook verification (Stripe-Signature) confirming bookings and inventory state.',
          'Per-attempt idempotent refund orchestration (booking-refund-{id}-attempt-{n}) restoring room inventory only after confirmed refund success.',
          'Versioned PostgreSQL schema via Flyway migrations with Hibernate validation.',
          'Multi-stage Dockerfile & Docker Compose environment; AWS EC2, Nginx reverse proxy & GitHub Actions CI/CD pipeline designed for cloud rollout.',
        ],
        MARGIN_X,
        y,
        CONTENT_W
      );

      y += 14;
      drawTechPills(ctx, ['Stripe SDK', 'Webhooks', 'Docker', 'Nginx', 'AWS EC2', 'GitHub Actions CI/CD'], MARGIN_X, y, CONTENT_W);

      addInteractiveLink(
        ctx,
        links,
        'hotel-repo',
        'View Hotel-Booking-App on GitHub',
        'https://github.com/swapnanilC/Hotel-Booking-App',
        MARGIN_X,
        1190,
        460,
        46
      );
      break;
    }

    case 'micro-1': {
      y = drawChapterHeader(ctx, spec);
      y = drawDropCapParagraph(
        ctx,
        'A',
        'distributed social networking backend composed of six independent Spring Boot 3.5 services: API Gateway, User, Posts, Connection, Uploader, and Notification — avoiding shared-schema coupling through database-per-service ownership.',
        MARGIN_X,
        y,
        CONTENT_W
      );
      y += 14;
      drawPageDiagram(ctx, 'microservices-topology', MARGIN_X, y, CONTENT_W, 200);
      y += 232;

      y = drawSectionHeading(ctx, 'SERVICE ARCHITECTURE & POLYGLOT DATA', MARGIN_X, y);
      drawBulletList(
        ctx,
        [
          'Spring Cloud Gateway (:8080) as unified entry point with JWT verification.',
          'Synchronous inter-service communication via OpenFeign (Posts → Uploader & Connection).',
          'PostgreSQL 16 per relational service (User, Posts, Notification) paired with Neo4j 4.4 graph modeling for multi-degree connections.',
        ],
        MARGIN_X,
        y,
        CONTENT_W
      );
      break;
    }

    case 'micro-2': {
      y = drawChapterHeader(ctx, spec);
      drawPageDiagram(ctx, 'kafka-flow', MARGIN_X, y, CONTENT_W, 165);
      y += 196;

      y = drawSectionHeading(ctx, 'EVENT-DRIVEN KAFKA & ORCHESTRATION', MARGIN_X, y);
      y = drawBulletList(
        ctx,
        [
          'Five Apache Kafka (KRaft) domain topics: user_created, connection_requested, connection_accepted, post_created, and post_liked.',
          'Connection Service both produces connection events and consumes user_created to keep the Neo4j graph synchronized.',
          'Containerized via Maven Jib (no Dockerfiles needed) and orchestrated with a 10-container Docker Compose stack plus local Kubernetes (/k8s) StatefulSet manifests.',
          'Solved single-broker Kafka __consumer_offsets replication deadlock, Feign URI placeholder syntax, and Neo4j Community single-DB config.',
        ],
        MARGIN_X,
        y,
        CONTENT_W
      );

      y += 8;
      drawTechPills(ctx, ['Java 21', 'Spring Cloud', 'OpenFeign', 'Kafka', 'PostgreSQL', 'Neo4j', 'Docker', 'K8s'], MARGIN_X, y, CONTENT_W);

      addInteractiveLink(
        ctx,
        links,
        'micro-repo',
        'View Social-media-microservices on GitHub',
        'https://github.com/swapnanilC/Social-media-microservices',
        MARGIN_X,
        1195,
        520,
        46
      );
      break;
    }

    case 'past-self': {
      y = drawChapterHeader(ctx, spec);

      // Clear "UNDER ACTIVE DEVELOPMENT" ink stamp
      ctx.save();
      ctx.strokeStyle = CRIMSON;
      ctx.fillStyle = 'rgba(125, 38, 31, 0.10)';
      ctx.lineWidth = 2.2;
      ctx.fillRect(W / 2 - 195, y - 10, 390, 42);
      ctx.strokeRect(W / 2 - 195, y - 10, 390, 42);
      ctx.fillStyle = CRIMSON;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 18px "Cinzel", Georgia, serif';
      ctx.fillText('⚑  STATUS: UNDER ACTIVE DEVELOPMENT', W / 2, y + 12);
      ctx.restore();
      y += 58;

      drawPageDiagram(ctx, 'rag-memory', MARGIN_X, y, CONTENT_W, 152);
      y += 182;

      y = drawParagraph(
        ctx,
        'A Generative AI long-term memory assistant engineered in Java 21 and Spring Boot. Rather than relying solely on raw chat logs, it retrieves both past conversations and distilled structured memories.',
        MARGIN_X,
        y,
        CONTENT_W
      );
      y += 10;

      y = drawBulletList(
        ctx,
        [
          'Dual semantic retrieval via PostgreSQL + pgvector (vector(3072)) and configurable similarity threshold (0.30).',
          'Automatic memory extraction classifying salient takeaways into GOAL, PREFERENCE, FACT, DECISION, or PLAN.',
          'Duplicate memory prevention checking embedding similarity before persistence, powered by LangChain4j & Google Gemini.',
        ],
        MARGIN_X,
        y,
        CONTENT_W
      );

      y += 6;
      drawTechPills(ctx, ['Java 21', 'Spring Boot', 'LangChain4j', 'Google Gemini', 'PostgreSQL', 'pgvector', 'RAG'], MARGIN_X, y, CONTENT_W);

      addInteractiveLink(
        ctx,
        links,
        'pastself-repo',
        'View Talk-To-Past-Self on GitHub',
        'https://github.com/swapnanilC/Talk-To-Past-Self',
        MARGIN_X,
        1205,
        460,
        44
      );
      break;
    }

    case 'other-1': {
      y = drawChapterHeader(ctx, spec);
      y = drawSectionHeading(ctx, '1. AROGYA JAL — CIVIC WATER QUALITY IOT', MARGIN_X, y);
      y = drawParagraph(
        ctx,
        'An IoT-enabled public health monitoring platform combining ESP32 pH sensor ingestion, ASHA worker field reporting (TDS & turbidity), server-side 30-day WQI scoring, and hierarchical booth-to-municipality dashboards.',
        MARGIN_X,
        y,
        CONTENT_W,
        32,
        '400 23px "EB Garamond", Georgia, serif'
      );
      y += 8;
      drawPageDiagram(ctx, 'arogya-hierarchy', MARGIN_X, y, CONTENT_W, 126);
      y += 148;
      y = drawTechPills(ctx, ['React', 'TypeScript', 'Node.js', 'Express', 'Supabase', 'PostgreSQL', 'ESP32'], MARGIN_X, y, CONTENT_W);
      y = addInteractiveLink(
        ctx,
        links,
        'arogya-repo',
        'GitHub · Arogya-Jal',
        'https://github.com/swapnanilC/Arogya-Jal',
        MARGIN_X,
        y,
        340,
        40
      );

      y += 18;
      y = drawSectionHeading(ctx, '2. PDF AI CHATBOT — OFFLINE RAG (MY-CHAT-BOT)', MARGIN_X, y);
      y = drawParagraph(
        ctx,
        'An offline, document-grounded PDF Q&A chatbot built with Streamlit, LangChain, FAISS vector search, HuggingFace MiniLM embeddings, and local TinyLLaMA via Ollama — answering strictly from uploaded PDFs with zero paid APIs.',
        MARGIN_X,
        y,
        CONTENT_W,
        32,
        '400 23px "EB Garamond", Georgia, serif'
      );
      y += 10;
      drawTechPills(ctx, ['Python', 'Streamlit', 'LangChain', 'FAISS', 'Ollama (TinyLLaMA)'], MARGIN_X, y, CONTENT_W);
      addInteractiveLink(
        ctx,
        links,
        'pdfbot-repo',
        'GitHub · MY-CHAT-BOT',
        'https://github.com/swapnanilC/MY-CHAT-BOT',
        MARGIN_X,
        1195,
        360,
        42
      );
      break;
    }

    case 'other-2': {
      y = drawChapterHeader(ctx, spec);

      y = drawSectionHeading(ctx, '3. MOVIE RECOMMENDATION SYSTEM', MARGIN_X, y);
      y = drawParagraph(
        ctx,
        'An explainable statistical recommendation engine implementing user-based collaborative filtering and Pearson correlation over a user–item rating matrix, with Top-N prediction and Matplotlib bar visualizations.',
        MARGIN_X,
        y,
        CONTENT_W,
        32,
        '400 23px "EB Garamond", Georgia, serif'
      );
      y += 8;
      drawTechPills(ctx, ['Python', 'NumPy', 'Pandas', 'Matplotlib', 'Pearson Correlation'], MARGIN_X, y, CONTENT_W);
      y = addInteractiveLink(
        ctx,
        links,
        'movie-repo',
        'GitHub · Movie-Recommendation-System',
        'https://github.com/swapnanilC/Movie-Recommendation-System',
        MARGIN_X,
        y,
        460,
        40
      );

      y += 18;
      y = drawSectionHeading(ctx, '4. CHURN PREDICTION', MARGIN_X, y);
      y = drawParagraph(
        ctx,
        'A predictive customer churn modeling workflow built in Python, packaging trained classification models alongside preprocessing artifacts.',
        MARGIN_X,
        y,
        CONTENT_W,
        32,
        '400 23px "EB Garamond", Georgia, serif'
      );
      y += 8;
      y = addInteractiveLink(
        ctx,
        links,
        'churn-repo',
        'GitHub · CHURN-PREDICTION',
        'https://github.com/swapnanilC/CHURN-PREDICTION',
        MARGIN_X,
        y,
        380,
        40
      );

      y += 18;
      y = drawSectionHeading(ctx, '5. COS THETA — OFFICIAL BAND WEBSITE', MARGIN_X, y);
      y = drawParagraph(
        ctx,
        'Responsive frontend website crafted for our band COS THETA, featuring band identity, About Us story, member profiles, photography, and Instagram links.',
        MARGIN_X,
        y,
        CONTENT_W,
        32,
        '400 23px "EB Garamond", Georgia, serif'
      );
      y += 10;
      addInteractiveLink(
        ctx,
        links,
        'costheta-repo',
        'GitHub · COS-THETA',
        'https://github.com/swapnanilC/COS-THETA',
        MARGIN_X,
        y,
        340,
        40
      );
      addInteractiveLink(
        ctx,
        links,
        'costheta-live',
        'Visit Live Site',
        'https://swapnanilc.github.io/COS-THETA/',
        MARGIN_X + 360,
        y,
        280,
        40
      );
      break;
    }

    case 'experience': {
      y = drawChapterHeader(ctx, spec);

      // Entry 1: VECC
      ctx.save();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(MARGIN_X, y, CONTENT_W, 300);
      ctx.restore();

      let cy = y + 38;
      ctx.save();
      ctx.fillStyle = CRIMSON;
      ctx.font = '700 24px "Cinzel", Georgia, serif';
      ctx.fillText('VECC · KOLKATA', MARGIN_X + 28, cy);
      ctx.fillStyle = GOLD;
      ctx.font = '600 18px "Cinzel", Georgia, serif';
      ctx.fillText('INTERN  ·  AUGUST – SEPTEMBER 2026', MARGIN_X + 28, cy + 32);
      ctx.restore();

      cy += 76;
      drawBulletList(
        ctx,
        [
          'Performed dynamic malware analysis using Cuckoo Sandbox inside a strictly isolated analysis environment.',
          'Observed runtime behavioral indicators, process activity, and system artifacts safely.',
        ],
        MARGIN_X + 28,
        cy,
        CONTENT_W - 56
      );

      // Entry 2: India Space Academy
      y += 340;
      ctx.save();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(MARGIN_X, y, CONTENT_W, 340);
      ctx.restore();

      cy = y + 38;
      ctx.save();
      ctx.fillStyle = CRIMSON;
      ctx.font = '700 24px "Cinzel", Georgia, serif';
      ctx.fillText('INDIA SPACE ACADEMY', MARGIN_X + 28, cy);
      ctx.fillStyle = GOLD;
      ctx.font = '600 18px "Cinzel", Georgia, serif';
      ctx.fillText('REMOTE SENSING & GIS INTERN  ·  MAY – JULY 2026', MARGIN_X + 28, cy + 32);
      ctx.restore();

      cy += 76;
      drawBulletList(
        ctx,
        [
          'Conducted drought severity assessment using the Vegetation Condition Index (VCI).',
          'Analyzed urban heat island patterns via Land Surface Temperature (LST) and built-up density metrics.',
          'Implemented geospatial workflows using Python and Google Earth Engine.',
        ],
        MARGIN_X + 28,
        cy,
        CONTENT_W - 56
      );
      break;
    }

    case 'leadership': {
      y = drawChapterHeader(ctx, spec);
      y = drawDropCapParagraph(
        ctx,
        'E',
        'ngineering thrives in community. Alongside building software systems, I have had the privilege of serving peers, organizing technical culture, and collaborating under hackathon deadlines.',
        MARGIN_X,
        y,
        CONTENT_W
      );
      y += 34;

      const honors = [
        {
          role: 'NON-TECH HEAD · RCCTECHZ',
          desc: 'Leading non-technical operations, event coordination, and community outreach for the official tech club of RCCIIT.',
        },
        {
          role: 'CLASS REPRESENTATIVE · B.TECH CSE',
          desc: 'Serving as the academic bridge between faculty and undergraduate peers across semesters.',
        },
        {
          role: 'FINALIST · BUILDIT HACKATHON',
          desc: 'Selected as Finalist at the BuildIt Hackathon organized by the ACM Student Chapter, RCCIIT.',
        },
      ];

      for (const h of honors) {
        ctx.save();
        ctx.fillStyle = 'rgba(156, 115, 50, 0.08)';
        ctx.strokeStyle = 'rgba(156, 115, 50, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.fillRect(MARGIN_X, y, CONTENT_W, 178);
        ctx.strokeRect(MARGIN_X, y, CONTENT_W, 178);

        ctx.fillStyle = CRIMSON;
        ctx.font = '700 22px "Cinzel", Georgia, serif';
        ctx.fillText(`✦  ${h.role}`, MARGIN_X + 24, y + 44);
        ctx.restore();

        drawParagraph(ctx, h.desc, MARGIN_X + 24, y + 84, CONTENT_W - 48, 34);
        y += 206;
      }
      break;
    }

    case 'beyond': {
      // Warm artistic tint wash
      ctx.save();
      const warmGlow = ctx.createRadialGradient(W / 2, H * 0.48, 40, W / 2, H * 0.48, 480);
      warmGlow.addColorStop(0, 'rgba(218, 152, 68, 0.14)');
      warmGlow.addColorStop(1, 'rgba(218, 152, 68, 0)');
      ctx.fillStyle = warmGlow;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();

      y = drawChapterHeader(ctx, spec);
      drawPageDiagram(ctx, 'beyond-keyboard-music', MARGIN_X, y, CONTENT_W, 210);
      y += 248;

      y = drawDropCapParagraph(
        ctx,
        'B',
        'efore lines of Java compile or microservices emit events, there is rhythm, breath, and listening. Music has always been my parallel discipline — teaching patience, phrasing, and presence.',
        MARGIN_X,
        y,
        CONTENT_W
      );
      y += 24;

      y = drawBulletList(
        ctx,
        [
          'Lead Vocalist — COS THETA: Performing live with our band, crafting arrangements, and sharing original energy on stage.',
          'Indian Classical Music & Light Music: Exploring ragas, melody, and vocal expression as a lifelong practice.',
          'Reflective Reading: Drawn to books on technology, craftsmanship, and personal growth.',
        ],
        MARGIN_X,
        y,
        CONTENT_W,
        '400 25px "EB Garamond", Georgia, serif',
        36
      );
      break;
    }

    case 'certifications': {
      y = drawChapterHeader(ctx, spec);
      y = drawParagraph(
        ctx,
        'Formal coursework and verified credentials across Java programming, Python computing, Generative AI, and satellite remote sensing:',
        MARGIN_X,
        y,
        CONTENT_W
      );
      y += 24;

      const certs = [
        { title: 'Programming in Java', issuer: 'NPTEL' },
        { title: 'Computing Using Python', issuer: 'MeitY · Government of India' },
        { title: 'Generative AI for Beginners: Build AI Chatbot', issuer: 'Generative AI & Chatbot Engineering' },
        { title: 'Remote Sensing & GIS Using Python', issuer: 'India Space Academy' },
      ];

      for (const c of certs) {
        ctx.save();
        ctx.fillStyle = 'rgba(156, 115, 50, 0.07)';
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 1.5;
        ctx.fillRect(MARGIN_X, y, CONTENT_W, 138);
        ctx.strokeRect(MARGIN_X, y, CONTENT_W, 138);

        ctx.fillStyle = GOLD;
        ctx.font = '700 26px "Cinzel", Georgia, serif';
        ctx.fillText('❖', MARGIN_X + 24, y + 54);

        ctx.fillStyle = INK;
        ctx.font = '700 24px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(c.title, MARGIN_X + 66, y + 52);

        ctx.fillStyle = CRIMSON;
        ctx.font = '600 18px "Cinzel", Georgia, serif';
        ctx.fillText(`ISSUED BY  ·  ${c.issuer.toUpperCase()}`, MARGIN_X + 66, y + 96);
        ctx.restore();
        y += 168;
      }
      break;
    }

    case 'epilogue': {
      y = drawChapterHeader(ctx, spec);
      y = drawParagraph(
        ctx,
        '“I believe that learning never really ends. Every project teaches something new, every challenge opens another door, and every experience adds another page to the story.”',
        MARGIN_X + 16,
        y,
        CONTENT_W - 32,
        38,
        'italic 500 27px "Cormorant Garamond", Georgia, serif',
        INK
      );
      y += 20;
      y = drawParagraph(
        ctx,
        '“I am Swapnanil Chakraborty — a learner, a developer, and someone who enjoys turning curiosity into something meaningful.”',
        MARGIN_X + 16,
        y,
        CONTENT_W - 32,
        38,
        'italic 500 27px "Cormorant Garamond", Georgia, serif',
        INK
      );
      y += 22;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = CRIMSON;
      ctx.font = '700 26px "Cinzel", Georgia, serif';
      ctx.fillText('This book is still being written.', W / 2, y + 14);
      ctx.restore();

      y += 54;
      drawPageDiagram(ctx, 'epilogue-seal', W / 2 - 90, y, 180, 128);
      y += 164;

      y = drawSectionHeading(ctx, 'CORRESPONDENCE & PROFILES', MARGIN_X, y);
      y = drawParagraph(
        ctx,
        'Swapnanil Chakraborty · RCC Institute of Information Technology (Kolkata, India)',
        MARGIN_X,
        y,
        CONTENT_W,
        32,
        '400 22px "EB Garamond", Georgia, serif',
        INK_SOFT
      );
      y += 14;

      addInteractiveLink(
        ctx,
        links,
        'epilogue-github',
        'GitHub · github.com/swapnanilC',
        IDENTITY.githubUrl,
        MARGIN_X,
        y,
        470,
        46
      );
      addInteractiveLink(
        ctx,
        links,
        'epilogue-linkedin',
        'LinkedIn · Swapnanil Chakraborty',
        IDENTITY.linkedinUrl,
        MARGIN_X,
        y + 62,
        470,
        46
      );
      break;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  return { texture, links };
}
