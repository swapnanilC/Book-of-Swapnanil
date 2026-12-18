export interface PageLink {
  id: string;
  label: string;
  url: string;
  /** Normalized bounding box on page [0..1] in canvas coordinates (top-down y) */
  rect?: { x: number; y: number; w: number; h: number };
}

export type DiagramId =
  | 'ex-libris'
  | 'academic-timeline'
  | 'tools-ledger'
  | 'hotel-pricing'
  | 'hotel-architecture'
  | 'microservices-topology'
  | 'kafka-flow'
  | 'rag-memory'
  | 'arogya-hierarchy'
  | 'beyond-keyboard-music'
  | 'epilogue-seal';

export interface PageSpec {
  pageNumber: number;
  runningHeader: string;
  chapterCode: string;
  title: string;
  subtitle?: string;
  badge?: string;
  diagram?: DiagramId;
  layout:
    | 'ex-libris'
    | 'prologue'
    | 'academic'
    | 'tools'
    | 'hotel-1'
    | 'hotel-2'
    | 'micro-1'
    | 'micro-2'
    | 'past-self'
    | 'other-1'
    | 'other-2'
    | 'experience'
    | 'leadership'
    | 'beyond'
    | 'certifications'
    | 'epilogue';
}

export interface TocEntry {
  chapter: string;
  title: string;
  /** Spread index (0..7) where this chapter appears */
  spreadIndex: number;
  pageLabel: string;
}

export const IDENTITY = {
  fullName: 'Swapnanil Chakraborty',
  epithet: 'A Learner',
  bookTitle: 'THE STORY OF A CURIOUS MIND',
  established: 'EST. 2026',
  role: 'Java Backend Developer · Software Engineering Student · A Learner',
  githubUrl: 'https://github.com/swapnanilC',
  linkedinUrl: 'https://www.linkedin.com/in/swapnanil-chakraborty-bb13273a6/',
  institution: 'RCC Institute of Information Technology (RCCIIT)',
};

/**
 * 16 pages = 8 spreads (0..7).
 * Spread 0: Page 0 (Left: Ex Libris & Index) + Page 1 (Right: Prologue)
 * Spread 1: Page 2 (Left: Chapter I) + Page 3 (Right: Chapter II)
 * Spread 2: Page 4 (Left: Chapter III Pt I) + Page 5 (Right: Chapter III Pt II)
 * Spread 3: Page 6 (Left: Chapter IV Pt I) + Page 7 (Right: Chapter IV Pt II)
 * Spread 4: Page 8 (Left: Chapter V) + Page 9 (Right: Chapter VI Pt I)
 * Spread 5: Page 10 (Left: Chapter VI Pt II) + Page 11 (Right: Chapter VII)
 * Spread 6: Page 12 (Left: Chapter VIII) + Page 13 (Right: Chapter IX)
 * Spread 7: Page 14 (Left: Chapter X) + Page 15 (Right: Epilogue)
 */
export const PAGES: PageSpec[] = [
  {
    pageNumber: 0,
    runningHeader: 'EX LIBRIS · SWAPNANIL CHAKRABORTY',
    chapterCode: 'FRONTISPIECE',
    title: 'THE BOOK OF SWAPNANIL',
    subtitle: 'Being a True Record of Craft, Curiosity & Code',
    layout: 'ex-libris',
    diagram: 'ex-libris',
  },
  {
    pageNumber: 1,
    runningHeader: 'PROLOGUE · A LITTLE ABOUT ME',
    chapterCode: 'PROLOGUE',
    title: 'A Little About Me',
    subtitle: 'Where Engineering Meets Curiosity',
    layout: 'prologue',
  },
  {
    pageNumber: 2,
    runningHeader: 'CHAPTER I · THE ACADEMIC JOURNEY',
    chapterCode: 'CHAPTER I',
    title: 'The Academic Journey',
    subtitle: 'Foundations in Computer Science & Disciplined Study',
    layout: 'academic',
    diagram: 'academic-timeline',
  },
  {
    pageNumber: 3,
    runningHeader: 'CHAPTER II · THE TOOLS OF MY TRADE',
    chapterCode: 'CHAPTER II',
    title: 'The Tools of My Trade',
    subtitle: 'Languages, Frameworks, Persistence & Cloud Craft',
    layout: 'tools',
    diagram: 'tools-ledger',
  },
  {
    pageNumber: 4,
    runningHeader: 'CHAPTER III · HOTEL BOOKING BACKEND',
    chapterCode: 'CHAPTER III',
    title: 'Hotel Booking Backend',
    subtitle: 'Part I · Domain Logic, Concurrency & Dynamic Pricing',
    layout: 'hotel-1',
    diagram: 'hotel-pricing',
  },
  {
    pageNumber: 5,
    runningHeader: 'CHAPTER III · HOTEL BOOKING BACKEND',
    chapterCode: 'CHAPTER III · CONT.',
    title: 'Payments & Delivery',
    subtitle: 'Part II · Stripe Checkout, Webhooks & Cloud Architecture',
    layout: 'hotel-2',
    diagram: 'hotel-architecture',
  },
  {
    pageNumber: 6,
    runningHeader: 'CHAPTER IV · SOCIAL MEDIA MICROSERVICES',
    chapterCode: 'CHAPTER IV',
    title: 'Social Media Microservices',
    subtitle: 'Part I · Distributed Services & Polyglot Persistence',
    layout: 'micro-1',
    diagram: 'microservices-topology',
  },
  {
    pageNumber: 7,
    runningHeader: 'CHAPTER IV · SOCIAL MEDIA MICROSERVICES',
    chapterCode: 'CHAPTER IV · CONT.',
    title: 'Events & Orchestration',
    subtitle: 'Part II · Kafka Streams, Kubernetes & Debugging Notes',
    layout: 'micro-2',
    diagram: 'kafka-flow',
  },
  {
    pageNumber: 8,
    runningHeader: 'CHAPTER V · TALK TO PAST SELF',
    chapterCode: 'CHAPTER V',
    title: 'Talk To Past Self',
    subtitle: 'A Generative AI Long-Term Memory Assistant',
    badge: 'UNDER ACTIVE DEVELOPMENT',
    layout: 'past-self',
    diagram: 'rag-memory',
  },
  {
    pageNumber: 9,
    runningHeader: 'CHAPTER VI · OTHER PROJECTS',
    chapterCode: 'CHAPTER VI',
    title: 'Other Selected Works',
    subtitle: 'Part I · Civic IoT Telemetry & Offline Document RAG',
    layout: 'other-1',
    diagram: 'arogya-hierarchy',
  },
  {
    pageNumber: 10,
    runningHeader: 'CHAPTER VI · OTHER PROJECTS',
    chapterCode: 'CHAPTER VI · CONT.',
    title: 'Analytics & Web Craft',
    subtitle: 'Part II · Statistical Filtering, ML & Band Presence',
    layout: 'other-2',
  },
  {
    pageNumber: 11,
    runningHeader: 'CHAPTER VII · PROFESSIONAL EXPERIENCES',
    chapterCode: 'CHAPTER VII',
    title: 'Professional Experiences',
    subtitle: 'Malware Sandboxing & Orbital Remote Sensing',
    layout: 'experience',
  },
  {
    pageNumber: 12,
    runningHeader: 'CHAPTER VIII · LEADERSHIP & ACHIEVEMENTS',
    chapterCode: 'CHAPTER VIII',
    title: 'Leadership & Achievements',
    subtitle: 'Community Stewardship & Competitive Building',
    layout: 'leadership',
  },
  {
    pageNumber: 13,
    runningHeader: 'CHAPTER IX · BEYOND THE KEYBOARD',
    chapterCode: 'CHAPTER IX',
    title: 'Beyond the Keyboard',
    subtitle: 'Voice, Raga, Resonance & Quiet Reading',
    layout: 'beyond',
    diagram: 'beyond-keyboard-music',
  },
  {
    pageNumber: 14,
    runningHeader: 'CHAPTER X · CERTIFICATIONS',
    chapterCode: 'CHAPTER X',
    title: 'Certifications',
    subtitle: 'Verified Study Across Systems, AI & Earth Observation',
    layout: 'certifications',
  },
  {
    pageNumber: 15,
    runningHeader: 'EPILOGUE · THE STORY CONTINUES',
    chapterCode: 'EPILOGUE',
    title: 'The Story Continues',
    subtitle: 'Colophon & Correspondence',
    layout: 'epilogue',
    diagram: 'epilogue-seal',
  },
];

export const TOTAL_SPREADS = PAGES.length / 2; // 8 spreads (0..7)
export const TOTAL_TURNING_LEAVES = TOTAL_SPREADS - 1; // 7 turning interior leaves (0..6)

export const TABLE_OF_CONTENTS: TocEntry[] = [
  { chapter: 'Prologue', title: 'A Little About Me', spreadIndex: 0, pageLabel: 'i – 1' },
  { chapter: 'Chapter I', title: 'The Academic Journey', spreadIndex: 1, pageLabel: '2' },
  { chapter: 'Chapter II', title: 'The Tools of My Trade', spreadIndex: 1, pageLabel: '3' },
  { chapter: 'Chapter III', title: 'Hotel Booking Backend', spreadIndex: 2, pageLabel: '4 – 5' },
  { chapter: 'Chapter IV', title: 'Social Media Microservices', spreadIndex: 3, pageLabel: '6 – 7' },
  { chapter: 'Chapter V', title: 'Talk To Past Self (In Progress)', spreadIndex: 4, pageLabel: '8' },
  { chapter: 'Chapter VI', title: 'Other Projects', spreadIndex: 4, pageLabel: '9 – 10' },
  { chapter: 'Chapter VII', title: 'Professional Experiences', spreadIndex: 5, pageLabel: '11' },
  { chapter: 'Chapter VIII', title: 'Leadership & Achievements', spreadIndex: 6, pageLabel: '12' },
  { chapter: 'Chapter IX', title: 'Beyond the Keyboard', spreadIndex: 6, pageLabel: '13' },
  { chapter: 'Chapter X', title: 'Certifications', spreadIndex: 7, pageLabel: '14' },
  { chapter: 'Epilogue', title: 'The Story Continues', spreadIndex: 7, pageLabel: '15' },
];

export const FALLBACK_CHAPTERS = [
  {
    code: 'PROLOGUE',
    title: 'A Little About Me',
    body: [
      'I am Swapnanil Chakraborty — a Computer Science and Engineering student at RCC Institute of Information Technology (RCCIIT), drawn deeply to Java backend development, software engineering, distributed systems, and Generative AI.',
      'I believe software becomes meaningful when it solves real operational problems cleanly: transactional consistency, reliable APIs, clear service boundaries, and systems that behave predictably under load.',
      'Outside engineering, I am a lifelong learner who loves music, singing as lead vocalist with the band COS THETA, Indian classical and light music, and reading books on technology and self-improvement.',
    ],
  },
  {
    code: 'CHAPTER I',
    title: 'The Academic Journey',
    body: [
      'B.Tech in Computer Science & Engineering — RCC Institute of Information Technology (2023–2027). Current CGPA: 9.203 through the sixth semester.',
      'Higher Secondary Examination (WBCHSE) — 86%, 2023.',
      'Secondary Examination (WBBSE) — 93.28%, 2021.',
    ],
  },
  {
    code: 'CHAPTER II',
    title: 'The Tools of My Trade',
    body: [
      'Programming: Java, C, SQL, Python (Basic).',
      'Backend: Spring Boot, Spring Security, Spring Cloud, REST APIs, Hibernate/JPA, JDBC, JWT, OAuth2, Flyway.',
      'Distributed Systems: Microservices, Kafka, OpenFeign, API Gateway, Kubernetes (local).',
      'Cloud & DevOps: AWS EC2, Docker, Docker Compose, GitHub Actions, CI/CD, Nginx, Linux, HTTPS.',
      'Databases: PostgreSQL, MySQL, Neo4j, pgvector.',
      'Generative AI: LangChain4j, Google Gemini, RAG, Vector Embeddings.',
      'Tools: Git, GitHub, Maven, IntelliJ IDEA, VS Code, Postman, Cuckoo Sandbox, Google Earth Engine.',
    ],
  },
  {
    code: 'CHAPTER III',
    title: 'Hotel Booking Backend',
    body: [
      'An Airbnb-inspired Spring Boot 3.4 & Java 21 reservation backend with 39 REST APIs, JWT access/refresh authentication, and role-based access control (Guest, Hotel Manager, Super Admin).',
      'Implements composable dynamic pricing via Strategy and Decorator patterns (Base, Surge, Occupancy, Urgency, Holiday), transactional room reservations with pessimistic database locking, and Flyway versioned migrations on PostgreSQL 16.',
      'Integrates Stripe Checkout, signed webhooks, per-attempt idempotent refunds with inventory restoration, multi-stage Docker & Compose, plus a designed AWS EC2, Nginx, and GitHub Actions CI/CD deployment architecture.',
    ],
    links: [{ label: 'GitHub Repository', url: 'https://github.com/swapnanilC/Hotel-Booking-App' }],
  },
  {
    code: 'CHAPTER IV',
    title: 'Social Media Microservices',
    body: [
      'A distributed social media backend built with 6 Spring Boot 3.5 services: API Gateway, User, Posts, Connection, Uploader, and Notification.',
      'Combines Spring Cloud Gateway, JWT authentication, synchronous OpenFeign calls, and asynchronous Apache Kafka (KRaft) event topics with database-per-service persistence across PostgreSQL 16 and Neo4j 4.4.',
      'Containerized via Jib and Docker Compose (10 containers) with Kubernetes StatefulSet manifests for local cluster orchestration.',
    ],
    links: [{ label: 'GitHub Repository', url: 'https://github.com/swapnanilC/Social-media-microservices' }],
  },
  {
    code: 'CHAPTER V',
    title: 'Talk To Past Self (Under Active Development)',
    body: [
      'A Generative AI long-term memory assistant built with Java 21, Spring Boot, LangChain4j, Google Gemini, PostgreSQL, and pgvector (vector(3072)).',
      'Combines dual RAG retrieval over past conversations and extracted structured memories (GOAL, PREFERENCE, FACT, DECISION, PLAN) with configurable semantic similarity thresholds and duplicate prevention.',
    ],
    links: [{ label: 'GitHub Repository', url: 'https://github.com/swapnanilC/Talk-To-Past-Self' }],
  },
  {
    code: 'CHAPTER VI',
    title: 'Other Projects',
    body: [
      'Arogya Jal — IoT water quality monitoring platform combining ESP32 pH sensor ingestion, ASHA worker field reporting, server-side 30-day WQI calculations, and hierarchical dashboards (React, TypeScript, Node.js, Express, Supabase, PostgreSQL).',
      'PDF AI Chatbot (MY-CHAT-BOT) — Offline document-grounded RAG assistant using Streamlit, LangChain, FAISS, HuggingFace MiniLM embeddings, and local TinyLLaMA via Ollama.',
      'Movie Recommendation System — Explainable user-based collaborative filtering with Pearson correlation using Python, NumPy, Pandas, and Matplotlib.',
      'Churn Prediction — Customer churn predictive modeling with Python, saved model, and preprocessing artifacts.',
      'COS THETA Website — Official responsive frontend website for the band COS THETA built with HTML, CSS, and JavaScript.',
    ],
    links: [
      { label: 'Arogya Jal', url: 'https://github.com/swapnanilC/Arogya-Jal' },
      { label: 'PDF AI Chatbot', url: 'https://github.com/swapnanilC/MY-CHAT-BOT' },
      { label: 'Movie Recommender', url: 'https://github.com/swapnanilC/Movie-Recommendation-System' },
      { label: 'Churn Prediction', url: 'https://github.com/swapnanilC/CHURN-PREDICTION' },
      { label: 'COS THETA', url: 'https://github.com/swapnanilC/COS-THETA' },
    ],
  },
  {
    code: 'CHAPTER VII',
    title: 'Professional Experiences',
    body: [
      'VECC, Kolkata — Intern (August–September 2026): Dynamic malware analysis using Cuckoo Sandbox in an isolated environment.',
      'India Space Academy — Remote Sensing & GIS Intern (May–July 2026): Drought severity assessment using Vegetation Condition Index (VCI) and urban heat island analysis using Land Surface Temperature (LST) and built-up density with Python and Google Earth Engine.',
    ],
  },
  {
    code: 'CHAPTER VIII',
    title: 'Leadership & Achievements',
    body: [
      'Non-Tech Head — RCCTechz.',
      'Class Representative — B.Tech CSE.',
      'Finalist — BuildIt Hackathon, ACM Student Chapter, RCCIIT.',
    ],
  },
  {
    code: 'CHAPTER IX',
    title: 'Beyond the Keyboard',
    body: [
      'Lead Vocalist for the band COS THETA, bringing stage presence and collaborative musicianship beyond engineering.',
      'Trained and passionate in Indian Classical Music and Light Music, alongside reading books on technology and self-improvement.',
    ],
  },
  {
    code: 'CHAPTER X',
    title: 'Certifications',
    body: [
      'Programming in Java — NPTEL.',
      'Computing Using Python — MeitY, Government of India.',
      'Generative AI for Beginners: Build AI Chatbot.',
      'Remote Sensing & GIS Using Python — India Space Academy.',
    ],
  },
  {
    code: 'EPILOGUE',
    title: 'The Story Continues',
    body: [
      'I believe that learning never really ends. Every project teaches something new, every challenge opens another door, and every experience adds another page to the story.',
      'I am Swapnanil Chakraborty — a learner, a developer, and someone who enjoys turning curiosity into something meaningful.',
      'This book is still being written.',
    ],
    links: [
      { label: 'GitHub (@swapnanilC)', url: 'https://github.com/swapnanilC' },
      { label: 'LinkedIn Profile', url: 'https://www.linkedin.com/in/swapnanil-chakraborty-bb13273a6/' },
    ],
  },
];
