import type { RepoFile } from './types';

export const META_REPO_FILES: RepoFile[] = [
  {
    path: '.env.example',
    language: 'text',
    summary: 'Environment configuration for database, decay hyperparameters, and optional LLM classifier hook.',
    content: `# Database connection (SQLite default for local dev; PostgreSQL for production)
DATABASE_URL=sqlite:///./behavior_engine.db
# DATABASE_URL=postgresql+psycopg://user:password@localhost:5432/behavior_engine

# Dynamical Systems Hyperparameters
ALPHA_SHORT=0.35
ALPHA_BASE=0.05
DRIFT_WINDOW=4
LAPLACE_LAMBDA=1.0

# Optional LLM Semantic Enrichment Hook (runs offline deterministically if unset)
LLM_PROVIDER=none
LLM_API_KEY=
LLM_MODEL=
`,
  },
  {
    path: '.gitignore',
    language: 'text',
    summary: 'Standard Python, SQLite, and virtual environment ignores.',
    content: `__pycache__/
*.py[cod]
*$py.class
.venv/
venv/
.pytest_cache/
*.db
*.sqlite3
.env
dist/
build/
*.egg-info/
`,
  },
  {
    path: 'pyproject.toml',
    language: 'toml',
    summary: 'PEP 621 project metadata, runtime dependencies, CLI entry point, and pytest configuration.',
    content: `[build-system]
requires = ["setuptools>=69.0", "wheel"]
build-backend = "setuptools.build_meta"

[project]
name = "behavior-engine"
version = "0.1.0"
description = "Computational behavioral analysis, dynamical 5D state-vector modeling, and Markov reaction-policy engine."
readme = "README.md"
requires-python = ">=3.11"
dependencies = [
  "numpy>=1.26.0",
  "scipy>=1.12.0",
  "pandas>=2.2.0",
  "scikit-learn>=1.4.0",
  "pydantic>=2.6.0",
  "pydantic-settings>=2.2.0",
  "sqlalchemy>=2.0.28",
  "fastapi>=0.110.0",
  "uvicorn[standard]>=0.28.0",
  "rich>=13.7.0",
]

[project.optional-dependencies]
embeddings = ["sentence-transformers>=2.6.0"]
postgres = ["psycopg[binary]>=3.1.0"]
dev = ["pytest>=8.1.0", "httpx>=0.27.0"]

[project.scripts]
behavior-engine = "behavior_engine.interfaces.cli:main"

[tool.setuptools.packages.find]
where = ["src"]

[tool.pytest.ini_options]
pythonpath = ["src"]
testpaths = ["tests"]
`,
  },
  {
    path: 'README.md',
    language: 'markdown',
    summary: 'Architecture overview, installation, CLI demo instructions, and API usage.',
    content: `# BehaviorEngine

Computational behavioral analysis and reaction-recommendation engine. Converts conversational telemetry into 5-dimensional mathematical state vectors, separates short-term mood shifts from long-term personality baselines via dual-EMA filtering, learns action-conditioned Markov transition matrices, and computes optimal reaction policies.

## Data Flow

\`ingestion/\` parses WhatsApp \`.txt\`, JSON exports, or live messages into normalized \`MessageEvent\` records, which \`extractors/\` convert into temporal, 9-category LIWC linguistic, effort, and semantic features. \`engine/\` synthesizes the 5D state vector $O_t \\in [-1, 1]^5$, updates dual-EMA states ($S_t^{\\text{short}}, S_t^{\\text{base}}$), classifies behavioral archetypes via cosine similarity, updates Laplace-smoothed transitions $P(s' \\mid s, a)$, and optimizes expected policy utility $Q(s, a)$ while \`storage/\` persists snapshots and \`interfaces/\` exposes FastAPI + Rich CLI surfaces.

## Quickstart

\`\`\`bash
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
pytest
python -m behavior_engine.interfaces.cli demo
\`\`\`

Analyze a WhatsApp \`.txt\` export:

\`\`\`bash
python -m behavior_engine.interfaces.cli analyze-whatsapp chat.txt --self-name "Alex" --context work --goal de_escalate
\`\`\`

Run the FastAPI server:

\`\`\`bash
uvicorn behavior_engine.interfaces.api:app --reload --port 8000
\`\`\`
`,
  },
  {
    path: 'docs/MATH_SPEC.md',
    language: 'markdown',
    summary: 'Formal mathematical specification of the 5D state vector, LSM, dual-EMA drift, Markov transitions, and policy optimization.',
    content: `# BehaviorEngine Mathematical Specification

## 1. Multi-Dimensional Instantaneous Observation Vector ($O_t$)

Every incoming message $m_t$ from participant $u$ in context $c \\in \\{\\text{casual}, \\text{work}, \\text{conflict}, \\text{deep}\\}$ maps to:

$$O_t = [v_t,\\; a_t,\\; e_t,\\; d_t,\\; \\tau_t]^T \\in [-1, 1]^5$$

1. **Valence ($v_t$)**: Negation-aware, intensifier-weighted lexicon polarity combined with emoji polarity, compressed via $\\tanh(\\cdot)$ onto $[-1, 1]$.
2. **Arousal ($a_t$)**: Weighted combination of exclamation density, uppercase variance ratio, semantic urgency intensity, and 10-minute burstiness $B_t$.
3. **Engagement ($e_t$)**:
   $$e_t = \\operatorname{clip}\\left(0.50 \\tanh\\!\\left(1.4\\left(\\frac{L_t}{\\bar{L}_{\\text{base}}} - 1\\right)\\right) + 0.25\\, q_{\\text{recip}} - 0.25\\,\\frac{z_{\\Delta t}}{2.2},\\; -1,\\; 1\\right)$$
   where $z_{\\Delta t}$ is the log-transformed response latency z-score.
4. **Directness ($d_t$)**: Penalizes hedging tokens and multi-word hedge phrases while rewarding imperative/declarative clarity.
5. **Trust / Rapport ($\\tau_t$)**: Derived from 9-category LIWC Language Style Matching (LSM):
   $$\\text{LSM}_k(u_1, u_2) = 1 - \\frac{|f_{1,k} - f_{2,k}|}{f_{1,k} + f_{2,k} + \\epsilon}, \\qquad \\text{LSM} = \\frac{1}{9}\\sum_{k=1}^{9} \\text{LSM}_k$$
   mapped from $[0, 1] \\to [-1, 1]$ via $2\\cdot\\text{LSM} - 1$ and combined with self-disclosure markers.

## 2. Dual-EMA Filtering & Behavioral Drift

Maintain two coupled exponential moving averages per participant per context:

$$S_t^{\\text{short}} = \\alpha_{\\text{short}} O_t + (1 - \\alpha_{\\text{short}}) S_{t-1}^{\\text{short}}, \\qquad \\alpha_{\\text{short}} = 0.35$$
$$S_t^{\\text{base}} = \\alpha_{\\text{base}} O_t + (1 - \\alpha_{\\text{base}}) S_{t-1}^{\\text{base}}, \\qquad \\alpha_{\\text{base}} = 0.05$$

- **Mood Anomaly Vector**: $\\Delta_{\\text{anomaly}} = S_t^{\\text{short}} - S_t^{\\text{base}}$
- **Behavioral Drift Velocity ($\\dot{S}_t$)**: First-order ordinary least-squares slope over sliding window $W$ on $S_{t-W+1:t}^{\\text{short}}$:
  $$\\dot{S}_t = \\frac{\\sum_{i=0}^{W-1} (i - \\bar{i})(S_{t-W+1+i}^{\\text{short}} - \\bar{S})}{\\sum_{i=0}^{W-1} (i - \\bar{i})^2}$$

## 3. Archetype Discretization & Action-Conditioned Markov Matrix

Continuous state $S_t^{\\text{short}}$ is discretized into $K=5$ behavioral archetypes $\\mathcal{S}$ via maximum cosine similarity against unit-scaled archetype centroids $\\mu_k$:

$$s_t = \\arg\\max_{k \\in \\mathcal{S}} \\frac{S_t^{\\text{short}} \\cdot \\mu_k}{\\|S_t^{\\text{short}}\\|_2 \\|\\mu_k\\|_2}$$

Empirical transitions $N(s, a, s')$ conditioned on user strategy $a \\in \\mathcal{A}$ yield Laplace-smoothed probabilities:

$$P(s' \\mid s, a) = \\frac{N_0(s, a, s') + N(s, a, s') + \\lambda}{\\sum_{s'' \\in \\mathcal{S}} \\left(N_0(s, a, s'') + N(s, a, s'') + \\lambda\\right)}$$

## 4. Optimal Reaction Policy ($\\pi(S_t)$)

Given goal-dependent terminal reward vector $R(s')$, expected action utility is:

$$Q(s, a) = \\sum_{s' \\in \\mathcal{S}} P(s' \\mid s, a)\\, R(s')$$

The policy emits $a^* = \\arg\\max_{a \\in \\mathcal{A}} Q(s, a)$ alongside softmax confidence and concrete tactical constraints.
`,
  },
  {
    path: 'migrations/001_init.sql',
    language: 'sql',
    summary: 'PostgreSQL / SQLite compatible schema with time-series indexing for state snapshots and transition matrices.',
    content: `-- BehaviorEngine Initial Schema (SQLite & PostgreSQL compatible)

CREATE TABLE IF NOT EXISTS participants (
    id VARCHAR(64) PRIMARY KEY,
    display_name VARCHAR(128) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS conversations (
    id VARCHAR(64) PRIMARY KEY,
    participant_id VARCHAR(64) NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
    context_tag VARCHAR(32) NOT NULL CHECK (context_tag IN ('casual', 'work', 'conflict', 'deep')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS messages (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_role VARCHAR(16) NOT NULL CHECK (sender_role IN ('self', 'other')),
    sender_name VARCHAR(128) NOT NULL,
    sent_at TIMESTAMP NOT NULL,
    body TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_messages_conv_time ON messages (conversation_id, sent_at);

CREATE TABLE IF NOT EXISTS state_snapshots (
    id SERIAL PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    message_id VARCHAR(64) NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    recorded_at TIMESTAMP NOT NULL,
    obs_vector JSON NOT NULL,
    short_term_vector JSON NOT NULL,
    baseline_vector JSON NOT NULL,
    drift_vector JSON NOT NULL,
    archetype VARCHAR(48) NOT NULL,
    lsm_score FLOAT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_snapshots_conv_time ON state_snapshots (conversation_id, recorded_at);

CREATE TABLE IF NOT EXISTS transition_counts (
    conversation_id VARCHAR(64) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    from_archetype VARCHAR(48) NOT NULL,
    action_strategy VARCHAR(48) NOT NULL,
    to_archetype VARCHAR(48) NOT NULL,
    count_value INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (conversation_id, from_archetype, action_strategy, to_archetype)
);
`,
  },
];
