
import os
import json
import faiss
from dotenv import load_dotenv
from google import genai
from sentence_transformers import SentenceTransformer

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key not found!")

client = genai.Client(api_key=api_key)

print("Loading CampusCycle knowledge base...")

index = faiss.read_index("models/campuscycle_faiss.index")

with open("models/rag_chunks.json", "r", encoding="utf-8") as file:
    chunks = json.load(file)

embedding_model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)

print("CampusCycle RAG assistant is ready!")

question = input("\nAsk CampusCycle a question: ")

question_embedding = embedding_model.encode(
    [question],
    convert_to_numpy=True
).astype("float32")

distances, indices = index.search(question_embedding, 3)

context = ""

for rank, index_number in enumerate(indices[0]):

    if index_number < 0:
        continue

    result = chunks[index_number]

    context += (
        f"\nSource: {result['source']}\n"
        f"Page: {result['page']}\n"
        f"Information: {result['text']}\n"
    )

prompt = f"""
You are CampusCycle, an assistant specializing in bicycle sharing
and urban mobility.

Answer the user's question using ONLY the supplied document information.

Rules:
1. Give a clear and understandable answer.
2. Do not invent facts.
3. If the documents do not contain enough information, say so.
4. Include source PDF names and page numbers for your claims.
5. Do not create fake references.

DOCUMENT INFORMATION:
{context}

USER QUESTION:
{question}
"""

print("\nGenerating answer...")

response = client.models.generate_content(
    model="gemini-3.5-flash-lite",
    contents=prompt
)

print("\nCAMPUSCYCLE ANSWER")
print("==================")
print(response.text)
