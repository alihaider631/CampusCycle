
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from sentence_transformers import SentenceTransformer
import faiss
import numpy as np
import json
import os

pdf_files = [
    "documents/bikeshare_planning_guide.pdf",
    "documents/nacto_station_siting_guide.pdf",
    "documents/who_walking_cycling_report.pdf"
]

all_documents = []

for file_path in pdf_files:
    loader = PyPDFLoader(file_path)
    documents = loader.load()
    all_documents.extend(documents)

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200
)

chunks = text_splitter.split_documents(all_documents)

chunks = [
    chunk for chunk in chunks
    if len(chunk.page_content.strip()) >= 100
]

print("Total useful chunks:", len(chunks))

texts = [chunk.page_content for chunk in chunks]

print("\nLoading embedding model...")

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

print("Creating embeddings...")

embeddings = model.encode(
    texts,
    convert_to_numpy=True,
    show_progress_bar=True
)

embeddings = np.array(embeddings, dtype="float32")

dimension = embeddings.shape[1]

index = faiss.IndexFlatL2(dimension)

index.add(embeddings)

os.makedirs("models", exist_ok=True)

faiss.write_index(index, "models/campuscycle_faiss.index")

metadata = []

for chunk in chunks:
    metadata.append({
        "text": chunk.page_content,
        "source": os.path.basename(chunk.metadata["source"]),
        "page": chunk.metadata["page"] + 1
    })

with open("models/rag_chunks.json", "w", encoding="utf-8") as file:
    json.dump(metadata, file, ensure_ascii=False, indent=4)

print("\n--------------------------------")
print("FAISS DATABASE CREATED SUCCESSFULLY")
print("--------------------------------")
print("Vector count:", index.ntotal)
print("Embedding dimensions:", dimension)
print("Saved FAISS index in models folder")
print("Saved chunk information in models folder")

