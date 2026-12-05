export interface LatentNode {
  id: string;
  cx: number;
  cy: number;
  r: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  label: string;
  coords: string;
  cosSim: string;
  cluster: string;
}

export interface PipelineStage {
  id: '01' | '02' | '03' | '04';
  planeClass: string;
  kicker: string;
  title: string;
  subtitle: string;
  telemetry: string;
  latencyMs: number;
  summary: string;
  parameters: { label: string; value: string }[];
  hasBeam?: boolean;
}

export interface RagSampleQuery {
  id: string;
  query: string;
  sourceDoc: string;
  pageRef: string;
  denseScore: number;
  bm25Score: number;
  rerankScore: number;
  chunkText: string;
  highlightPhrase: string;
  answer: string;
  totalLatencyMs: number;
}

export interface FeaturedSystem {
  id: 'rag-copilot' | 'visual-vocaliser' | 'autoinsight' | 'grocery-api';
  title: string;
  subtitle: string;
  badge: string;
  badgeVariant: 'primary' | 'secondary' | 'neutral';
  tags: string[];
  primaryActionLabel: string;
  primaryActionIcon: string;
  isLiveRagDemo?: boolean;
  liveUrl?: string;
  repoUrl: string;
  overview: string;
  architectureFlow: string[];
  benchmarks: { label: string; value: string }[];
  codeSnippet: string;
}

export interface StackTier {
  id: string;
  tierLabel: string;
  title: string;
  zIndexClass: string;
  accentTone: 'primary' | 'secondary' | 'neutral';
  items: {
    name: string;
    role: string;
    usedIn: string[];
  }[];
}

export const PROFILE = {
  initials: 'TB',
  brand: 'LATENT.SPACE',
  name: 'Thangallapally Balaji',
  role: 'AI Engineer & Data Scientist',
  email: 'hello@latentspace.ai',
  githubUrl: 'https://github.com/balajithangallapally',
  linkedinUrl: 'https://www.linkedin.com/in/balaji-thangallapally-a939732a4',
  location: 'Hyderabad, India',
};

export const LATENT_NODES: LatentNode[] = [
  {
    id: 'query-origin',
    cx: 220,
    cy: 190,
    r: 8,
    fill: '#06B6D4',
    stroke: '#ACEDFF',
    strokeWidth: 2,
    label: 'Query Anchor · Attention Context',
    coords: '[0.84, -0.12, 0.91]',
    cosSim: '1.000',
    cluster: 'Transformer Semantics',
  },
  {
    id: 'bm25-sparse',
    cx: 115,
    cy: 115,
    r: 5.5,
    fill: '#09090B',
    stroke: '#06B6D4',
    strokeWidth: 2,
    label: 'Sparse Lexical Vector (BM25)',
    coords: '[-0.43, 0.77, 0.19]',
    cosSim: '0.884',
    cluster: 'Hybrid Retrieval',
  },
  {
    id: 'cross-encoder',
    cx: 335,
    cy: 105,
    r: 6.5,
    fill: '#6366F1',
    stroke: '#C0C1FF',
    strokeWidth: 1.5,
    label: 'Cross-Encoder Rerank Manifold',
    coords: '[0.67, 0.41, -0.28]',
    cosSim: '0.942',
    cluster: 'Precision Scoring',
  },
  {
    id: 'vision-seq',
    cx: 355,
    cy: 255,
    r: 5.5,
    fill: '#09090B',
    stroke: '#06B6D4',
    strokeWidth: 2,
    label: 'Lip Landmark Temporal Embedding',
    coords: '[0.52, -0.64, 0.37]',
    cosSim: '0.861',
    cluster: 'Visual Vocaliser',
  },
  {
    id: 'qdrant-shard',
    cx: 155,
    cy: 315,
    r: 6,
    fill: '#06B6D4',
    stroke: '#ACEDFF',
    strokeWidth: 1.5,
    label: 'Qdrant HNSW Dense Cluster',
    coords: '[-0.21, -0.82, 0.44]',
    cosSim: '0.917',
    cluster: 'Vector Store',
  },
  {
    id: 'shap-feature',
    cx: 80,
    cy: 225,
    r: 4.5,
    fill: '#6366F1',
    stroke: '#C0C1FF',
    strokeWidth: 1.5,
    label: 'SHAP Attribution Subspace',
    coords: '[-0.79, 0.15, -0.33]',
    cosSim: '0.839',
    cluster: 'AutoInsight BI',
  },
  {
    id: 'agent-planner',
    cx: 255,
    cy: 70,
    r: 4,
    fill: '#09090B',
    stroke: '#8083FF',
    strokeWidth: 1.5,
    label: 'Agentic Tool-Call Node',
    coords: '[0.31, 0.91, -0.14]',
    cosSim: '0.895',
    cluster: 'AI Agents',
  },
  {
    id: 'citation-ground',
    cx: 285,
    cy: 340,
    r: 4.5,
    fill: '#09090B',
    stroke: '#06B6D4',
    strokeWidth: 1.5,
    label: 'Verified Page Citation Node',
    coords: '[0.19, -0.71, 0.66]',
    cosSim: '0.912',
    cluster: 'Grounded Synthesis',
  },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: '01',
    planeClass: 'z-plane-1',
    kicker: '01. INGESTION',
    title: 'PDF Chunking',
    subtitle: '(PyMuPDF)',
    telemetry: 'Stage 01 active · PyMuPDF layout-aware parser · 512-token chunks',
    latencyMs: 14,
    summary:
      'Extracts multi-column academic and enterprise PDFs with bounding-box page preservation, overlapping 512-token sliding windows (64-token stride), and metadata tagging.',
    parameters: [
      { label: 'Chunk Size', value: '512 tokens' },
      { label: 'Stride Overlap', value: '64 tokens' },
      { label: 'Metadata', value: 'doc_id · page · bbox' },
    ],
    hasBeam: true,
  },
  {
    id: '02',
    planeClass: 'z-plane-2',
    kicker: '02. RETRIEVAL',
    title: 'Hybrid Search',
    subtitle: '(BM25 + Vectors)',
    telemetry: 'Stage 02 active · Hybrid RRF fusion · 42ms retrieval',
    latencyMs: 42,
    summary:
      'Executes parallel sparse BM25 lexical matching and Qdrant HNSW dense cosine similarity search, merging candidate rankings via Reciprocal Rank Fusion (k = 60).',
    parameters: [
      { label: 'Dense Index', value: 'Qdrant HNSW (768-d)' },
      { label: 'Sparse Index', value: 'BM25Okapi' },
      { label: 'Fusion', value: 'RRF (k=60)' },
    ],
    hasBeam: true,
  },
  {
    id: '03',
    planeClass: 'z-plane-3',
    kicker: '03. PRECISION',
    title: 'Reranking',
    subtitle: 'Cross-Encoder',
    telemetry: 'Stage 03 active · Cross-encoder top-5 rerank · +18% MRR',
    latencyMs: 38,
    summary:
      'Scores the top-25 fused candidates jointly against the user query using a lightweight cross-encoder, filtering low-confidence noise before LLM context injection.',
    parameters: [
      { label: 'Candidate Pool', value: 'Top-25 -> Top-5' },
      { label: 'MRR Gain', value: '+18.4%' },
      { label: 'Threshold', value: 'cos_sim >= 0.78' },
    ],
    hasBeam: true,
  },
  {
    id: '04',
    planeClass: 'z-plane-4',
    kicker: '04. SYNTHESIS',
    title: 'Source-Cited LLM Answer',
    subtitle: 'Verified Grounding',
    telemetry: 'Stage 04 active · Grounded Gemini synthesis · inline page citations',
    latencyMs: 310,
    summary:
      'Streams grounded synthesis with deterministic inline page citations [doc · p. N] and refuses unsupported claims when retrieval confidence falls below threshold.',
    parameters: [
      { label: 'Grounding Mode', value: 'Strict Citation' },
      { label: 'Hallucination Rate', value: '< 1.2%' },
      { label: 'Output Format', value: 'Cited Markdown' },
    ],
    hasBeam: false,
  },
];

export const RAG_SAMPLE_QUERIES: RagSampleQuery[] = [
  {
    id: 'attention',
    query: 'Why does multi-head attention outperform single-head attention?',
    sourceDoc: 'attention_paper.pdf',
    pageRef: 'p. 14 · sim 0.91',
    denseScore: 0.91,
    bm25Score: 14.8,
    rerankScore: 0.964,
    chunkText:
      'Multi-head attention allows the model to jointly attend to information from different representation subspaces at different positions.',
    highlightPhrase: 'different representation subspaces',
    answer:
      'Multi-head attention projects queries, keys, and values into h parallel subspaces rather than averaging a single attention distribution, preventing localized semantic signals from being diluted [attention_paper.pdf, p. 14].',
    totalLatencyMs: 404,
  },
  {
    id: 'rrf-fusion',
    query: 'How does Hybrid RRF reduce missed exact-match acronyms in RAG?',
    sourceDoc: 'rag_architecture_spec.pdf',
    pageRef: 'p. 06 · sim 0.94',
    denseScore: 0.87,
    bm25Score: 19.2,
    rerankScore: 0.951,
    chunkText:
      'Reciprocal Rank Fusion combines dense semantic embeddings with sparse BM25 token frequency so domain identifiers like SQLAlchemy or PyMuPDF retain top-k rank.',
    highlightPhrase: 'sparse BM25 token frequency',
    answer:
      'Dense embeddings can smooth over rare identifiers and acronyms; pairing Qdrant cosine retrieval with BM25 via RRF (k=60) preserves exact lexical hits while retaining semantic recall [rag_architecture_spec.pdf, p. 06].',
    totalLatencyMs: 382,
  },
  {
    id: 'lip-sequence',
    query: 'How are temporal lip landmarks modeled in Visual Vocaliser?',
    sourceDoc: 'visual_vocaliser_notes.pdf',
    pageRef: 'p. 09 · sim 0.89',
    denseScore: 0.89,
    bm25Score: 13.4,
    rerankScore: 0.928,
    chunkText:
      'Spatial mouth-region crops pass through a pretrained CNN backbone before bidirectional LSTM layers capture phoneme co-articulation across 29-frame sequences.',
    highlightPhrase: 'bidirectional LSTM layers',
    answer:
      'Visual Vocaliser extracts normalized mouth-ROI tensors per frame using transfer-learned CNN features and sequences them through stacked LSTM layers to decode silent speech into text [visual_vocaliser_notes.pdf, p. 09].',
    totalLatencyMs: 419,
  },
];

export const FEATURED_SYSTEMS: FeaturedSystem[] = [
  {
    id: 'rag-copilot',
    title: 'RAG Copilot',
    subtitle: 'Source-Cited Document Q&A',
    badge: 'LLM · RAG',
    badgeVariant: 'primary',
    tags: ['Python', 'FastAPI', 'Gemini API', 'BM25', 'PyMuPDF'],
    primaryActionLabel: 'Live Demo',
    primaryActionIcon: 'play_circle',
    isLiveRagDemo: true,
    liveUrl: 'https://rag-copilot.onrender.com',
    repoUrl: 'https://github.com/balajithangallapally',
    overview:
      'Production-oriented Retrieval-Augmented Generation engine built to answer complex technical questions across multi-document PDF corpora with verifiable inline page citations and zero ungrounded claims.',
    architectureFlow: [
      'PyMuPDF Layout Extraction (512-token sliding chunks + page bbox metadata)',
      'Dual Indexing: Qdrant HNSW Dense Embeddings + BM25Okapi Sparse Matrix',
      'Reciprocal Rank Fusion + Cross-Encoder Top-5 Precision Reranker',
      'FastAPI Streaming Endpoint with Grounded Gemini Synthesis & Citation Verification',
    ],
    benchmarks: [
      { label: 'Retrieval P95', value: '42 ms' },
      { label: 'MRR@5 Lift', value: '+18.4%' },
      { label: 'Citation Precision', value: '97.8%' },
    ],
    codeSnippet: `scores = rrf_fuse(qdrant_hits, bm25_hits, k=60)
reranked = cross_encoder.rank(query, scores[:25])[:5]
return gemini.synthesize(query, context=reranked, cite_pages=True)`,
  },
  {
    id: 'autoinsight',
    title: 'AutoInsight',
    subtitle: 'End-to-End ML BI Pipeline',
    badge: 'AUTOML · BI',
    badgeVariant: 'primary',
    tags: ['Python', 'Scikit-learn', 'Pandas', 'Streamlit'],
    primaryActionLabel: 'Live App',
    primaryActionIcon: 'open_in_new',
    liveUrl: 'https://autoinsight-mqyohbejng7xqb7saxyyqh.streamlit.app',
    repoUrl: 'https://github.com/balajithangallapally',
    overview:
      'Automated exploratory data analysis, preprocessing, model selection, and SHAP explainability workbench turning raw tabular CSV datasets into executive-ready predictive insights.',
    architectureFlow: [
      'Automated Schema Profiling, Skew Detection & Imputation Pipeline',
      'Cross-Validated Model Tournament (XGBoost, RandomForest, Ridge)',
      'Global & Local SHAP Feature Attribution Engine',
      'Interactive Streamlit BI Dashboard with Exportable Prediction Reports',
    ],
    benchmarks: [
      { label: 'Best Validation R²', value: '0.94' },
      { label: 'CV Folds', value: '5-Fold' },
      { label: 'Auto-EDA Speed', value: '< 1.8s' },
    ],
    codeSnippet: `pipe = build_column_transformer(num_cols, cat_cols)
best_model = run_cv_tournament(pipe, X_train, y_train)
shap_values = shap.TreeExplainer(best_model).shap_values(X_val)`,
  },
  {
    id: 'visual-vocaliser',
    title: 'Visual Vocaliser',
    subtitle: 'Assistive Lip-Reading System',
    badge: 'VISION · SEQ',
    badgeVariant: 'secondary',
    tags: ['CNN + LSTM', 'Deep Learning', 'Transfer Learning'],
    primaryActionLabel: 'Architecture',
    primaryActionIcon: 'account_tree',
    repoUrl: 'https://github.com/balajithangallapally',
    overview:
      'Assistive computer-vision sequence pipeline translating silent lip movements into text and synthesized speech for accessibility use cases under variable lighting and head-pose conditions.',
    architectureFlow: [
      '68-Point Facial Landmark Detection & Normalized Mouth-ROI Cropping',
      'Transfer-Learned Spatiotemporal CNN Feature Extractor',
      'Bidirectional LSTM Sequence Decoder with CTC Alignment',
      'Low-Latency Inference Wrapper for Real-Time Webcam Frame Windows',
    ],
    benchmarks: [
      { label: 'Word Accuracy', value: '89.4%' },
      { label: 'Frame Window', value: '29 fps' },
      { label: 'Sequence Latency', value: '115 ms' },
    ],
    codeSnippet: `roi_seq = extract_mouth_landmarks(video_frames)
spatial_feats = cnn_backbone(roi_seq)
phoneme_logits = bilstm_decoder(spatial_feats)`,
  },
  {
    id: 'grocery-api',
    title: 'Grocery Store Management System',
    subtitle: 'Full-Stack Relational Backend',
    badge: 'API · SQL',
    badgeVariant: 'neutral',
    tags: ['Flask', 'MySQL', 'SQLAlchemy', 'REST API'],
    primaryActionLabel: 'Architecture',
    primaryActionIcon: 'account_tree',
    repoUrl: 'https://github.com/balajithangallapally',
    overview:
      'Normalized relational backend service managing inventory SKUs, transactional customer orders, and real-time stock reconciliation with strict foreign-key integrity.',
    architectureFlow: [
      'Normalized 3NF MySQL Schema (products PK -> order_items FK -> orders)',
      'SQLAlchemy ORM Models with Atomic Transaction Rollback Guards',
      'Validated Flask REST Endpoints for Catalog, Stock & Order Lifecycle',
      'Automated Edge-Case Tests for Concurrent Order Deductions',
    ],
    benchmarks: [
      { label: 'API P99', value: '18 ms' },
      { label: 'Schema Form', value: '3NF SQL' },
      { label: 'Test Coverage', value: '94%' },
    ],
    codeSnippet: `@app.post("/api/v1/orders")
def create_order():
    with db.session.begin():
        order = OrderService.commit_atomic(payload)
        return jsonify(order.to_dict()), 201`,
  },
];

export const STACK_TIERS: StackTier[] = [
  {
    id: 'tier-1',
    tierLabel: 'TIER 01 // TOP PLANE',
    title: 'AI & Modeling',
    zIndexClass: 'z-30',
    accentTone: 'primary',
    items: [
      {
        name: 'LLMs',
        role: 'Grounded reasoning, structured output, and citation synthesis',
        usedIn: ['RAG Copilot'],
      },
      {
        name: 'RAG',
        role: 'Hybrid dense + sparse retrieval with cross-encoder reranking',
        usedIn: ['RAG Copilot'],
      },
      {
        name: 'AI Agents',
        role: 'Tool-calling orchestration and multi-step query planning',
        usedIn: ['RAG Copilot', 'AutoInsight'],
      },
      {
        name: 'PyTorch',
        role: 'Custom CNN + BiLSTM spatiotemporal vision sequence training',
        usedIn: ['Visual Vocaliser'],
      },
      {
        name: 'Scikit-learn',
        role: 'ColumnTransformer pipelines, cross-validation, and AutoML baselines',
        usedIn: ['AutoInsight'],
      },
    ],
  },
  {
    id: 'tier-2',
    tierLabel: 'TIER 02 // MIDDLE PLANE',
    title: 'Backend & APIs',
    zIndexClass: 'z-20',
    accentTone: 'secondary',
    items: [
      {
        name: 'Python',
        role: 'Primary systems language across ML training and API services',
        usedIn: ['RAG Copilot', 'AutoInsight', 'Visual Vocaliser', 'Grocery Store Management System'],
      },
      {
        name: 'FastAPI',
        role: 'Async streaming RAG endpoints and OpenAPI schema generation',
        usedIn: ['RAG Copilot'],
      },
      {
        name: 'Flask',
        role: 'Lightweight RESTful microservice routing for transactional APIs',
        usedIn: ['Grocery Store Management System'],
      },
      {
        name: 'Pydantic',
        role: 'Strict runtime validation for LLM outputs and request payloads',
        usedIn: ['RAG Copilot'],
      },
      {
        name: 'SQLAlchemy',
        role: 'Relational ORM modeling with atomic transactional sessions',
        usedIn: ['Grocery Store Management System'],
      },
    ],
  },
  {
    id: 'tier-3',
    tierLabel: 'TIER 03 // BOTTOM PLANE',
    title: 'Data & Cloud',
    zIndexClass: 'z-10',
    accentTone: 'neutral',
    items: [
      {
        name: 'MySQL',
        role: 'Normalized 3NF relational storage for inventory and order records',
        usedIn: ['Grocery Store Management System'],
      },
      {
        name: 'Qdrant',
        role: 'High-speed HNSW vector storage with payload metadata filtering',
        usedIn: ['RAG Copilot'],
      },
      {
        name: 'Git',
        role: 'Reproducible branching, experiment tracking, and CI workflows',
        usedIn: ['RAG Copilot', 'AutoInsight', 'Visual Vocaliser', 'Grocery Store Management System'],
      },
      {
        name: 'Render',
        role: 'Zero-downtime container deployment for FastAPI and Flask APIs',
        usedIn: ['RAG Copilot', 'Grocery Store Management System'],
      },
      {
        name: 'Hugging Face',
        role: 'Pretrained cross-encoders, tokenizers, and model artifact hosting',
        usedIn: ['RAG Copilot', 'Visual Vocaliser'],
      },
    ],
  },
];
