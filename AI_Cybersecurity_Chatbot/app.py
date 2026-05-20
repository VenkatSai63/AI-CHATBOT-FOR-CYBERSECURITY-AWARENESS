from __future__ import annotations

import json
import os
import re
from difflib import SequenceMatcher
from typing import Any, Dict, List, Tuple

from flask import Flask, jsonify, render_template, request
from werkzeug.exceptions import BadRequest


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "chatbot_data.json")
QUIZ_PATH = os.path.join(BASE_DIR, "quiz", "questions.json")


def _load_json(path: str) -> Dict[str, Any]:
    if not os.path.exists(path):
        raise FileNotFoundError(f"Missing JSON file: {path}")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


app = Flask(__name__)

# Load dataset at startup for offline usage.
CHATBOT_DATA: Dict[str, Any] = _load_json(DATA_PATH)


def normalize_text(text: str) -> str:
    """Lowercase + normalize whitespace."""
    text = text.lower().strip()
    text = re.sub(r"\s+", " ", text)
    return text


def build_synonym_map() -> Dict[str, str]:
    """Small set of spelling/variation handling (no external NLP libs)."""
    return {
        "phishing": "phishing",
        "fake email": "phishing",
        "scam mail": "phishing",
        "password": "password_security",
        "strong password": "password_security",
        "2fa": "password_security",
        "mfa": "password_security",
        "social engineering": "social_engineering",
        "malware": "malware_ransomware",
        "ransomware": "malware_ransomware",
        "safe browsing": "safe_browsing",
        "otp": "otp_scams",
        "one time password": "otp_scams",
        "email security": "email_security",
        "cyberbullying": "cyberbullying",
        "privacy": "privacy_protection",
        "fake website": "fake_website_detection",
        "public wifi": "public_wifi_risks",
        "public wi-fi": "public_wifi_risks",
        "digital footprint": "digital_footprint",
    }


SYN_MAP = build_synonym_map()


def token_set(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9]+", text.lower()))


def keyword_score(user_text: str, keywords: List[str]) -> float:
    """Score by keyword presence + fuzzy similarity for each keyword."""
    text_norm = normalize_text(user_text)
    text_tokens = token_set(text_norm)

    best = 0.0
    for kw in keywords:
        kw_norm = normalize_text(kw)
        kw_tokens = token_set(kw_norm)

        # Exact-ish presence: any shared token boosts score.
        shared = len(text_tokens.intersection(kw_tokens))
        if shared > 0:
            best = max(best, 0.5 + 0.1 * min(shared, 5))

        # Phrase similarity: whole keyword string.
        sim = SequenceMatcher(None, text_norm, kw_norm).ratio()
        best = max(best, sim)

        # Substring match for short keywords/phrases.
        if kw_norm and kw_norm in text_norm:
            best = max(best, 0.95)

    return min(best, 1.0)


def find_best_intent(user_text: str) -> Tuple[str, float]:
    text_norm = normalize_text(user_text)

    # First: direct synonym map detection.
    for phrase, intent in SYN_MAP.items():
        if phrase in text_norm:
            return intent, 1.0

    best_intent = "fallback"
    best_score = 0.0

    for intent, payload in CHATBOT_DATA.items():
        if intent == "fallback":
            continue
        keywords = payload.get("keywords", [])
        if not isinstance(keywords, list):
            continue
        score = keyword_score(text_norm, keywords)
        if score > best_score:
            best_score = score
            best_intent = intent

    return best_intent, best_score


def render_response(intent: str) -> Dict[str, Any]:
    payload = CHATBOT_DATA.get(intent, CHATBOT_DATA.get("fallback"))

    response = payload.get("response", CHATBOT_DATA["fallback"]["response"])
    tips = payload.get("tips", [])

    return {
        "intent": intent,
        "response": response,
        "tips": tips if isinstance(tips, list) else [],
    }


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/quiz")
def api_quiz():
    quiz_questions = _load_json(QUIZ_PATH)
    return jsonify(quiz_questions)


@app.post("/api/chat")
def api_chat():
    if not request.is_json:
        raise BadRequest("Request must be JSON")

    data = request.get_json(silent=True) or {}
    user_message = data.get("message", "")
    if not isinstance(user_message, str) or not user_message.strip():
        raise BadRequest("Missing or invalid 'message'")

    intent, score = find_best_intent(user_message)

    # Threshold for fallback.
    if score < 0.35:
        intent = "fallback"

    return jsonify(render_response(intent))


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    # Local run: http://127.0.0.1:5000
    app.run(host="127.0.0.1", port=5000, debug=True)

