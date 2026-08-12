# Daily Business Japanese Learning

A lightweight, browser-based learning tool for **business Japanese in the software industry**. Practice vocabulary, sentences, email templates, and Japanese typing — no install, no backend, no build step.

## Documentation

| Document | Description |
|----------|-------------|
| **[User Guide (中文)](docs/USER_GUIDE.md)** | Full feature walkthrough with screenshots |
| **[Project Showcase / AI Vibe Coding](docs/SHOWCASE.md)** | Portfolio & interview talking points |

## Features

| Module | Description |
|--------|-------------|
| **Dashboard** | Stats overview, tag cloud, and check-in history |
| **Vocabulary Cards** | Flashcards with random/sequential modes and tag filters |
| **Sentence Cards** | Common phrases for meetings, development, feedback, and more |
| **Glossary** | Searchable table of all entries with category and tag filters |
| **Email Templates** | Bilingual (JA/CN) business email examples for software teams |
| **Typing Practice** | Virtual romaji keyboard, kana/syllable drills, WPM tracking |
| **Theme** | 8 presets + custom primary/accent colors + dark mode |
| **Daily Check-in** | Streak tracking stored in `localStorage` |

## Quick Start

This project loads data via `fetch()`, so it **must be served over HTTP** — opening `index.html` directly in the browser will not work.

```bash
cd daily-business-japanese-learning
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

> **注意**：如果本机 8080 端口已在运行「商务韩语」站点，浏览器里看到的会是韩文词汇（如 `회의`）。请先停止韩语项目的服务，或改用其他端口，例如：
>
> ```bash
> python3 -m http.server 8081
> ```
>
> 然后访问 **http://localhost:8081**，并确认页面标题为「商务日语学习 · 软件行业」、侧边栏 Logo 为「日」。

## Project Structure

```
daily-business-japanese-learning/
├── index.html
├── data.json                    # Vocab, sentences, emails (115 items)
├── data/kana-basics.json        # Kana & syllables (99 items)
├── css/style.css
├── js/
│   ├── app.js                   # Entry point
│   ├── cards.js                 # Flashcards
│   ├── glossary.js              # Glossary search
│   ├── email.js                 # Email templates
│   ├── typing.js                # Typing practice
│   ├── keyboard.js              # Virtual romaji keyboard
│   ├── theme.js                 # Theme switcher
│   └── checkin.js               # Daily check-in
├── docs/
│   ├── USER_GUIDE.md            # User guide (中文)
│   ├── SHOWCASE.md              # Portfolio / vibe coding showcase
│   └── screenshots/             # UI screenshots
└── scripts/capture-screenshots.mjs
```

## Content Overview

- **65** vocabulary terms · **35** sentences · **15** email templates
- **69** kana + **30** syllable typing drills
- Tags: 会议, 开发, 运维, 商务, 项目管理, 技术, …

## Suggested Learning Flow

1. **Typing** — Start with kana & syllables (romaji keyboard)
2. **Vocabulary & sentences** — Flashcards with tag filters
3. **Emails** — Read bilingual templates for real scenarios
4. **Check-in** — Keep your daily streak

## Regenerate Screenshots

```bash
python3 -m http.server 8080          # terminal 1
npm install playwright               # first time only
node scripts/capture-screenshots.mjs # terminal 2
```

## License

No license specified yet. All rights reserved by the repository owner unless otherwise noted.
