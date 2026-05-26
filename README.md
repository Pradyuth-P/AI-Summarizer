# AI Content Summarizer

AI Content Summarizer is a production-ready, full-stack application that processes document uploads of multiple formats (**TXT, PDF, DOCX**) and outputs structured AI summaries, context explanations, sentiment analysis, classification topics, keywords, and action items using **OpenAI, Gemini, or Claude** with automatic fallback mechanisms.

---

## Key Features
- **Multi-Format Processing**: Native text parser for TXT, `pdf-parse` for PDF, and `mammoth` for DOCX files.
- **Large Document Chunking**: Handles files up to **100 MB** by dividing texts exceeding token constraints into overlapping segments (Map-Reduce method).
- **Multi-Engine AI Layer**: Interfaces with OpenAI, Google Gemini, and Anthropic Claude. Features dynamic switching and OpenAI $\rightarrow$ Gemini $\rightarrow$ Claude fallback.
- **Rich Interactive Analytics**: Dashboard with usage metrics and responsive SVG analytical charts.
- **Client-Side Key Overrides**: Custom API keys can be saved in local storage to test integrations immediately.
- **Document Management**: Search, filter, preview extracted texts, copy outputs, and delete logs with local cleanup.
- **Multi-Format Exports**: Download reports as TXT, Word-compatible DOCX, or print clean PDFs.
- **Premium User Experience**: Styled in light or slate dark mode with fluid CSS transitions and micro-animations.

---

## Folder Architecture
```
AI-Summarizer/
├── docker-compose.yml       # Coordinates MongoDB, Node backend, and Vite frontend containers
├── .env.example             # Template for configuration parameters
├── README.md                # System run guide and manual
├── backend/                 # Node.js + Express.js API server
│   ├── config/              # Mongoose MongoDB connection
│   ├── controllers/         # User auth, uploads, and AI summary handlers
│   ├── middleware/          # Security, token checking, rate limiting, and uploads
│   ├── models/              # User, Document, Summary, and History schemas
│   ├── parsers/             # TXT, PDF, and DOCX document text extractors
│   ├── routes/              # Express endpoint triggers
│   ├── services/            # AI Abstraction layer (OpenAI/Gemini/Claude callers)
│   ├── utils/               # Natural-boundary character splitter
│   └── uploads/             # Temp disk storage for uploaded documents
└── frontend/                # React.js + Vite + TailwindCSS SPA
    ├── src/
        ├── context/         # Auth and Theme provider states
        ├── components/      # UI Shell Layout and upload drag-and-drop
        └── pages/           # Dashboard, Upload, Result, History, and Settings views
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+) and `npm`
- [MongoDB](https://www.mongodb.com/) (running locally on port 27017 or connection string)
- *Optional*: [Docker Desktop](https://www.docker.com/) for containerized deployment

---

### Option 1: Running Locally (Recommended for Development)

#### 1. Setup Backend
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Copy the environment template:
   ```bash
   cp .env.example .env   # On Windows PowerShell: copy .env.example .env
   ```
3. Open the `.env` file and insert at least one AI API key (e.g., `GEMINI_API_KEY` or `OPENAI_API_KEY`).
4. Install dependencies:
   ```bash
   npm install
   ```
5. Run in development mode:
   ```bash
   npm run dev
   ```
   The backend server will launch on `http://localhost:5000`.

#### 2. Setup Frontend
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Run in development mode:
   ```bash
   npm run dev
   ```
   The client application will launch on `http://localhost:5173`. Open this URL in your web browser.

---

### Option 2: Running with Docker Compose
To run the entire ecosystem (MongoDB, backend server, frontend client) in containerized mode:

1. In the project root, open `docker-compose.yml` to check environment settings.
2. Build and launch containers:
   ```bash
   docker-compose up --build
   ```
3. The Vite frontend will be available at `http://localhost:5173`, the Express API at `http://localhost:5000`, and MongoDB at `mongodb://localhost:27017`.

---

## API Endpoints Guide

| HTTP Method | Route | Authentication | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Public | Register a username and email. Returns JWT. |
| **POST** | `/api/auth/login` | Public | Authenticate email and password. Returns JWT. |
| **GET** | `/api/auth/me` | Private (JWT) | Fetch profile details of logged-in user. |
| **PUT** | `/api/auth/settings` | Private (JWT) | Update user preferences (theme, preferred AI, etc.). |
| **POST** | `/upload` | Private (JWT) | Upload PDF/DOCX/TXT file. Returns parsed text & stats. |
| **POST** | `/summarize` | Private (JWT) | Execute AI summarization on a document. |
| **POST** | `/analyze` | Private (JWT) | Execute deep semantic analysis on a document. |
| **GET** | `/history` | Private (JWT) | Fetch past summaries generated by the user. |
| **DELETE** | `/history/:id` | Private (JWT) | Delete a summary record and associated file from disk. |

---

## AI Output Format
The AI layer compiles outputs into the following JSON schema:
```json
{
  "summary": "Full text summary according to the selected mode...",
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "sentiment": "Positive/Negative/Neutral/Mixed",
  "topics": ["topic1", "topic2"],
  "actionItems": ["action item 1", "action item 2"],
  "executiveSummary": "High-level management summary...",
  "documentContext": "Document context, target audience, and origins..."
}
```

---

## Developers & Testing Custom Keys
If you do not have server access to set `.env` variables, click on the **Preferences** page in the dashboard. You can save your personal API keys locally in the browser. They will be passed as secure headers (`x-openai-key`, `x-gemini-key`, `x-claude-key`) to summarize files instantly.
