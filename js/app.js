// js/app.js — Bootstrap: wire everything together on DOMContentLoaded

document.addEventListener('DOMContentLoaded', () => {

  // 1. Init file system
  FS.init();

  // 2. Init editor
  Editor.init();

  // 3. Init terminal
  Terminal.init();

  // 4. Load the active file into the editor
  const activeFile = FS.get(FS.activeFile);
  if (activeFile) {
    Editor.currentLang        = activeFile.lang || 'python';
    Editor.input.value        = activeFile.content || '';
    Editor.langSel.value      = Editor.currentLang;
    Editor.renderAll();
    document.getElementById('statusLang').textContent =
      (LANGUAGES[Editor.currentLang] || {}).label || Editor.currentLang;
    document.getElementById('statusFile').textContent = FS.activeFile || '';
  }

  // 5. Render tabs + file list
  Editor.renderTabs();

  // 6. Language selector change
  document.getElementById('langSelect').addEventListener('change', (e) => {
    Editor.onLangChange(e.target.value);
  });

  // 7. Global keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd+` — focus terminal
    if ((e.ctrlKey || e.metaKey) && e.key === '`') {
      e.preventDefault();
      document.getElementById('termInput').focus();
    }
    // Ctrl/Cmd+Shift+P — focus AI input
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
      e.preventDefault();
      document.getElementById('aiInput').focus();
    }
    // Escape — close modal if open
    if (e.key === 'Escape') {
      closeModal();
    }
  });

  // 8. Auto-resize AI input textarea
  const aiInput = document.getElementById('aiInput');
  aiInput.addEventListener('input', () => {
    aiInput.style.height = 'auto';
    aiInput.style.height = Math.min(aiInput.scrollHeight, 120) + 'px';
  });

  // 9. Welcome message
  Terminal.addLine('');
  Terminal.addLine('Press ▶ Run or Ctrl+Enter to execute code.', 'info');
  Terminal.addLine('Type "help" for terminal commands.', 'info');
});
