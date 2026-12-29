
from langchain_community.document_loaders import PyPDFLoader
import os

pdf_files = [
    "documents/bikeshare_planning_guide.pdf",
    "documents/nacto_station_siting_guide.pdf",
    "documents/who_walking_cycling_report.pdf"
]

all_documents = []

for file_path in pdf_files:

    print("\nReading:", os.path.basename(file_path))

    loader = PyPDFLoader(file_path)
    documents = loader.load()

    all_documents.extend(documents)

    total_characters = sum(len(doc.page_content) for doc in documents)

    print("Pages:", len(documents))
    print("Characters extracted:", total_characters)

print("\n--------------------------------")
print("PDF EXTRACTION COMPLETED")
print("--------------------------------")

print("Total pages:", len(all_documents))

total_text = sum(len(doc.page_content) for doc in all_documents)

print("Total characters:", total_text)
print("\nSample extracted text from different pages:")

for i in [0, 5, 10, 20]:
    if i < len(all_documents):
        print("\nPAGE:", i + 1)
        print(all_documents[i].page_content[:700])
        print("--------------------------------")
