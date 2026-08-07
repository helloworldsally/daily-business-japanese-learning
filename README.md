# Daily Business Japanese Learning

A lightweight, browser-based learning tool for **business Japanese in the software industry**. Practice vocabulary, sentences, email templates, and Japanese typing — no install, no backend, no build step.

## Features

| Module | Description |
|--------|-------------|
| **Dashboard** | Stats overview, tag cloud, and check-in history |
| **Vocabulary Cards** | Flashcards with random/sequential modes and tag filters |
| **Sentence Cards** | Common phrases for meetings, development, feedback, and more |
| **Glossary** | Searchable table of all entries with category and tag filters |
| **Email Templates** | Bilingual (JA/CN) business email examples for software teams |
| **Typing Practice** | Real-time input comparison, accuracy, WPM, auto-advance on completion |
| **Daily Check-in** | Streak tracking stored in `localStorage` |

## Quick Start

This project loads data via `fetch()`, so it **must be served over HTTP** — opening `index.html` directly in the browser will not work.

```bash
cd daily-business-japanese-learning
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

### Alternative servers

```bash
# Node.js
npx serve .

# Python (different port)
python3 -m http.server 3000
```

## Project Structure

```
daily-business-japanese-learning/
├── index.html          # Main page and layout
├── data.json           # All learning content (vocab, sentences, emails)
├── css/
│   └── style.css       # Styles (responsive sidebar, flashcards, tables)
└── js/
    ├── app.js          # Entry point: data loading, navigation, dashboard
    ├── cards.js        # Vocabulary & sentence flashcards
    ├── glossary.js     # Searchable glossary table
    ├── email.js        # Email template list and detail view
    ├── typing.js       # Typing practice with live feedback
    └── checkin.js      # Daily check-in and streak logic
```

## Content Overview

All learning material lives in `data.json` under an `items` array. Current content includes:

- **65** vocabulary terms (会議, デプロイ, スプリント, CI/CD, …)
- **35** sentence examples (meetings, dev, ops, business)
- **15** email templates (incident reports, quotes, code review requests, …)

Tags cover domains like `会议`, `开发`, `运维`, `商务`, `项目管理`, `技术`, etc.

## Data Format

Each item in `data.json` follows this schema:

```json
{
  "id": 1,
  "category": "词汇",
  "content_ja": "会議",
  "content_cn": "会议",
  "tags": ["会议", "日常"]
}
```

| Field | Values | Description |
|-------|--------|-------------|
| `category` | `词汇`, `句子`, `邮件` | Content type |
| `content_ja` | string | Japanese text (emails may include `件名:` and newlines) |
| `content_cn` | string | Chinese translation |
| `tags` | string[] | Filterable topic labels |

To add content, append a new object with a unique `id` to the `items` array and refresh the page.

## How It Works

- **Pure static site** — HTML, CSS, and vanilla JavaScript only
- **No dependencies** — no npm, pip, or bundler required
- **Client-side storage** — check-in records persist in `localStorage` under the key `jp_business_checkin`
- **Responsive UI** — collapsible sidebar on mobile

## Suggested Learning Flow

1. Review a few **vocabulary cards** each day
2. Read **sentence cards** for context in real scenarios
3. Browse **email templates** for writing patterns
4. Use **typing practice** to build Japanese input muscle memory
5. Tap **今日打卡** to keep your streak going

## License

No license specified yet. All rights reserved by the repository owner unless otherwise noted.
