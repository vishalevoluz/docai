# RAG Document Builder

Generates FRD / TRD / PRD / BRD / MoM documents from a project summary, grounded in your own
reference documents using Retrieval-Augmented Generation.

## How it works

1. **Ingest** — upload past PRDs/TRDs/templates (PDF, DOCX, TXT, MD) or paste text in the
   "Knowledge base" tab. Each document is chunked (~800 chars, 150 char overlap) and embedded
   using Voyage AI, then stored in a local vector index.
2. **Retrieve** — when you generate a document, your summary is embedded and the system finds
   the most relevant chunks from your knowledge base, filtered by document type.
3. **Generate** — those chunks are injected into Claude's system prompt as reference material
   (style, structure, terminology), and Claude generates a fresh document grounded in both your
   summary and the retrieved context.

The app ships with 5 seed reference documents (one style guide per doc type) so retrieval works
out of the box — replace these with your own real documents from the Knowledge base tab.

## Stack

- **Backend**: Node.js + Express
- **Vector store**: [vectra](https://github.com/Stevenic/vectra) — local, file-based, zero
  external infra. Swap for Pinecone/pgvector/Weaviate later if you need to scale or deploy
  across multiple server instances (vectra's index is a local file, so it won't share state
  across horizontally-scaled deployments).
- **Embeddings**: Voyage AI (`voyage-3`) — tuned to pair well with Claude
- **Generation**: Claude (`claude-sonnet-4-6`) via the Anthropic API
- **Frontend**: plain HTML/CSS/JS, no build step

## Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and add your keys:

```
ANTHROPIC_API_KEY=sk-ant-...
VOYAGE_API_KEY=...
```

Get an Anthropic key at https://console.anthropic.com — get a free Voyage AI key at
https://www.voyageai.com.

Seed the knowledge base with the starter reference documents:

```bash
npm run seed
```

Start the server:

```bash
npm start
```

Then open **http://localhost:3001** — the Express server also serves the frontend, so there's
nothing else to run.

## Project structure

```
server/
  src/
    index.js              Express app entry point
    routes/
      documents.js         Upload/list/delete reference documents
      generate.js           Retrieval + generation endpoint
    services/
      embeddings.js         Voyage AI embedding calls
      chunking.js            Text splitter
      vectorStore.js          vectra wrapper (ingest, retrieve, list, delete)
      fileExtract.js           PDF/DOCX/TXT text extraction
      generate.js               Claude generation with RAG-augmented prompt
    seed/
      seedData.js            Starter reference documents
      runSeed.js               Seed script
    data/
      vector-index/            vectra's local index files (created on first run)
client/
  index.html               Full frontend (no build step required)
```

## API endpoints

| Method | Path                      | Purpose                                  |
|--------|---------------------------|-------------------------------------------|
| GET    | `/api/health`             | Check server + API key configuration       |
| POST   | `/api/documents/upload`   | Upload a file (multipart) to ingest         |
| POST   | `/api/documents/text`     | Ingest pasted text                           |
| GET    | `/api/documents`          | List ingested reference documents             |
| DELETE | `/api/documents/:docId`   | Remove a reference document                    |
| POST   | `/api/generate`           | Generate a document (with or without RAG)       |

`POST /api/generate` body:
```json
{
  "docType": "TRD",
  "summary": "We're building a real-time notification service...",
  "useRag": true,
  "topK": 6
}
```

## Deploying later

- Move `server/src/data/vector-index` to a managed vector DB (Pinecone, Qdrant, pgvector) —
  only `vectorStore.js` needs to change, the rest of the app is unaffected.
- Put the Express server behind a process manager (PM2) or containerize it; serve the static
  client from the same origin as already wired, or split it onto a CDN and point it at the API.
- Move file uploads from local temp storage to S3/GCS if running on ephemeral compute.
