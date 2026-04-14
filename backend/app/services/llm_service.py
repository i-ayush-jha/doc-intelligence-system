from openai import OpenAI
from app.config import GROQ_API_KEY, GROQ_MODEL


def get_client():
    if not GROQ_API_KEY:
        raise ValueError("GROQ_API_KEY is missing in backend/.env")

    return OpenAI(
        api_key=GROQ_API_KEY,
        base_url="https://api.groq.com/openai/v1"
    )


def build_context(context_chunks):
    return "\n\n".join([
        f"[Source: {chunk['metadata'].get('document_name')} | Page: {chunk['metadata'].get('page_number')}]\n{chunk['text']}"
        for chunk in context_chunks
    ])


def generate_with_groq(system_prompt: str, user_prompt: str, temperature: float = 0.2, max_tokens: int = 900):
    client = get_client()

    response = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        temperature=temperature,
        max_tokens=max_tokens
    )

    return response.choices[0].message.content.strip()


def ask_groq(question: str, context_chunks):
    context_text = build_context(context_chunks)

    system_prompt = "You answer only from uploaded document context. Do not invent facts."

    user_prompt = f"""
Answer the user's question only from the provided context.
If the answer is not present in the context, say: "The answer is not available in the uploaded documents."

Context:
{context_text}

Question:
{question}

Answer clearly and professionally.
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=700)


def generate_summary(topic: str, context_chunks, style: str = "detailed"):
    context_text = build_context(context_chunks)

    system_prompt = "You create grounded summaries only from provided document context."

    user_prompt = f"""
Create a {style} summary on the topic below using only the provided context.

Topic:
{topic}

Context:
{context_text}

Instructions:
- Do not invent facts.
- Keep the summary grounded in the context.
- Use clear headings if useful.
- Mention important findings, definitions, processes, or data points.
- If information is missing, say so clearly.
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=900)


def generate_quiz(topic: str, context_chunks, num_questions: int = 5, difficulty: str = "medium"):
    context_text = build_context(context_chunks)

    system_prompt = "You create quizzes only from provided document context."

    user_prompt = f"""
Create a quiz from the following context.

Topic:
{topic}

Difficulty:
{difficulty}

Number of questions:
{num_questions}

Context:
{context_text}

Instructions:
- The uploaded content may come from slides, reports, spreadsheets, or documents.
- If the content is from presentation slides, generate questions from slide concepts, definitions, bullet points, key takeaways, and processes.
- Use only the provided context.
- Do not invent facts.
- Each question must have 4 options.
- The correct answer must exactly match one option.
- Explanations should be short and clear.

Return the result in valid JSON format exactly like this:
{{
  "topic": "string",
  "difficulty": "string",
  "questions": [
    {{
      "question": "string",
      "options": ["A", "B", "C", "D"],
      "correct_answer": "string",
      "explanation": "string"
    }}
  ]
}}
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=1200)

def generate_visual_insights(topic: str, context_chunks, visual_type: str = "auto"):
    context_text = build_context(context_chunks)

    system_prompt = "You convert document context into visual-ready structured insights."

    user_prompt = f"""
Analyze the context and prepare visual-ready insights.

Topic:
{topic}

Preferred visual type:
{visual_type}

Context:
{context_text}

Return the result in valid JSON format exactly like this:
{{
  "topic": "string",
  "recommended_visual": "flowchart|timeline|mindmap|comparison_table|bar_chart|line_chart|knowledge_graph",
  "title": "string",
  "summary": "string",
  "nodes": ["item1", "item2"],
  "edges": [
    {{"from": "item1", "to": "item2", "label": "relation"}}
  ],
  "timeline": [
    {{"step": 1, "title": "string", "description": "string"}}
  ],
  "table": {{
    "headers": ["col1", "col2"],
    "rows": [
      ["value1", "value2"]
    ]
  }},
  "chart_data": {{
    "labels": ["label1", "label2"],
    "values": [10, 20]
  }}
}}

Rules:
- Use only the provided context.
- Choose the most suitable visual format.
- If a field is not useful, return an empty list or empty object.
- Do not invent numbers.
- Keep it structured for frontend rendering later.
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=1400)