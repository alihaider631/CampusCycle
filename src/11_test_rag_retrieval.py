
import faiss
import json
from sentence_transformers import SentenceTransformer

print("Loading FAISS database...")

index = faiss.read_index("models/campuscycle_faiss.index")

with open("models/rag_chunks.json", "r", encoding="utf-8") as file:
    chunks = json.load(file)

print("Loading embedding model...")

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

question = input("\nAsk CampusCycle a question: ")

question_embedding = model.encode(
    [question],
    convert_to_numpy=True
)

question_embedding = question_embedding.astype("float32")

distances, indices = index.search(question_embedding, 3)

print("\nRELEVANT DOCUMENT RESULTS")
print("=========================")

for rank, index_number in enumerate(indices[0]):

    result = chunks[index_number]

    print("\nResult:", rank + 1)
    print("Source:", result["source"])
    print("Page:", result["page"])
    print("Distance:", round(float(distances[0][rank]), 4))
    print("\nRetrieved Text:")
    print(result["text"])
    print("-------------------------")
