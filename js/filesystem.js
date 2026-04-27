// js/filesystem.js — In-memory virtual file system with localStorage persistence

const FS = {
  files: {},          // { filename: { content, lang } }
  activeFile: null,
  STORAGE_KEY: 'claudeide_files',
  ACTIVE_KEY:  'claudeide_active',

  /**
   * Initialise: load from localStorage or create defaults.
   */
  init() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        this.files = JSON.parse(saved);
      }
    } catch (_) {}

    // Always ensure at least one default file exists
    if (Object.keys(this.files).length === 0) {
      this.createDefaultFiles();
    }

    try {
      const savedActive = localStorage.getItem(this.ACTIVE_KEY);
      this.activeFile = (savedActive && this.files[savedActive])
        ? savedActive
        : Object.keys(this.files)[0];
    } catch (_) {
      this.activeFile = Object.keys(this.files)[0];
    }
  },

  createDefaultFiles() {
    this.files = {
      'main.py': {
        content: LANGUAGES.python.defaultCode,
        lang: 'python',
      },
      'utils.js': {
        content: LANGUAGES.javascript.defaultCode,
        lang: 'javascript',
      },
      'README.md': {
        content: `# Claude.IDE Project\n\nAn AI-powered code editor with:\n- Multi-language support\n- Real code execution (Piston API)\n- Streaming Claude AI suggestions\n- Virtual file system\n\n## Getting Started\n\n1. Open a file from the explorer\n2. Write or paste your code\n3. Press ▶ Run to execute\n4. Ask Claude anything in the AI panel\n`,
        lang: 'python',
      },
    };
  },

  /**
   * Save current state to localStorage.
   */
  persist() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.files));
      localStorage.setItem(this.ACTIVE_KEY, this.activeFile || '');
    } catch (_) {}
  },

  /**
   * Get a file record. Returns null if not found.
   */
  get(name) {
    return this.files[name] || null;
  },

  /**
   * Create or overwrite a file.
   */
  set(name, content, lang) {
    this.files[name] = { content, lang: lang || extToLang(name) };
    this.persist();
  },

  /**
   * Delete a file. Returns the new active file name.
   */
  delete(name) {
    delete this.files[name];
    const keys = Object.keys(this.files);
    if (this.activeFile === name) {
      this.activeFile = keys[0] || null;
    }
    this.persist();
    return this.activeFile;
  },

  /**
   * Rename a file.
   */
  rename(oldName, newName) {
    if (!this.files[oldName] || this.files[newName]) return false;
    this.files[newName] = { ...this.files[oldName], lang: extToLang(newName) };
    delete this.files[oldName];
    if (this.activeFile === oldName) this.activeFile = newName;
    this.persist();
    return true;
  },

  /**
   * List all file names.
   */
  list() {
    return Object.keys(this.files);
  },

  /**
   * Switch active file. Saves content of current file first.
   */
  switchTo(name, currentContent, currentLang) {
    if (this.activeFile && this.files[this.activeFile]) {
      this.files[this.activeFile].content = currentContent;
      this.files[this.activeFile].lang    = currentLang;
    }
    this.activeFile = name;
    this.persist();
    return this.files[name];
  },

  /**
   * Save content of the active file.
   */
  saveActive(content, lang) {
    if (!this.activeFile) return;
    this.files[this.activeFile].content = content;
    this.files[this.activeFile].lang    = lang;
    this.persist();
  },
};
