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
    parts = []
    for chunk in context_chunks:
        source_label = chunk["metadata"].get("source_label", f"Page {chunk['metadata'].get('page_number')}")
        document_name = chunk["metadata"].get("document_name")
        parts.append(
            f"[Source: {document_name} | {source_label}]\n{chunk['text']}"
        )
    return "\n\n".join(parts)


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

Answer clearly and professionally. If the source is a PowerPoint, refer to slides naturally.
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
- If the content comes from presentation slides, summarize the slide flow and important takeaways.
- Include references like Slide 2 or Slide 5 naturally when useful.
- Use clear headings if helpful.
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
- If the content is from presentation slides, generate questions from slide concepts, definitions, bullet points, notes, and key takeaways.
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
      "explanation": "string",
      "source": "string"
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
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=1400)


def generate_storyboard(topic: str, context_chunks):
    context_text = build_context(context_chunks)

    system_prompt = "You create video storyboard scenes only from provided presentation or document context."

    user_prompt = f"""
Create a short video storyboard using only the provided context.

Topic:
{topic}

Context:
{context_text}

Return the result in valid JSON format exactly like this:
{{
  "topic": "string",
  "title": "string",
  "total_scenes": 3,
  "scenes": [
    {{
      "scene_number": 1,
      "scene_title": "string",
      "narration": "string",
      "on_screen_text": "string",
      "visual_suggestion": "string",
      "source": "string"
    }}
  ]
}}

Rules:
- Use only the provided context.
- If the content is from slides, preserve the teaching flow.
- Keep narration concise and presentation-friendly.
- Mention source slide labels when possible.
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=1400)