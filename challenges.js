import openai, { supabase } from './config.js';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { readFile } from 'node:fs/promises';

/*
  Challenge: Text Splitters, Embeddings, and Vector Databases!
    1. Use LangChain to split the content in movies.txt into smaller chunks.
    2. Create an embedding for each chunk.
    3. Insert all text chunks and their corresponding embedding
       into a Supabase database table.
*/

/* Split movies.txt into text chunks.
Return LangChain's "output" – the array of Document objects. */
async function splitDocument(filePath) {
  const text = await readFile(filePath, 'utf-8');

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 250,
    chunkOverlap: 35,
  });

  const output = await splitter.createDocuments([text]);
  return output;
}

/* Create an embedding from each text chunk.
Store all embeddings and corresponding text in Supabase. */
async function createAndStoreEmbeddings() {
  const chunkData = await splitDocument('movies.txt');
  const rowsToInsert = [];

  for (const chunk of chunkData) {
    const embeddingResponse = await openai.embeddings.create({
      model: 'nomic-embed-text',
      input: chunk.pageContent,
    });

    rowsToInsert.push({
      content: chunk.pageContent,
      embedding: embeddingResponse.data[0].embedding,
    });
  }

  const { error } = await supabase.from('movies').insert(rowsToInsert);

  if (error) {
    console.error('Error inserting into Supabase:', error);
    return;
  }

  console.log('Successfully inserted embeddings into Supabase!');
}

createAndStoreEmbeddings();