
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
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

print("DOCUMENT SPLITTING COMPLETED")
print("----------------------------")
print("Original pages:", len(all_documents))
print("Total chunks:", len(chunks))

print("\nSample chunks:")

for i in range(min(3, len(chunks))):
    print("\nCHUNK:", i + 1)
    print("Source:", os.path.basename(chunks[i].metadata["source"]))
    print("Page:", chunks[i].metadata["page"] + 1)
    print("Text:")
    print(chunks[i].page_content[:500])
    print("----------------------------")
