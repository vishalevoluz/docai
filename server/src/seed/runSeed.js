import 'dotenv/config';
import { seedDocuments } from './seedData.js';
import { ingestDocument } from '../services/vectorStore.js';

async function run() {
  console.log(`Seeding ${seedDocuments.length} reference documents...\n`);

  for (const doc of seedDocuments) {
    try {
      const result = await ingestDocument(doc);
      console.log(`  ✓ ${doc.title} (${doc.docType}) — ${result.chunkCount} chunks`);
    } catch (err) {
      console.error(`  ✗ Failed to seed "${doc.title}": ${err.message}`);
    }
  }

  console.log('\nSeeding complete.');
}

run();
