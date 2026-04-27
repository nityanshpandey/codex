// js/editor.js — Code editor: rendering, tabs, keyboard shortcuts

const Editor = {
  currentLang: 'python',

  // ── DOM refs (populated in init) ──────────────────────────────────────
  input:    null,
  display:  null,
  lineNums: null,
  langSel:  null,
  tabBar:   null,
  fileList: null,

  init() {
    this.input    = document.getElementById('codeInput');
    this.display  = document.getElementById('highlight');
    this.lineNums = document.getElementById('lineNums');
    this.langSel  = document.getElementById('langSelect');
    this.tabBar   = document.getElementById('tabBar');
    this.fileList = document.getElementById('fileList');
  },

  // ── Render ─────────────────────────────────────────────────────────────

  renderAll() {
    const code = this.input.value;
    this.display.innerHTML = highlight(code, this.currentLang) + '\n';
    this.renderLineNums(code);
  },

  renderLineNums(code) {
    const count    = code.split('\n').length;
    const lines    = this.input.value.slice(0, this.input.selectionStart || 0).split('\n');
    const curLine  = lines.length;
    this.lineNums.innerHTML = Array.from({ length: count }, (_, i) => {
      const n   = i + 1;
      const cls = n === curLine ? 'line-num current' : 'line-num';
      return `<div class="${cls}">${n}</div>`;
    }).join('');
  },

  // ── Tabs & File List ───────────────────────────────────────────────────

  renderTabs() {
    const files  = FS.list();
    const active = FS.activeFile;

    this.tabBar.innerHTML = files.map(name => {
      const lang  = (FS.get(name) || {}).lang || 'python';
      const color = this.langColor(lang);
      const act   = name === active ? ' active' : '';
      return `
        <div class="tab${act}" data-file="${name}" onclick="Editor.openFile('${name}')">
          <span class="tab-dot" style="background:${color}"></span>
          ${name}
          <span class="tab-close" onclick="event.stopPropagation();Editor.closeFile('${name}')" title="Close">✕</span>
        </div>`;
    }).join('');

    // File explorer
    this.fileList.innerHTML = files.map(name => {
      const act = name === active ? ' active' : '';
      return `
        <div class="file-item${act}" onclick="Editor.openFile('${name}')">
          <span class="file-icon">${getFileIcon(name)}</span>
          ${name}
          <button class="file-delete" onclick="event.stopPropagation();Editor.deleteFile('${name}')" title="Delete">✕</button>
        </div>`;
    }).join('');
  },

  langColor(lang) {
    const colors = {
      python: '#64ffda', javascript: '#fbbf24', typescript: '#60a5fa',
      go: '#34d399', rust: '#fb923c', cpp: '#f472b6',
      java: '#a78bfa', bash: '#8892a4',
    };
    return colors[lang] || '#8892a4';
  },

  // ── File Operations ────────────────────────────────────────────────────

  loadFile(file) {
    this.currentLang      = file.lang || 'python';
    this.input.value      = file.content || '';
    this.langSel.value    = this.currentLang;
    this.renderAll();

    // Update status bar
    document.getElementById('statusLang').textContent =
      (LANGUAGES[this.currentLang] || {}).label || this.currentLang;
    document.getElementById('statusFile').textContent = FS.activeFile || '';
  },

  openFile(name) {
    const current = this.input.value;
    const file    = FS.switchTo(name, current, this.currentLang);
    if (!file) return;
    this.loadFile(file);
    this.renderTabs();
  },

  closeFile(name) {
    if (FS.list().length === 1) {
      Terminal.addLine('Cannot close the last file.', 'error');
      return;
    }
    const newActive = FS.delete(name);
    if (newActive) this.openFile(newActive);
    this.renderTabs();
  },

  deleteFile(name) {
    if (!confirm(`Delete "${name}"?`)) return;
    this.closeFile(name);
  },

  saveCurrentFile() {
    FS.saveActive(this.input.value, this.currentLang);
    Terminal.addLine(`Saved ${FS.activeFile}`, 'success');
  },

  // ── Language Change ────────────────────────────────────────────────────

  onLangChange(lang) {
    this.currentLang = lang;
    if (FS.activeFile) {
      FS.files[FS.activeFile].lang = lang;
      FS.persist();
    }
    this.renderAll();
    document.getElementById('statusLang').textContent =
      (LANGUAGES[lang] || {}).label || lang;
  },

  // ── New File ───────────────────────────────────────────────────────────

  showNewFileModal() {
    document.getElementById('newFileModal').style.display = 'flex';
    setTimeout(() => document.getElementById('newFileName').focus(), 50);
  },

  createNewFile() {
    const nameEl = document.getElementById('newFileName');
    const name   = nameEl.value.trim();
    if (!name) return;
    if (FS.get(name)) {
      alert(`"${name}" already exists.`);
      return;
    }
    const lang    = extToLang(name);
    const content = (LANGUAGES[lang] || {}).defaultCode || `// ${name}\n`;
    FS.set(name, content, lang);
    closeModal();
    nameEl.value = '';
    this.openFile(name);
    this.renderTabs();
  },

  // ── Key Handling ───────────────────────────────────────────────────────

  handleKey(e) {
    const t = e.target;

    // Tab → indent
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = t.selectionStart;
      const end   = t.selectionEnd;
      const indent = (LANGUAGES[this.currentLang] || {}).indent || '    ';

      if (e.shiftKey) {
        // Shift+Tab → dedent selected lines
        const before = t.value.slice(0, start);
        const sel    = t.value.slice(start, end);
        const after  = t.value.slice(end);
        const deindented = sel.replace(new RegExp(`^${indent}`, 'gm'), '');
        t.value = before + deindented + after;
        t.selectionStart = start;
        t.selectionEnd   = start + deindented.length;
      } else {
        t.value = t.value.slice(0, start) + indent + t.value.slice(end);
        t.selectionStart = t.selectionEnd = start + indent.length;
      }
      this.renderAll();
      return;
    }

    // Ctrl/Cmd+S → save
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      this.saveCurrentFile();
      return;
    }

    // Ctrl/Cmd+Enter → run
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runCode();
      return;
    }

    // Auto-close brackets/quotes
    const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
    if (pairs[e.key]) {
      const start = t.selectionStart;
      const end   = t.selectionEnd;
      if (start === end) {
        // Only auto-close when cursor is at end of line or before whitespace
        const nextChar = t.value[end];
        if (!nextChar || /[\s)\]},;]/.test(nextChar)) {
          e.preventDefault();
          const open  = e.key;
          const close = pairs[e.key];
          t.value = t.value.slice(0, start) + open + close + t.value.slice(end);
          t.selectionStart = t.selectionEnd = start + 1;
          this.renderAll();
          return;
        }
      }
    }

    // Update cursor position in status bar
    requestAnimationFrame(() => {
      const lines = t.value.slice(0, t.selectionStart).split('\n');
      document.getElementById('cursorPos').textContent =
        `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`;
      this.renderLineNums(t.value);
    });
  },

  onInput() {
    this.renderAll();
    // Auto-save on change
    FS.saveActive(this.input.value, this.currentLang);
  },

  syncScroll(el) {
    this.display.scrollTop  = el.scrollTop;
    this.display.scrollLeft = el.scrollLeft;
    this.lineNums.scrollTop = el.scrollTop;
  },
};

// ── Global helpers called from HTML ─────────────────────────────────────

function onCodeChange()       { Editor.onInput(); }
function handleEditorKey(e)   { Editor.handleKey(e); }
function syncScroll(el)       { Editor.syncScroll(el); }
function saveCurrentFile()    { Editor.saveCurrentFile(); }
function newFile()            { Editor.showNewFileModal(); }
function createNewFile()      { Editor.createNewFile(); }
function closeModal()         { document.getElementById('newFileModal').style.display = 'none'; }
