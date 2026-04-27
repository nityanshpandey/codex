// js/terminal.js — Terminal UI + real code execution via Piston API

const PISTON_API = 'https://emkc.org/api/v2/piston';

const Terminal = {
  body:      null,
  input:     null,
  history:   [],
  histIdx:   -1,
  panel:     'terminal',

  init() {
    this.body  = document.getElementById('termBody');
    this.input = document.getElementById('termInput');
    this.welcome();
  },

  welcome() {
    this.addRaw(`<span class="t-success">Claude.IDE Terminal</span> &mdash; powered by Piston`);
    this.addRaw(`<span class="t-info">Type <code style="background:#1a1e25;padding:1px 4px;border-radius:3px">help</code> for available commands.</span>`);
    this.addLine('');
  },

  // ── Output helpers ──────────────────────────────────────────────────────

  addPrompt(cmd) {
    const d = document.createElement('div');
    d.className = 't-line';
    d.innerHTML = `<span class="t-prompt">$</span><span class="t-info" style="margin-left:6px">${this.esc(cmd)}</span>`;
    this.body.appendChild(d);
    this.scroll();
  },

  addLine(text, cls = 'output') {
    const d = document.createElement('div');
    d.className = 't-line';
    d.innerHTML = `<span class="t-${cls}" style="margin-left:16px">${this.esc(text)}</span>`;
    this.body.appendChild(d);
    this.scroll();
  },

  addRaw(html) {
    const d = document.createElement('div');
    d.className = 't-line';
    d.innerHTML = `<span style="margin-left:16px">${html}</span>`;
    this.body.appendChild(d);
    this.scroll();
  },

  clear() {
    this.body.innerHTML = '';
  },

  scroll() {
    this.body.scrollTop = this.body.scrollHeight;
  },

  esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  },

  // ── Code Execution ──────────────────────────────────────────────────────

  async execute(code, lang) {
    const langDef = LANGUAGES[lang] || LANGUAGES.python;
    const pistonLang    = langDef.pistonLang;
    const pistonVersion = langDef.pistonVersion;

    this.clear();
    this.addPrompt(`run ${FS.activeFile || 'code'}`);
    this.addLine('Sending to execution engine...', 'info');

    // Spinner
    let dots = 0;
    const spinner = setInterval(() => {
      const last = this.body.lastElementChild;
      if (last) last.querySelector('span').textContent = 'Running' + '.'.repeat(++dots % 4);
    }, 250);

    try {
      const res = await fetch(`${PISTON_API}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: pistonLang,
          version:  pistonVersion,
          files:    [{ content: code }],
        }),
      });

      clearInterval(spinner);

      if (!res.ok) {
        this.body.removeChild(this.body.lastElementChild);
        this.addLine(`API error: ${res.status} ${res.statusText}`, 'error');
        return;
      }

      const data = await res.json();
      this.body.removeChild(this.body.lastElementChild);

      const stdout = data.run?.stdout || '';
      const stderr = data.run?.stderr || '';
      const code_n = data.run?.code  ?? 0;

      if (stdout) stdout.trimEnd().split('\n').forEach(l => this.addLine(l, 'output'));
      if (stderr) stderr.trimEnd().split('\n').forEach(l => this.addLine(l, 'error'));
      if (!stdout && !stderr) this.addLine('(no output)', 'output');

      this.addLine('');
      this.addLine(`Process exited with code ${code_n}`, code_n === 0 ? 'success' : 'error');

    } catch (err) {
      clearInterval(spinner);
      this.body.removeChild(this.body.lastElementChild);
      this.addLine(`Execution failed: ${err.message}`, 'error');
      this.addLine('Is your internet connection active?', 'warn');
    }
  },

  // ── Built-in Commands ───────────────────────────────────────────────────

  builtins: {
    help() {
      Terminal.addRaw(`
        <table style="color:var(--text2);font-size:11px;line-height:1.8;border-collapse:collapse">
          <tr><td style="color:var(--accent);width:120px">run</td><td>Execute current file</td></tr>
          <tr><td style="color:var(--accent)">ls</td><td>List project files</td></tr>
          <tr><td style="color:var(--accent)">cat &lt;file&gt;</td><td>Print file contents</td></tr>
          <tr><td style="color:var(--accent)">lang &lt;name&gt;</td><td>Switch language</td></tr>
          <tr><td style="color:var(--accent)">langs</td><td>List available languages</td></tr>
          <tr><td style="color:var(--accent)">clear</td><td>Clear terminal</td></tr>
          <tr><td style="color:var(--accent)">pwd</td><td>Print working directory</td></tr>
          <tr><td style="color:var(--accent)">echo &lt;msg&gt;</td><td>Print message</td></tr>
        </table>
      `);
    },

    ls() {
      FS.list().forEach(f => {
        const act = f === FS.activeFile ? ' ← (active)' : '';
        Terminal.addRaw(`<span style="color:var(--blue)">${Terminal.esc(f)}</span><span style="color:var(--text3)">${act}</span>`);
      });
    },

    pwd() { Terminal.addLine('/home/user/claude-ide-project', 'output'); },

    clear() { Terminal.clear(); },

    langs() {
      Object.entries(LANGUAGES).forEach(([k, v]) => {
        Terminal.addRaw(`<span style="color:var(--accent)">${k}</span> <span style="color:var(--text3)">${v.label} ${v.pistonVersion}</span>`);
      });
    },

    echo(args) { Terminal.addLine(args.join(' '), 'output'); },

    cat(args) {
      const name = args[0];
      if (!name) { Terminal.addLine('Usage: cat <filename>', 'error'); return; }
      const file = FS.get(name);
      if (!file) { Terminal.addLine(`No such file: ${name}`, 'error'); return; }
      file.content.split('\n').forEach(l => Terminal.addLine(l, 'output'));
    },

    lang(args) {
      const l = args[0];
      if (!l || !LANGUAGES[l]) {
        Terminal.addLine(`Unknown language. Run "langs" to see options.`, 'error');
        return;
      }
      Editor.langSel.value = l;
      Editor.onLangChange(l);
      Terminal.addLine(`Switched to ${LANGUAGES[l].label}`, 'success');
    },

    run() {
      runCode();
    },
  },

  async handleCommand(raw) {
    const cmd  = raw.trim();
    if (!cmd) return;

    this.history.unshift(cmd);
    this.histIdx = -1;
    this.addPrompt(cmd);

    const parts = cmd.split(/\s+/);
    const name  = parts[0].toLowerCase();
    const args  = parts.slice(1);

    if (this.builtins[name]) {
      await this.builtins[name](args);
    } else {
      this.addLine(`Command not found: ${name}. Type "help" for commands.`, 'error');
    }
  },

  handleKey(e) {
    if (e.key === 'Enter') {
      const val = this.input.value;
      this.input.value = '';
      this.handleCommand(val);
    } else if (e.key === 'ArrowUp') {
      if (this.histIdx < this.history.length - 1) {
        this.histIdx++;
        this.input.value = this.history[this.histIdx] || '';
      }
    } else if (e.key === 'ArrowDown') {
      if (this.histIdx > 0) {
        this.histIdx--;
        this.input.value = this.history[this.histIdx] || '';
      } else {
        this.histIdx = -1;
        this.input.value = '';
      }
    }
  },
};

// ── Global helpers ─────────────────────────────────────────────────────────

function handleTermCmd(e)  { Terminal.handleKey(e); }
function clearTerminal()   { Terminal.clear(); }

async function runCode() {
  const btn  = document.getElementById('runBtn');
  btn.textContent = '⏹ Stop';
  btn.classList.add('running');

  const code = document.getElementById('codeInput').value;
  const lang = Editor.currentLang;

  await Terminal.execute(code, lang);

  btn.textContent = '▶ Run';
  btn.classList.remove('running');
}

function switchPanel(name, el) {
  document.querySelectorAll('.panel-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  // Future: swap panel content
}
