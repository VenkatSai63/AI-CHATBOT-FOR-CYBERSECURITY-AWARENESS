# AI Chatbot for Cybersecurity Awareness

A beginner-friendly, fully offline, locally runnable web project.

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python Flask
- **AI Logic:** Rule-based keyword matching over a predefined cybersecurity dataset (**chatbot_data.json**) 
- **Database:** JSON files (no paid APIs)

---

## Mini Project Abstract
AI Chatbot for Cybersecurity Awareness is an interactive educational web application that helps users learn practical cybersecurity safety concepts. It provides real-time responses about phishing, password security, social engineering, malware/ransomware, safe browsing, OTP scams, email security, cyberbullying awareness, privacy protection, fake website detection, public WiFi risks, and digital footprint awareness. The app runs locally using a rule-based offline dataset—perfect for college mini projects and internship demos.

## Objective of Project
- Educate users about cybersecurity threats.
- Spread awareness about phishing and online scams.
- Provide simple prevention steps.
- Build an interactive chat + quiz experience using Flask.

## Problem Statement
Many users lack cybersecurity awareness and fall for phishing emails, OTP scams, malicious downloads, and risky browsing practices. This results in account takeover, financial loss, and privacy exposure. This project provides an easy-to-use chatbot that teaches users how to recognize threats and stay safe.

## Future Scope
- ML-based phishing/scam detection.
- Multi-language support.
- Voice-enabled chatbot.
- Security dashboard with local threat indicators.

## Conclusion
This AI Cybersecurity Awareness Chatbot demonstrates a practical combination of Flask, responsive UI, and rule-based cybersecurity education, all runnable offline without external paid services.

---

## Features
- Responsive cyber-themed UI with sidebar navigation
- Chat interface like ChatGPT (avatars, typing indicator, auto-scroll)
- Cybersecurity tips cards
- FAQ section
- Quiz section (multiple choice, score, awareness level)
- Awareness score system (chat + quiz)
- Offline rule-based chatbot using keyword matching
- Local JSON storage (chatbot_data.json, questions.json)

---

## Technologies Used
- Python
- Flask
- HTML/CSS/JavaScript

---

## Installation Steps
1. Open terminal in the project folder:

```bash
cd "c:/Users/venkat sai/OneDrive/Desktop/CHATBOT/AI_Cybersecurity_Chatbot"
```

2. Create virtual environment (recommended):

```bash
python -m venv venv
```

3. Activate it:

**Windows (cmd):**
```bash
venv\\Scripts\\activate
```

4. Install dependencies:

```bash
pip install -r requirements.txt
```

---

## How to Run Project
Run the Flask app:

```bash
python app.py
```

Open the browser:

- **http://127.0.0.1:5000**

---

## Screenshots
(Add placeholders here)
- Screenshot 1: Landing page
- Screenshot 2: Chatbot response
- Screenshot 3: Quiz result

---

## Project Execution Commands
```bash
pip install -r requirements.txt
python app.py
```

---

## Troubleshooting Guide
1. **Flask app doesn’t start / port issue**
   - Stop the process using the port (5000) then restart.

2. **Module not found: flask**
   - Re-run: `pip install -r requirements.txt`

3. **JSON load error** (chatbot_data.json missing)
   - Ensure `chatbot_data.json` is in the project root.

4. **Frontend not loading / 404 errors**
   - Confirm `templates/index.html` and `static/style.css`, `static/script.js` exist.

---

## Full Folder Structure
```text
AI_Cybersecurity_Chatbot/
│
├── app.py
├── requirements.txt
├── chatbot_data.json
├── questions.json
├── README.md
│
├── static/
│   ├── style.css
│   └── script.js
│
├── templates/
│   └── index.html
│
└── quiz/
    └── questions.json
```

