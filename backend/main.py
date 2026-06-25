from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List, Optional
import sqlite3
import json
from datetime import datetime
import os
from groq import Groq

app = FastAPI(title="FormFlow API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "formflow.db"


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS forms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            questions TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS responses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            form_id INTEGER NOT NULL,
            email TEXT NOT NULL,
            answers TEXT NOT NULL,
            submitted_at TEXT NOT NULL,
            FOREIGN KEY (form_id) REFERENCES forms(id)
        );
    """)
    conn.commit()
    conn.close()


init_db()


# --- Models ---

class Question(BaseModel):
    id: str
    text: str
    type: str  # text | textarea | number | select | rating


class FormCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    questions: List[Question]


class FormOut(BaseModel):
    id: int
    title: str
    description: str
    questions: List[Question]
    created_at: str
    response_count: int


class ResponseSubmit(BaseModel):
    email: str
    answers: dict  # {question_id: answer}


class SummaryRequest(BaseModel):
    form_id: int


# --- Routes ---

@app.get("/")
def root():
    return {"message": "FormFlow API is running"}


@app.post("/forms", response_model=dict)
def create_form(form: FormCreate):
    conn = get_db()
    cursor = conn.execute(
        "INSERT INTO forms (title, description, questions, created_at) VALUES (?, ?, ?, ?)",
        (form.title, form.description, json.dumps([q.dict() for q in form.questions]), datetime.now().isoformat())
    )
    form_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return {"id": form_id, "message": "Form created successfully"}


@app.get("/forms", response_model=List[dict])
def list_forms():
    conn = get_db()
    rows = conn.execute("""
        SELECT f.*, COUNT(r.id) as response_count
        FROM forms f
        LEFT JOIN responses r ON r.form_id = f.id
        GROUP BY f.id
        ORDER BY f.created_at DESC
    """).fetchall()
    conn.close()
    return [
        {
            "id": row["id"],
            "title": row["title"],
            "description": row["description"] or "",
            "questions": json.loads(row["questions"]),
            "created_at": row["created_at"],
            "response_count": row["response_count"],
        }
        for row in rows
    ]


@app.get("/forms/{form_id}", response_model=dict)
def get_form(form_id: int):
    conn = get_db()
    row = conn.execute("SELECT * FROM forms WHERE id = ?", (form_id,)).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Form not found")
    return {
        "id": row["id"],
        "title": row["title"],
        "description": row["description"] or "",
        "questions": json.loads(row["questions"]),
        "created_at": row["created_at"],
    }


@app.delete("/forms/{form_id}")
def delete_form(form_id: int):
    conn = get_db()
    conn.execute("DELETE FROM responses WHERE form_id = ?", (form_id,))
    conn.execute("DELETE FROM forms WHERE id = ?", (form_id,))
    conn.commit()
    conn.close()
    return {"message": "Form deleted"}


@app.post("/forms/{form_id}/responses")
def submit_response(form_id: int, response: ResponseSubmit):
    conn = get_db()
    form = conn.execute("SELECT * FROM forms WHERE id = ?", (form_id,)).fetchone()
    if not form:
        conn.close()
        raise HTTPException(status_code=404, detail="Form not found")

    existing = conn.execute(
        "SELECT id FROM responses WHERE form_id = ? AND email = ?",
        (form_id, response.email)
    ).fetchone()
    if existing:
        conn.close()
        raise HTTPException(status_code=400, detail="This email has already submitted a response")

    conn.execute(
        "INSERT INTO responses (form_id, email, answers, submitted_at) VALUES (?, ?, ?, ?)",
        (form_id, response.email, json.dumps(response.answers), datetime.now().isoformat())
    )
    conn.commit()
    conn.close()
    return {"message": "Response submitted successfully"}


@app.get("/forms/{form_id}/responses")
def get_responses(form_id: int):
    conn = get_db()
    form = conn.execute("SELECT * FROM forms WHERE id = ?", (form_id,)).fetchone()
    if not form:
        conn.close()
        raise HTTPException(status_code=404, detail="Form not found")

    rows = conn.execute(
        "SELECT * FROM responses WHERE form_id = ? ORDER BY submitted_at DESC",
        (form_id,)
    ).fetchall()
    conn.close()
    return {
        "form": {
            "id": form["id"],
            "title": form["title"],
            "questions": json.loads(form["questions"]),
        },
        "responses": [
            {
                "id": r["id"],
                "email": r["email"],
                "answers": json.loads(r["answers"]),
                "submitted_at": r["submitted_at"],
            }
            for r in rows
        ]
    }


@app.post("/forms/{form_id}/summary")
def generate_summary(form_id: int):
    conn = get_db()
    form = conn.execute("SELECT * FROM forms WHERE id = ?", (form_id,)).fetchone()
    if not form:
        conn.close()
        raise HTTPException(status_code=404, detail="Form not found")
    rows = conn.execute(
        "SELECT * FROM responses WHERE form_id = ?", (form_id,)
    ).fetchall()
    conn.close()
    if not rows:
        raise HTTPException(status_code=400, detail="No responses to summarize")
    questions = json.loads(form["questions"])
    q_map = {q["id"]: q["text"] for q in questions}
    formatted = []
    for i, r in enumerate(rows, 1):
        answers = json.loads(r["answers"])
        lines = [f"Respondent {i} ({r['email']}):"]
        for qid, qtext in q_map.items():
            ans = answers.get(qid, "N/A")
            lines.append(f"  Q: {qtext}")
            lines.append(f"  A: {ans}")
        formatted.append("\n".join(lines))
    prompt = f"""You are summarizing form responses for the form titled "{form['title']}".

Here are all {len(rows)} responses:

{chr(10).join(formatted)}

Please provide a well-structured summary with:
1. Overall participation overview
2. Key themes and patterns
3. Notable or standout answers
4. Actionable insights or recommendations

Be concise, clear, and insightful."""

    client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
    message = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}]
    )
    return {"summary": message.choices[0].message.content}