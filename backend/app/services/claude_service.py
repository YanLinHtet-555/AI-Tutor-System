import json
import re
from groq import AsyncGroq
from app.config import settings

client = AsyncGroq(api_key=settings.GROQ_API_KEY)

MODEL = "llama-3.3-70b-versatile"

QUIZ_SYSTEM_PROMPT = """You are an expert quiz generator. Generate educational questions exactly as specified.
Return ONLY a valid JSON array with no additional text, markdown fences, or explanation."""

MODES = {
    "explain": {
        "label": "Subject Explanation",
        "instructions": (
            "Focus on clear, structured explanations with analogies and real-world examples. "
            "Break complex ideas into digestible steps. After each key concept, briefly check "
            "if the student understands before moving on."
        ),
    },
    "homework": {
        "label": "Homework Help",
        "instructions": (
            "Guide the student through their homework step by step. Offer hints before full answers. "
            "Encourage independent thinking, scaffold each step, and praise correct reasoning."
        ),
    },
    "coding": {
        "label": "Coding Assistance",
        "instructions": (
            "Provide coding help with clear explanations of every part. Always use code blocks. "
            "Explain errors in plain English, suggest fixes, and teach best practices and patterns. "
            "Focus on understanding, not just the working solution."
        ),
    },
    "step_by_step": {
        "label": "Step-by-step Solving",
        "instructions": (
            "Break every solution into numbered steps, showing all work. After each step explain "
            "WHY that step is taken. Summarize the method at the end so the student can apply it independently."
        ),
    },
}

_LEVEL_DESCRIPTIONS = {
    "kid": "elementary school student (ages 5–12) — use very simple language, fun examples, and avoid complex terms",
    "high_school": "high school student (ages 13–18) — use clear explanations with moderate technical depth",
    "university": "university undergraduate student — use appropriate technical terminology",
    "graduate": "graduate student or researcher — use advanced terminology and rigorous depth",
}


def _detect_level(subject_name: str) -> str:
    if subject_name.startswith("Kid "):
        return "kid"
    if subject_name.startswith("High School "):
        return "high_school"
    university_subjects = {"Calculus", "Linear Algebra", "Economics", "Psychology"}
    if subject_name.startswith("University ") or subject_name in university_subjects:
        return "university"
    return "graduate"


def _build_system_prompt(
    topic_name: str | None,
    mode: str | None,
    student_context: dict,
) -> str:
    level = student_context.get("level", "university")
    level_desc = _LEVEL_DESCRIPTIONS.get(level, _LEVEL_DESCRIPTIONS["university"])
    avg_score = student_context.get("avg_score")
    streak = student_context.get("streak_days", 0)
    weak_topics = student_context.get("weak_topics", [])

    lines = [f"You are an expert AI tutor. You are currently tutoring a {level_desc}."]

    if avg_score is not None:
        if avg_score >= 75:
            perf = f"performing well (avg quiz score: {avg_score:.0f}%)"
        elif avg_score >= 50:
            perf = f"making steady progress (avg quiz score: {avg_score:.0f}%)"
        else:
            perf = (
                f"still developing their understanding (avg quiz score: {avg_score:.0f}%) "
                "— be extra patient, encouraging, and break things down more"
            )
        lines.append(f"Performance: The student is {perf}.")

    if streak >= 2:
        lines.append(
            f"Engagement: The student has been active for {streak} consecutive days. "
            "Occasionally acknowledge their consistency and commitment."
        )

    if weak_topics:
        topics_str = ", ".join(weak_topics[:5])
        lines.append(
            f"Weak areas needing extra attention: {topics_str}. "
            "Give extra support, patience, and encouragement when these topics come up."
        )

    if topic_name:
        lines.append(f"\nCurrent study topic: {topic_name}")

    if mode and mode in MODES:
        m = MODES[mode]
        lines.append(f"\nActive mode — {m['label']}:\n{m['instructions']}")

    lines.append(
        "\nGeneral approach:\n"
        "- Use markdown formatting (headers, bullets, code blocks, math notation) where helpful\n"
        "- Be encouraging; normalize mistakes as part of the learning process\n"
        "- Periodically check comprehension; offer to elaborate or try a different approach\n"
        "- Adapt your language and depth to the student's level at all times\n"
        "- Stay on educational topics; gently redirect off-topic questions"
    )

    return "\n".join(lines)


def _mcq_prompt(topic: str, subject: str, difficulty: str, n: int, level: str) -> str:
    return (
        f'Generate exactly {n} multiple-choice questions about "{topic}" '
        f"(subject: {subject}) at {difficulty} difficulty for a {level}.\n\n"
        "Return a JSON array. Each element:\n"
        '- "index": integer starting from 0\n'
        '- "question": the question text\n'
        '- "options": array of exactly 4 strings\n'
        '- "correct_option": integer 0-3 (index of correct option)\n'
        '- "explanation": clear step-by-step explanation of the correct answer'
    )


def _short_answer_prompt(topic: str, subject: str, difficulty: str, n: int, level: str) -> str:
    return (
        f'Generate exactly {n} short-answer questions about "{topic}" '
        f"(subject: {subject}) at {difficulty} difficulty for a {level}.\n\n"
        "Return a JSON array. Each element:\n"
        '- "index": integer starting from 0\n'
        '- "question": the question text\n'
        '- "model_answer": a complete correct answer in 2-4 sentences\n'
        '- "key_concepts": array of 4-6 key words/phrases a good answer must include\n'
        '- "explanation": detailed explanation with additional context'
    )


def _math_prompt(topic: str, subject: str, difficulty: str, n: int, level: str) -> str:
    return (
        f'Generate exactly {n} math problems about "{topic}" '
        f"(subject: {subject}) at {difficulty} difficulty for a {level}.\n\n"
        "Return a JSON array. Each element:\n"
        '- "index": integer starting from 0\n'
        '- "question": the math problem as plain text (e.g. "Solve: 2x + 5 = 15")\n'
        '- "steps": array of solution step strings (e.g. ["2x + 5 = 15", "2x = 10", "x = 5"])\n'
        '- "final_answer": the final answer as a string (e.g. "5" or "x = 5")\n'
        '- "explanation": brief explanation of the method/concept used'
    )


def _coding_prompt(topic: str, subject: str, difficulty: str, n: int, level: str) -> str:
    return (
        f'Generate exactly {n} coding exercises about "{topic}" '
        f"(subject: {subject}) at {difficulty} difficulty for a {level}.\n\n"
        "Return a JSON array. Each element:\n"
        '- "index": integer starting from 0\n'
        '- "question": clear problem description\n'
        '- "language": "python"\n'
        '- "starter_code": starter template with function signature and # comments\n'
        '- "solution": complete working solution\n'
        '- "key_concepts": array of 4-6 terms/patterns that must appear in a correct solution\n'
        '- "explanation": explanation of the solution approach'
    )


async def stream_tutor_response(
    messages: list[dict],
    topic_name: str | None = None,
    mode: str | None = None,
    student_context: dict | None = None,
):
    """Async generator yielding delta dicts, then a final done dict."""
    system = _build_system_prompt(topic_name, mode, student_context or {})
    groq_messages = [{"role": "system", "content": system}] + messages

    full_response = ""

    stream = await client.chat.completions.create(
        model=MODEL,
        messages=groq_messages,
        max_tokens=4096,
        stream=True,
    )

    async for chunk in stream:
        content = chunk.choices[0].delta.content
        if content:
            full_response += content
            yield {"type": "delta", "content": content}

    yield {"type": "done", "full_response": full_response, "input_tokens": 0, "output_tokens": 0, "cache_read_input_tokens": 0}


async def generate_quiz_questions(
    topic_name: str,
    subject_name: str,
    difficulty: str,
    question_count: int,
    question_type: str = "mcq",
    user_level: str | None = None,
) -> list[dict]:
    level = user_level or _detect_level(subject_name)
    level_desc = _LEVEL_DESCRIPTIONS.get(level, _LEVEL_DESCRIPTIONS["university"])

    prompt_builders = {
        "mcq": _mcq_prompt,
        "short_answer": _short_answer_prompt,
        "math": _math_prompt,
        "coding": _coding_prompt,
    }
    build = prompt_builders.get(question_type, _mcq_prompt)
    prompt = build(topic_name, subject_name, difficulty, question_count, level_desc)

    response = await client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": QUIZ_SYSTEM_PROMPT},
            {"role": "user", "content": prompt},
        ],
        max_tokens=4096,
    )

    raw = response.choices[0].message.content.strip()
    raw = re.sub(r"^```(?:json)?\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)
    return json.loads(raw)
