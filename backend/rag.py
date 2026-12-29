
import os
import re
import json
import math
from collections import Counter
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv
from google import genai


BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")


STOP_WORDS = {
    "a", "an", "the", "and", "or", "but", "if", "then", "than",
    "is", "are", "was", "were", "be", "been", "being", "to",
    "of", "in", "on", "at", "for", "from", "by", "with", "about",
    "as", "it", "its", "this", "that", "these", "those", "they",
    "them", "their", "he", "she", "we", "you", "your", "i", "me",
    "my", "our", "us", "what", "which", "who", "when", "where",
    "why", "how", "can", "could", "should", "would", "will",
    "do", "does", "did", "have", "has", "had", "not", "no",
    "so", "such", "also", "into", "through", "between", "after",
    "before", "during", "there", "here", "any", "all", "each"
}


def tokenize(text):
    words = re.findall(r"[a-z0-9]+", text.lower())

    return [
        word for word in words
        if word not in STOP_WORDS and len(word) > 1
    ]


@lru_cache(maxsize=1)
def load_rag_resources():
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError("Gemini API key is not configured.")

    chunks_path = BASE_DIR / "models" / "rag_chunks.json"

    if not chunks_path.exists():
        raise FileNotFoundError(
            "The RAG knowledge-base file was not found."
        )

    with open(chunks_path, "r", encoding="utf-8") as file:
        chunks = json.load(file)

    if not isinstance(chunks, list) or not chunks:
        raise ValueError("The RAG knowledge base is empty or invalid.")

    client = genai.Client(api_key=api_key)

    return client, chunks


def retrieve_relevant_chunks(question, chunks, top_k=5):
    query_words = tokenize(question)

    if not query_words:
        return []

    query_counts = Counter(query_words)

    document_frequency = Counter()

    for chunk in chunks:
        text = chunk.get("text", "")

        if not isinstance(text, str):
            continue

        unique_words = set(tokenize(text))

        for word in unique_words:
            document_frequency[word] += 1

    total_documents = len(chunks)
    scored_chunks = []

    for chunk in chunks:
        chunk_text = chunk.get("text", "")

        if not isinstance(chunk_text, str) or not chunk_text.strip():
            continue

        words = tokenize(chunk_text)

        if not words:
            continue

        word_counts = Counter(words)
        document_length = len(words)
        score = 0.0

        for word, query_frequency in query_counts.items():
            frequency = word_counts.get(word, 0)

            if frequency == 0:
                continue

            idf = math.log(
                1 + (
                    total_documents + 1
                ) / (
                    document_frequency[word] + 1
                )
            )

            term_score = (
                frequency / (frequency + 1.2)
            ) * idf

            score += term_score * query_frequency

        if score > 0:
            scored_chunks.append((score, chunk))

    scored_chunks.sort(
        key=lambda item: item[0],
        reverse=True
    )

    return [
        chunk for score, chunk in scored_chunks[:top_k]
    ]


def build_context(retrieved_chunks):
    context_parts = []

    for number, chunk in enumerate(retrieved_chunks, start=1):
        source = chunk.get("source", "Unknown source")
        page = chunk.get("page", "Unknown")
        text = chunk.get("text", "").strip()

        context_parts.append(
            f"""
RESEARCH PASSAGE {number}

Source: {source}
Page: {page}

Content:
{text}
"""
        )

    return "\n".join(context_parts)


def ask_question(question):
    question = question.strip()

    if not question:
        return "Please enter a question."

    try:
        client, chunks = load_rag_resources()

        retrieved_chunks = retrieve_relevant_chunks(
            question,
            chunks,
            top_k=5
        )

        if not retrieved_chunks:
            return (
                "I could not find sufficiently relevant information "
                "in the available bicycle-sharing and mobility "
                "research documents to answer this question reliably."
            )

        context = build_context(retrieved_chunks)

        prompt = f"""
You are CampusCycle AI Assistant, a research-focused assistant
specializing in bicycle sharing, cycling infrastructure, urban
mobility, transportation planning and sustainable transportation.

Your task is to answer the user's question using the research
passages provided below.

STRICT ANSWERING RULES:

1. Base factual claims about research and mobility on the
   supplied research passages.

2. Do not invent facts, statistics, research findings or citations.

3. Do not claim that a source supports something it does not say.

4. If the passages do not contain enough evidence, clearly state
   that the available documents do not provide sufficient evidence.

5. Use clear, simple and professional English.

6. Explain technical concepts in understandable language.

7. Organize longer answers with meaningful headings.

8. Use bullet points or numbered lists when they improve clarity.

9. Answer the actual question directly instead of giving
   unrelated background information.

10. When discussing research findings, explain their practical
    meaning for bicycle-sharing systems and urban mobility.

11. Distinguish between evidence from the documents and your
    own general explanation.

12. Never fabricate page numbers, source titles or references.

13. Include source references using the exact source names and
    page numbers provided in the research passages.

14. Do not use these research passages to invent exact
    CampusCycle dataset statistics. Questions requiring exact
    rental totals, averages, predictions or dashboard figures
    should be answered using the application's data analytics
    endpoints instead.

RESPONSE STYLE:

- Use a clear heading when appropriate.
- Use bold text for important terms.
- Keep the answer informative but avoid unnecessary repetition.
- Finish with a Sources section when research passages are used.
- Format sources as: Source Name, page number.

RESEARCH PASSAGES:

{context}

USER QUESTION:

{question}

Provide a grounded and useful answer.
"""

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        if not response.text:
            return (
                "I could not generate a reliable answer "
                "from the available research. Please try again."
            )

        return response.text.strip()

    except Exception:
        return (
            "I'm having trouble preparing an answer right now. "
            "Please try again in a moment."
        )
