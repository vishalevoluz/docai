import { Router } from 'express';
import { retrieveRelevantChunks } from '../services/vectorStore.js';
import { generateDocument } from '../services/generate.js';

const router = Router();

// POST /api/generate - retrieve relevant chunks, then generate the document
router.post('/', async (req, res) => {
  try {
    const { docType, summary, useRag = true, topK = 6 } = req.body;

    if (!docType) return res.status(400).json({ error: 'docType is required' });
    if (!summary || summary.trim().length < 20) {
      return res.status(400).json({ error: 'summary must be at least 20 characters' });
    }

    let retrievedChunks = [];
    if (useRag) {
      try {
        retrievedChunks = await retrieveRelevantChunks(summary, { topK, docType });
        // Fall back to general references if nothing matched this doc type
        if (retrievedChunks.length === 0) {
          retrievedChunks = await retrieveRelevantChunks(summary, { topK, docType: 'general' });
        }
      } catch (e) {
        // Retrieval is best-effort — if embeddings aren't configured, fall back to plain generation
        console.warn('Retrieval skipped:', e.message);
      }
    }

    const { document, usage } = await generateDocument({ docType, summary, retrievedChunks });

    res.json({
      document,
      usage,
      retrieval: {
        used: retrievedChunks.length > 0,
        chunksRetrieved: retrievedChunks.length,
        sources: [...new Set(retrievedChunks.map((c) => c.title))],
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
