import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import documentsRouter from './routes/documents.js';
import generateRouter from './routes/generate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.use('/api/documents', documentsRouter);
app.use('/api/generate', generateRouter);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    anthropicConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
    voyageConfigured: Boolean(process.env.VOYAGE_API_KEY),
  });
});

// Serve the frontend
app.use(express.static(path.join(__dirname, '..', '..', 'client')));

app.listen(PORT, () => {
  console.log(`\n  RAG Document Builder server running at http://localhost:${PORT}`);
  console.log(`  Health check: http://localhost:${PORT}/api/health\n`);
});
