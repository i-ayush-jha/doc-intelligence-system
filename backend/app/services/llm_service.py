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
        parts.append(f"[Source: {document_name} | {source_label}]\n{chunk['text']}")
    return "\n\n".join(parts)


def generate_with_groq(system_prompt: str, user_prompt: str, temperature: float = 0.2, max_tokens: int = 1200):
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

Return valid JSON exactly like:
{{
  "answer_title": "string",
  "direct_answer": "string",
  "supporting_points": ["point 1", "point 2"],
  "important_terms": ["term 1", "term 2"]
}}
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=900)


def generate_summary(topic: str, context_chunks, style: str = "detailed"):
    context_text = build_context(context_chunks)

    system_prompt = "You create grounded summaries only from provided document context."

    user_prompt = f"""
Create a {style} summary using only the provided context.

Topic:
{topic}

Context:
{context_text}

Return valid JSON exactly like:
{{
  "title": "string",
  "overview": "string",
  "key_points": ["point 1", "point 2", "point 3"],
  "important_terms": [
    {{
      "term": "string",
      "meaning": "string"
    }}
  ],
  "action_items": ["action 1", "action 2"],
  "source_highlights": [
    {{
      "source": "string",
      "highlight": "string"
    }}
  ]
}}

Rules:
- Use only the provided context.
- Do not invent facts.
- If the content is from PPT, preserve slide flow naturally.
- Keep it clean and presentation-friendly.
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=1200)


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

Return valid JSON exactly like:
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

Rules:
- Use only the provided context.
- Do not invent facts.
- Each question must have 4 options.
- The correct answer must exactly match one option.
- Explanation must be short.
- Include source like Slide 3 or Page 2.
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=1400)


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

Return valid JSON exactly like:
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
- Do not invent numbers.
- Keep it frontend-render friendly.
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=1400)


def generate_storyboard(topic: str, context_chunks):
    context_text = build_context(context_chunks)

    system_prompt = "You create storyboard scenes only from provided document context."

    user_prompt = f"""
Create a short storyboard using only the provided context.

Topic:
{topic}

Context:
{context_text}

Return ONLY valid JSON. No markdown. No explanation.

Use exactly this format:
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
- Return at least 3 scenes whenever enough context exists.
- If source content is from presentation slides, preserve the sequence of explanation.
- Keep narration natural and attractive.
- Keep on_screen_text short and clean.
- Include source labels like Slide 2 or Page 4.
- Output JSON only.
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=1400)


def generate_video_package(topic: str, context_chunks, style: str = "explainer", target_duration_sec: int = 90):
    context_text = build_context(context_chunks)

    system_prompt = "You convert documents or presentations into a clean video package using only provided context."

    user_prompt = f"""
Create a video package from the uploaded content.

Topic:
{topic}

Style:
{style}

Target Duration (seconds):
{target_duration_sec}

Context:
{context_text}

Return ONLY valid JSON. No markdown. No explanation. No extra text.

Use exactly this format:
{{
  "title": "string",
  "video_style": "string",
  "estimated_duration_sec": 90,
  "hook": "string",
  "scenes": [
    {{
      "scene_number": 1,
      "scene_title": "string",
      "duration_sec": 15,
      "headline": "string",
      "bullets": ["point 1", "point 2"],
      "narration": "string",
      "visual_direction": "string",
      "source": "string"
    }}
  ],
  "closing": "string"
}}

Rules:
- Use only the provided context.
- Preserve teaching flow for PPT and DOC files.
- Return at least 3 scenes whenever enough context exists.
- Each scene must have all fields filled.
- Keep bullets concise.
- Keep narration natural and attractive.
- Include source labels like Slide 2 or Page 4.
- Output JSON only.
""".strip()

    return generate_with_groq(system_prompt, user_prompt, temperature=0.2, max_tokens=1600)