import { LocalIndex } from 'vectra';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuid } from 'uuid';
import { embedTexts, embedOne } from './embeddings.js';
import { chunkText } from './chunking.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INDEX_PATH = path.join(__dirname, '..', 'data', 'vector-index');

let index;

export async function getIndex() {
  if (index) return index;
  index = new LocalIndex(INDEX_PATH);
  if (!(await index.isIndexCreated())) {
    await index.createIndex();
  }
  return index;
}

/**
 * Ingest a document: chunk it, embed each chunk, store with metadata.
 * @param {object} doc - { title, docType, sourceFile, content }
 */
export async function ingestDocument({ title, docType, sourceFile, content }) {
  const idx = await getIndex();
  const chunks = chunkText(content, { chunkSize: 800, overlap: 150 });
  const vectors = await embedTexts(chunks, 'document');

  const docId = uuid();
  for (let i = 0; i < chunks.length; i++) {
    await idx.insertItem({
      vector: vectors[i],
      metadata: {
        docId,
        title,
        docType, // 'PRD' | 'FRD' | 'TRD' | 'BRD' | 'MoM' | 'general'
        sourceFile: sourceFile || title,
        chunkIndex: i,
        text: chunks[i],
      },
    });
  }

  return { docId, chunkCount: chunks.length };
}

/**
 * Retrieve top-k relevant chunks for a query, optionally filtered by docType.
 * @param {string} query
 * @param {object} opts - { topK, docType }
 */
export async function retrieveRelevantChunks(query, { topK = 6, docType = null } = {}) {
  const idx = await getIndex();
  const queryVector = await embedOne(query, 'query');

  const filter = docType ? { docType: { $eq: docType } } : undefined;
  const results = await idx.queryItems(queryVector, topK, filter);

  return results.map((r) => ({
    score: r.score,
    text: r.item.metadata.text,
    title: r.item.metadata.title,
    docType: r.item.metadata.docType,
    sourceFile: r.item.metadata.sourceFile,
  }));
}

export async function listIngestedDocuments() {
  const idx = await getIndex();
  const items = await idx.listItems();
  const docs = new Map();
  for (const item of items) {
    const { docId, title, docType, sourceFile, chunkIndex } = item.metadata;
    if (!docs.has(docId)) {
      docs.set(docId, { docId, title, docType, sourceFile, chunkCount: 0 });
    }
    docs.get(docId).chunkCount += 1;
  }
  return Array.from(docs.values());
}

export async function deleteDocument(docId) {
  const idx = await getIndex();
  const items = await idx.listItems();
  const toDelete = items.filter((i) => i.metadata.docId === docId);
  for (const item of toDelete) {
    await idx.deleteItem(item.id);
  }
  return { deleted: toDelete.length };
}
