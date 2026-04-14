from openai import OpenAI
from app.config import GROQ_API_KEY, GROQ_MODEL


def build_prompt(context_chunks, question: str) -> str:
    context_text = "\n\n".join([
        f"[Source: {chunk['metadata'].get('document_name')} | Page: {chunk['metadata'].get('page_number')}]\n{chunk['text']}"
        for chunk in context_chunks
    ])

    return f"""
You are a document-grounded assistant.

Answer the user's question only from the provided context.
Do not invent facts.
If the answer is not present in the context, say: "The answer is not available in the uploaded documents."

Context:
{context_text}

Question:
{question}

Answer clearly and professionally.
""".strip()


def ask_groq(question: str, context_chunks):
    if not GROQ_API_KEY:
        raise ValueError("GROQ_API_KEY is missing in backend/.env")

    prompt = build_prompt(context_chunks, question)

    client = OpenAI(
        api_key=GROQ_API_KEY,
        base_url="https://api.groq.com/openai/v1"
    )

    response = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {"role": "system", "content": "You answer only from uploaded document context."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.2,
        max_tokens=500
    )

    return response.choices[0].message.content.strip()