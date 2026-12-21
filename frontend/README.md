# Student Insight Portal — Frontend

AI-Based Student Academic Performance Prediction with Personalized Adaptive Learning and Career Guidance
Tirumala Engineering College · ECE · plain HTML + CSS + JavaScript (no build step).

## Run it
Open `index.html` in a browser (or run `python -m http.server 8000` inside this folder and visit http://localhost:8000). It is a single-page app: all screens live in `index.html` and switch without reloading (`#dashboard`, `#students`, `#predict`, `#risk`, `#learning`, `#career`).
Demo login: any email, password `tec@123`. Sample students are generated and stored in the browser.

## Screens (all inside index.html)
| Route | Purpose |
|---|---|
| `#login` | Staff login (Faculty / HOD / Counsellor / Admin) |
| `#dashboard` | Totals, at-risk count, subject averages, category chart |
| `#students` | Search, filter, sort, add, CSV import/export, student profile |
| `#predict` | Enter attendance, marks, assignments → category, confidence, risk, advice |
| `#risk` | At-risk list with reasons, High/Medium filter, counselling tracker |
| `#learning` | Weak-subject study plan with materials |
| `#career` | Career match %, skill gaps, skills to learn |

## Connect to the backend
Set `API_BASE` in `js/config.js` (e.g. `http://localhost:5000`). All calls live in `js/data.js` (`API` object).
Enable CORS on the backend. Send `Authorization: Bearer <token>`.

| Method | Endpoint | Request | Response |
|---|---|---|---|
| POST | `/api/login` | `{email, password, role}` | `{token, user:{name,email,role}}` |
| GET | `/api/students` | — | array of students |
| POST | `/api/students` | one student | saved student |
| POST | `/api/students/bulk` | array of students | `{count}` |
| POST | `/api/predict` | student input | student + prediction |

Student object:
```json
{ "id":1, "regd":"23NE1A0401", "name":"...", "section":"A", "branch":"ECE", "year":"IV",
  "attendance":82, "prev":71, "assignment":78,
  "subjects": {"Signals & Systems":70, "Digital Electronics":65, "Analog Circuits":72,
               "EM Waves":60, "Communication Systems":74, "Microprocessors":69},
  "category":"Good",
  "probs": {"Poor":0.01,"Average":0.12,"Good":0.80,"Excellent":0.07},
  "risk": false, "reasons": [] }
```
`category`, `probs`, `risk`, `reasons` come from your Random Forest model. If the backend omits them, the frontend falls back to a simple demo formula.

## Folder
```
frontend/
├── index.html          (single page: login + all 6 screens)
├── css/style.css
└── js/
    ├── config.js  data.js  layout.js (shell + router)
    ├── login.js dashboard.js students.js predict.js risk.js learning.js career.js
    └── vendor/chart.umd.js
```
Chart.js is bundled in js/vendor, so the app works offline (only the Inter font needs internet; it falls back to system fonts).
