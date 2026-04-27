# Claude.IDE 🤖

An AI-powered, browser-based code editor with **Claude AI integration**, **real code execution**, **multi-language support**, and a **virtual file system** — all in a single HTML/CSS/JS project with no build step required.

![Claude.IDE Screenshot](https://i.imgur.com/placeholder.png)

## ✨ Features

| Feature | Details |
|---|---|
| 🤖 **Claude AI Panel** | Streaming AI responses, multi-turn conversation, context-aware suggestions |
| ▶ **Real Execution** | Runs code via the [Piston API](https://github.com/engineer-man/piston) — no backend needed |
| 🌐 **8 Languages** | Python, JavaScript, TypeScript, Go, Rust, C++, Java, Bash |
| 🎨 **Syntax Highlighting** | Custom tokenizer for each language |
| 📁 **Virtual File System** | Multi-file editor with localStorage persistence |
| ⌨️ **Smart Editor** | Tab indent/dedent, auto-close brackets, Ctrl+S save, Ctrl+Enter run |
| 🖥️ **Terminal** | Built-in terminal with command history and shell-like commands |
| 💾 **Auto-save** | All edits persisted to localStorage automatically |

## 🚀 Quick Start

### Option 1 — Open directly in browser

```bash
git clone https://github.com/YOUR_USERNAME/claude-ide.git
cd claude-ide
open index.html   # macOS
# or: xdg-open index.html (Linux)
# or: start index.html (Windows)
```

> ⚠️ Some browsers block `fetch()` on `file://` URLs. Use Option 2 for best results.

### Option 2 — Local dev server (recommended)

```bash
# Python
python -m http.server 3000

# Node.js
npx serve .

# Then open http://localhost:3000
```

### Option 3 — Deploy to GitHub Pages

1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Set source to `main` branch, root `/`
4. Your editor will be live at `https://YOUR_USERNAME.github.io/claude-ide`

## 🔑 Claude API Key

On first use of the AI panel, you'll be prompted for your **Anthropic API key**.

1. Get a key at [console.anthropic.com](https://console.anthropic.com)
2. Paste it into the prompt — it's saved to `localStorage` for future sessions
3. Your key never leaves your browser

> ⚠️ **Security note**: Using API keys directly in the browser is fine for personal/local use. For a public deployment, proxy requests through a backend server and store the key server-side.

## 📁 Project Structure

```
claude-ide/
├── index.html          # App shell + layout
├── css/
│   └── style.css       # All styles (dark theme, syntax colors, layout)
└── js/
    ├── languages.js    # Language definitions, token rules, default snippets
    ├── highlight.js    # Syntax highlighting engine
    ├── filesystem.js   # Virtual file system with localStorage
    ├── editor.js       # Editor logic (tabs, keys, rendering)
    ├── terminal.js     # Terminal UI + Piston API execution
    ├── ai.js           # Claude AI integration (streaming)
    └── app.js          # Bootstrap + wiring
```

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl/Cmd + Enter` | Run code |
| `Ctrl/Cmd + S` | Save file |
| `Ctrl/Cmd + \`` | Focus terminal |
| `Ctrl/Cmd + Shift + P` | Focus AI input |
| `Tab` | Indent (or indent selection) |
| `Shift + Tab` | Dedent |
| `Escape` | Close modal |

## 🖥️ Terminal Commands

| Command | Description |
|---|---|
| `run` | Execute current file |
| `ls` | List project files |
| `cat <file>` | Print file contents |
| `lang <name>` | Switch language |
| `langs` | List available languages |
| `clear` | Clear terminal |
| `pwd` | Print working directory |
| `echo <msg>` | Print message |
| `↑ / ↓` | Navigate command history |

## 🤖 AI Quick Actions

Accessible via the **sidebar** or **quick action buttons**:

- **Explain code** — Plain-English explanation of your code
- **Refactor** — Suggestions + improved version
- **Generate tests** — Full test suite for your code
- **Fix bugs** — Bug detection and fixes
- **Add docstrings** — Documentation for all functions/classes
- **Optimize** — Performance improvements
- **Security review** — Vulnerability analysis

## 🌍 Supported Languages & Runtimes

| Language | Runtime | Version |
|---|---|---|
| Python | CPython | 3.10 |
| JavaScript | Node.js | 18.15 |
| TypeScript | ts-node | 5.0 |
| Go | Go | 1.20 |
| Rust | rustc | 1.68 |
| C++ | GCC | 10.2 |
| Java | OpenJDK | 15 |
| Bash | GNU Bash | 5.2 |

*Execution powered by [Piston](https://github.com/engineer-man/piston) — a free, open-source code execution engine.*

## 🛠️ Customization

### Add a new language

In `js/languages.js`, add an entry to the `LANGUAGES` object:

```javascript
mylang: {
  label: 'My Language',
  icon: '🔥',
  pistonLang: 'mylang',      // Piston language identifier
  pistonVersion: '1.0.0',   // Piston runtime version
  ext: '.ml',
  comment: '//',
  indent: '  ',
  tokens: [
    [/\/\/.*/g, 'cmt'],      // Comments
    [/\b(fn|let)\b/g, 'kw'], // Keywords
    // ...
  ],
  defaultCode: `// My Language\n`,
},
```

### Change the theme

Edit the CSS variables in `css/style.css`:

```css
:root {
  --bg:     #0d0f12;  /* main background */
  --accent: #64ffda;  /* green accent */
  --accent2: #7c3aed; /* purple (AI / status bar) */
  /* ... */
}
```

## 🤝 Contributing

1. Fork this repo
2. Create a branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Submit a pull request

Bug reports and feature requests welcome via [Issues](https://github.com/YOUR_USERNAME/claude-ide/issues).

## 📄 License

MIT © Your Name

---

Built with ❤️ using the [Anthropic Claude API](https://anthropic.com) and [Piston](https://github.com/engineer-man/piston).
