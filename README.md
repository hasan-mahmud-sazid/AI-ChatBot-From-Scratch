# ReelRecs

ReelRecs is a simple Retrieval-Augmented Generation (RAG) chatbot that recommends movies and answers movie-related questions from stored context.

The application converts each question into an embedding, searches a Supabase vector database for the closest movie information, and sends that context to a local Ollama chat model. When the retrieved context does not contain an answer, ReelRecs says that it does not know instead of making one up.

## Interface

![ReelRecs interface](Interface.png)

The interface contains a movie-related question input and a send button. Answers appear below the input with separate labels for the user's question and ReelRecs' response.

## Example: Question Answering

![ReelRecs movie question and answer](QuestionAnswer.png)

Example question:

```text
I want something funny and lighthearted to watch tonight.
```

ReelRecs retrieves relevant movie context and recommends an appropriate movie.

## Answer Without Movie Context

![ReelRecs refusing a question outside the available movie context](AnswerWithoutMovieContext.png)

Example question:

```text
Do you have a documentary about wildlife?
```

If the application cannot find relevant information in the stored movie context, it responds:

```text
Sorry, I don't know the answer.
```

## Features

- Semantic search over movie context stored in Supabase
- Embedding generation with `nomic-embed-text`
- Local chat completion with `qwen2.5:1.5b`
- Clear question and answer display
- Responses limited to the retrieved context
- A fallback answer when relevant context is unavailable

## Tech Stack

- JavaScript
- HTML and CSS
- Vite
- Supabase
- Ollama
- OpenAI-compatible API

## Project Structure

```text
Rag/
├── Interface.png
├── QuestionAnswer.png
├── AnswerWithoutMovieContext.png
├── index.html
├── index.css
├── index.js
├── config.js
├── movies.txt
├── package.json
├── vite.config.js
└── README.md
```

## Prerequisites

- Node.js and npm
- A Supabase project
- Ollama

Install and run the Ollama models used by the project:

```bash
ollama pull nomic-embed-text
ollama pull qwen2.5:1.5b
ollama serve
```

## Installation

1. Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
cd Rag
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_API_KEY=your_supabase_api_key
OPENAI_API_KEY=ollama
```

4. Make sure Supabase contains:

- A table with embedded movie content
- A vector function named `match_movies`
- A similarity threshold and match count supported by the function

The application calls `match_movies` with:

```js
{
  query_embedding,
  match_threshold: 0.50,
  match_count: 4
}
```

## Run the Application

```bash
npm start
```

Open the local address shown in the terminal, usually `http://127.0.0.1:5173`.

## How It Works

1. The user submits a movie-related question.
2. Ollama converts the question into an embedding with `nomic-embed-text`.
3. Supabase searches for the four closest movie context chunks.
4. The application sends the question and retrieved context to `qwen2.5:1.5b`.
5. The model generates a short answer based only on the provided context.
