import chromadb
from app.config import CHROMA_DIR
from app.services.embedding_service import embedding_service


class VectorStore:
    def __init__(self):
        self.client = chromadb.PersistentClient(path=CHROMA_DIR)
        self.collection = self.client.get_or_create_collection(name="documents")

    def add_chunks(self, chunks):
        if not chunks:
            return 0

        ids = [chunk["chunk_id"] for chunk in chunks]
        documents = [chunk["text"] for chunk in chunks]
        metadatas = [
            {
                "document_name": chunk["document_name"],
                "document_type": chunk["document_type"],
                "page_number": chunk["page_number"],
                "source_label": chunk.get("source_label", f"Page {chunk['page_number']}"),
                "content_type": chunk.get("content_type", chunk["document_type"]),
                "chunk_index": chunk["chunk_index"],
            }
            for chunk in chunks
        ]
        embeddings = embedding_service.embed_texts(documents)

        existing = set()
        try:
            existing_data = self.collection.get(ids=ids)
            existing = set(existing_data.get("ids", []))
        except Exception:
            existing = set()

        filtered_ids = []
        filtered_docs = []
        filtered_metadata = []
        filtered_embeddings = []

        for i, chunk_id in enumerate(ids):
            if chunk_id not in existing:
                filtered_ids.append(ids[i])
                filtered_docs.append(documents[i])
                filtered_metadata.append(metadatas[i])
                filtered_embeddings.append(embeddings[i])

        if filtered_ids:
            self.collection.add(
                ids=filtered_ids,
                documents=filtered_docs,
                metadatas=filtered_metadata,
                embeddings=filtered_embeddings
            )

        return len(filtered_ids)

    def search(self, query: str, top_k: int = 4, document_name: str = None):
        query_embedding = embedding_service.embed_query(query)

        query_args = {
            "query_embeddings": [query_embedding],
            "n_results": top_k
        }

        if document_name:
            query_args["where"] = {"document_name": document_name}

        results = self.collection.query(**query_args)

        retrieved = []

        ids = results.get("ids", [[]])[0]
        documents = results.get("documents", [[]])[0]
        metadatas = results.get("metadatas", [[]])[0]

        for chunk_id, document, metadata in zip(ids, documents, metadatas):
            retrieved.append({
                "chunk_id": chunk_id,
                "text": document,
                "metadata": metadata
            })

        return retrieved


vector_store = VectorStore()