// js/ai.js — Claude AI integration with streaming responses

const AI = {
  apiKey:   '',   // Set via setApiKey() or prompt on first use
  model:    'claude-sonnet-4-20250514',
  history:  [],   // Conversation history for multi-turn chat

  // ── API Key Management ──────────────────────────────────────────────────

  getApiKey() {
    if (this.apiKey) return this.apiKey;
    try { this.apiKey = localStorage.getItem('claudeide_apikey') || ''; } catch (_) {}
    return this.apiKey;
  },

  setApiKey(key) {
    this.apiKey = key.trim();
    try { localStorage.setItem('claudeide_apikey', this.apiKey); } catch (_) {}
  },

  promptForKey() {
    const key = prompt(
      'Enter your Anthropic API key to use Claude AI:\n(Get one at https://console.anthropic.com)',
      ''
    );
    if (key) this.setApiKey(key);
    return this.apiKey;
  },

  // ── Status helpers ──────────────────────────────────────────────────────

  setStatus(s, cls) {
    const el = document.getElementById('aiStatus');
    if (!el) return;
    el.textContent  = s;
    el.className    = `ai-status ${cls}`;
  },

  // ── Message rendering ───────────────────────────────────────────────────

  addMsg(html, type = 'claude') {
    const body = document.getElementById('aiBody');
    const d    = document.createElement('div');
    d.className = `ai-msg ${type}`;
    d.innerHTML  = html;
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    return d;
  },

  appendToMsg(el, html) {
    el.innerHTML += html;
    const body = document.getElementById('aiBody');
    body.scrollTop = body.scrollHeight;
  },

  // ── Core API Call with Streaming ────────────────────────────────────────

  async callClaude(userMessage, systemPrompt) {
    const key = this.getApiKey() || this.promptForKey();
    if (!key) {
      this.addMsg('⚠️ No API key set. Please enter your Anthropic API key.', 'claude');
      return null;
    }

    this.setStatus('● thinking', 'thinking');

    const messages = [
      ...this.history,
      { role: 'user', content: userMessage },
    ];

    const thinkingEl = this.addMsg(
      'Analyzing<span class="ai-cursor"></span>',
      'thinking'
    );

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key':    key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model:      this.model,
          max_tokens: 1024,
          system:     systemPrompt,
          stream:     true,
          messages,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: { message: res.statusText } }));
        thinkingEl.remove();
        const msg = err?.error?.message || res.statusText;
        this.addMsg(`⚠️ API error: ${msg}`, 'claude');
        if (res.status === 401) {
          this.apiKey = '';
          try { localStorage.removeItem('claudeide_apikey'); } catch (_) {}
          this.addMsg('Invalid API key — please try again.', 'claude');
        }
        this.setStatus('● error', 'error');
        return null;
      }

      // Stream the response
      thinkingEl.remove();
      const msgEl  = this.addMsg('', 'claude');
      let fullText = '';

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') break;
          try {
            const json = JSON.parse(data);
            if (json.type === 'content_block_delta' && json.delta?.type === 'text_delta') {
              fullText    += json.delta.text;
              msgEl.innerHTML = this.formatResponse(fullText);
              document.getElementById('aiBody').scrollTop =
                document.getElementById('aiBody').scrollHeight;
            }
          } catch (_) {}
        }
      }

      // Record to history
      this.history.push({ role: 'user',      content: userMessage });
      this.history.push({ role: 'assistant', content: fullText    });
      // Keep history bounded
      if (this.history.length > 20) this.history = this.history.slice(-20);

      this.setStatus('● ready', 'ready');
      return fullText;

    } catch (err) {
      thinkingEl.remove();
      this.addMsg(`⚠️ Network error: ${err.message}`, 'claude');
      this.setStatus('● error', 'error');
      return null;
    }
  },

  // ── Response Formatter ──────────────────────────────────────────────────

  formatResponse(text) {
    return text
      // Code blocks
      .replace(/```(\w*)\n?([\s\S]*?)```/g, (_, _lang, code) =>
        `<pre>${this.htmlEsc(code.trim())}</pre>`)
      // Inline code
      .replace(/`([^`]+)`/g, (_, c) => `<code>${this.htmlEsc(c)}</code>`)
      // Bold
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      // Italic
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      // Bullet points
      .replace(/^[•\-\*] (.+)$/gm, '<div style="margin:2px 0 2px 8px">• $1</div>')
      // Numbered lists
      .replace(/^\d+\. (.+)$/gm, '<div style="margin:2px 0 2px 8px">$&</div>')
      // Newlines → <br> (outside pre blocks)
      .replace(/\n/g, '<br>');
  },

  htmlEsc(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  },

  // ── System Prompt ───────────────────────────────────────────────────────

  systemPrompt() {
    const lang = Editor.currentLang;
    const def  = LANGUAGES[lang] || {};
    return `You are an expert ${def.label || lang} developer and coding assistant embedded in Claude.IDE — an AI-powered code editor.

You help users write, debug, refactor, explain, and optimize code. Be concise and precise.

Formatting rules:
- Use \`inline code\` for identifiers, function names, variable names
- Use triple-backtick code blocks for multi-line code snippets
- Use bullet points for lists
- Keep responses under 250 words unless more is truly needed
- Respond in the user's language

Current editor context:
- Language: ${def.label || lang}
- Active file: ${FS.activeFile || 'unknown'}`;
  },

  // ── Quick Actions ───────────────────────────────────────────────────────

  quickPrompts: {
    explain:   (code) => `Explain what this code does in plain English:\n\n\`\`\`\n${code}\n\`\`\``,
    refactor:  (code) => `Suggest and apply refactoring improvements to this code. Show the improved version:\n\n\`\`\`\n${code}\n\`\`\``,
    test:      (code) => `Generate a comprehensive test suite for this code:\n\n\`\`\`\n${code}\n\`\`\``,
    fix:       (code) => `Review this code for bugs, errors, and issues. Identify and fix them:\n\n\`\`\`\n${code}\n\`\`\``,
    docs:      (code) => `Add docstrings/comments to every function and class in this code:\n\n\`\`\`\n${code}\n\`\`\``,
    optimize:  (code) => `Identify performance bottlenecks and rewrite this code for better efficiency:\n\n\`\`\`\n${code}\n\`\`\``,
    security:  (code) => `Perform a security review of this code. Identify vulnerabilities and suggest fixes:\n\n\`\`\`\n${code}\n\`\`\``,
  },

  async trigger(action) {
    const code   = document.getElementById('codeInput').value.slice(0, 3000);
    const prompt = this.quickPrompts[action];
    if (!prompt) return;
    const msg = prompt(code || '(empty file)');
    this.addMsg(msg.split('\n')[0].replace(/`/g, ''), 'user');
    await this.callClaude(msg, this.systemPrompt());
  },

  // ── Manual Send ────────────────────────────────────────────────────────

  async send() {
    const input = document.getElementById('aiInput');
    const msg   = input.value.trim();
    if (!msg) return;

    input.value = '';
    input.style.height = 'auto';

    const code = document.getElementById('codeInput').value.slice(0, 2000);
    const full = code
      ? `${msg}\n\nCurrent code:\n\`\`\`\n${code}\n\`\`\``
      : msg;

    this.addMsg(msg, 'user');
    await this.callClaude(full, this.systemPrompt());
  },

  // ── Clear History ───────────────────────────────────────────────────────

  clearHistory() {
    this.history = [];
    document.getElementById('aiBody').innerHTML = '';
    this.addMsg('Conversation cleared. Start fresh!', 'claude');
  },
};

// ── Global helpers ─────────────────────────────────────────────────────────

function sendAI()            { AI.send(); }
function triggerAI(action)   { AI.trigger(action); }
