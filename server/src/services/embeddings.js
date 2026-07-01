import 'dotenv/config';

const VOYAGE_API_URL = 'https://api.voyageai.com/v1/embeddings';
const MODEL = 'voyage-3';

/**
 * Get embeddings for an array of text strings.
 * Voyage AI batches up to 128 inputs per request.
 * @param {string[]} texts
 * @param {'document'|'query'} inputType - 'document' when embedding chunks to store,
 *                                          'query' when embedding a user's search/summary
 * @returns {Promise<number[][]>}
 */
export async function embedTexts(texts, inputType = 'document') {
  if (!process.env.VOYAGE_API_KEY) {
    throw new Error(
      'VOYAGE_API_KEY is not set. Get a free key at https://www.voyageai.com and add it to server/.env'
    );
  }

  const res = await fetch(VOYAGE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
    },
    body: JSON.stringify({
      input: texts,
      model: MODEL,
      input_type: inputType,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Voyage embedding request failed: ${res.status} ${errText}`);
  }

  const data = await res.json();
  return data.data.map((d) => d.embedding);
}

export async function embedOne(text, inputType = 'document') {
  const [vec] = await embedTexts([text], inputType);
  return vec;
}
