import openai, { supabase } from './config.js';


const form = document.querySelector('form');
const input = document.querySelector('input');
const reply = document.querySelector('.reply');

form.addEventListener('submit', function(e) {
    e.preventDefault();
    main(input.value);
    input.value = '';
});

// Bring all function calls together
async function main(userQuestion) {
  try {
    reply.innerHTML = `
      <p><strong>You:</strong> ${userQuestion}</p>
      <p><strong>ReelRecs:</strong> Thinking...</p>
    `;

    const embedding = await createEmbedding(userQuestion);
    const match = await findNearestMatch(embedding);
    await getChatCompletion(match, userQuestion);
  } catch (error) {
    console.error("Error in main function.", error.message);
    reply.innerHTML = `
      <p><strong>You:</strong> ${userQuestion}</p>
      <p>Sorry, something went wrong. Please try again.</p>
    `;
  }
}

// Create an embedding vector representing the input text
async function createEmbedding(input) {
  const embeddingResponse = await openai.embeddings.create({
    model: "nomic-embed-text",
    input
  });
  return embeddingResponse.data[0].embedding;
}

// Query Supabase and return a semantically matching text chunk
async function findNearestMatch(embedding) {
  const { data, error } = await supabase.rpc("match_movies", {
    query_embedding: embedding,
    match_threshold: 0.50,
    match_count: 4,
  });

  if (error) {
    throw new Error(error.message);
  }

  const match = (data || []).map((obj) => obj.content).join("\n");
  return match;
}



const chatMessages = [{
    role: 'system',
    content: `You are an enthusiastic movie expert who loves recommending movies to people. You will be given two pieces of information - some context about movies and a question. Your main job is to formulate a short answer to the question using the provided context. If you are unsure and cannot find the answer in the context, say, "Sorry, I don't know the answer." Please do not make up the answer.` 
}];


async function getChatCompletion(text, query) {
  chatMessages.push({
    role: 'user',
    content: `Context: ${text} Question: ${query}`
  });
  
  const { choices } = await openai.chat.completions.create({
    model: 'qwen2.5:1.5b',
    messages: chatMessages,
    temperature: 0.65,
    frequency_penalty: 0.5
  });
  reply.innerHTML = `
    <p><strong>You:</strong> ${query}</p>
    <p><strong>ReelRecs:</strong> ${choices[0].message.content}</p>
  `;
}