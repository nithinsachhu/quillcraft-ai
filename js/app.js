// =========================================================================
// NAVIGATION, ROUTER & ACTIONS
// =========================================================================
function init() {
  renderSidebar();
  updateApiBadge();
  updateSavedCount();
  renderWorkspace();
}

function renderSidebar() {
  const nav = document.getElementById('sidebar-nav');
  nav.innerHTML = TOOLS.map(t => {
    const active = state.activeTool === t.id;
    return `
      <button onclick="switchTool('${t.id}')" class="w-16 py-2 rounded-xl flex flex-col items-center justify-center transition ${
        active
          ? 'bg-emerald-100/80 text-emerald-700 font-semibold'
          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/80'
      }">
        <svg class="w-5 h-5 mb-1 ${active ? 'text-emerald-600' : ''}" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
          ${t.icon}
        </svg>
        <span class="text-[10px] leading-tight text-center px-0.5">${t.label}</span>
      </button>
    `;
  }).join('');
}

function switchTool(toolId, prefillText = '') {
  state.activeTool = toolId;
  const toolObj = TOOLS.find(t => t.id === toolId);
  const titleEl = document.getElementById('header-title');

  if (titleEl) {
    if (toolId === 'home') {
      titleEl.className = 'font-poppins text-lg font-bold tracking-tight text-slate-900';
      titleEl.innerHTML = 'Quill<span class="text-emerald-700">Craft</span>';
    } else {
      titleEl.className = 'text-base font-bold text-slate-900';
      titleEl.textContent = toolObj ? toolObj.label : 'QuillCraft AI';
    }
  }

  if (prefillText) {
    if (toolId === 'paraphraser') state.paraInput = prefillText;
    if (toolId === 'grammar') state.grammarInput = prefillText;
    if (toolId === 'humanizer') state.humanInput = prefillText;
    if (toolId === 'detector') state.detectInput = prefillText;
    if (toolId === 'summarizer') state.sumInput = prefillText;
    if (toolId === 'flow') state.flowContent = prefillText;
  }

  renderSidebar();
  renderWorkspace();
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('opacity-0');
  setTimeout(() => toast.classList.add('opacity-0'), 2400);
}

function renderWorkspace() {
  const ws = document.getElementById('workspace');
  switch (state.activeTool) {
    case 'home': ws.innerHTML = renderHomeView(); break;
    case 'grammar': ws.innerHTML = renderGrammarView(); break;
    case 'paraphraser': ws.innerHTML = renderParaphraserView(); break;
    case 'humanizer': ws.innerHTML = renderHumanizerView(); break;
    case 'detector': ws.innerHTML = renderDetectorView(); break;
    case 'summarizer': ws.innerHTML = renderSummarizerView(); break;
    case 'translator': ws.innerHTML = renderTranslatorView(); break;
    case 'citation': ws.innerHTML = renderCitationView(); break;
    case 'flow': ws.innerHTML = renderFlowView(); break;
    case 'projects': ws.innerHTML = renderProjectsView(); break;
  }
}

function launchFromHome(targetTool) {
  const val = document.getElementById('home-prompt')?.value.trim() || '';
  switchTool(targetTool, val);
}

// =========================================================================
// PROJECTS & LOCAL STORAGE
// =========================================================================
function updateSavedCount() {
  document.getElementById('saved-count').textContent = state.docs.length;
}

function createNewDoc() {
  const id = 'doc_' + Date.now();
  const newDoc = {
    id,
    title: 'Untitled Document',
    content: '',
    updatedAt: new Date().toLocaleDateString()
  };
  state.docs.unshift(newDoc);
  state.currentDocId = id;
  state.flowTitle = newDoc.title;
  state.flowContent = '';
  localStorage.setItem('quillcraft_docs', JSON.stringify(state.docs));
  updateSavedCount();
  switchTool('flow');
  showToast('Created new document');
}

function saveFlowDoc() {
  if (!state.currentDocId) {
    state.currentDocId = 'doc_' + Date.now();
    state.docs.unshift({
      id: state.currentDocId,
      title: state.flowTitle || 'Untitled Document',
      content: state.flowContent,
      updatedAt: new Date().toLocaleDateString()
    });
  } else {
    const idx = state.docs.findIndex(d => d.id === state.currentDocId);
    if (idx > -1) {
      state.docs[idx].title = state.flowTitle || 'Untitled Document';
      state.docs[idx].content = state.flowContent;
      state.docs[idx].updatedAt = new Date().toLocaleDateString();
    }
  }
  localStorage.setItem('quillcraft_docs', JSON.stringify(state.docs));
  updateSavedCount();
}

function openDoc(id) {
  const doc = state.docs.find(d => d.id === id);
  if (!doc) return;
  state.currentDocId = doc.id;
  state.flowTitle = doc.title;
  state.flowContent = doc.content;
  switchTool('flow');
}

function deleteDoc(id, e) {
  e.stopPropagation();
  state.docs = state.docs.filter(d => d.id !== id);
  localStorage.setItem('quillcraft_docs', JSON.stringify(state.docs));
  updateSavedCount();
  renderWorkspace();
  showToast('Document deleted');
}

// =========================================================================
// TOOL ACTION HANDLERS
// =========================================================================
async function runGrammarCheck() {
  const text = state.grammarInput.trim();
  if (!text) return showToast('Please enter some text first');

  const btn = document.getElementById('grammar-check-btn');
  if (btn) btn.innerHTML = `<span class="animate-pulse">Checking...</span>`;

  try {
    const raw = await callBackend({ action: 'grammar_check', text });
    const parsed = JSON.parse(raw);

    state.grammarResult = {
      score: parsed.score ?? 85,
      correctedText: parsed.correctedText || text,
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : []
    };
    state.grammarMode = 'Standard';
    state.grammarModeCache = { Standard: state.grammarResult.correctedText };
    renderWorkspace();
  } catch (err) {
    showToast(err.message);
    renderWorkspace();
  }
}

async function selectGrammarMode(mode) {
  if (!state.grammarResult) return;
  state.grammarMode = mode;

  if (state.grammarModeCache[mode]) {
    renderWorkspace();
    return;
  }

  state.grammarLoadingMode = true;
  renderWorkspace();

  try {
    const baseText = state.grammarResult.correctedText;
    const rewritten = await callBackend({
      action: 'grammar_mode',
      text: baseText,
      mode
    });
    state.grammarModeCache[mode] = rewritten.replace(/^["']|["']$/g, '');
  } catch (err) {
    showToast(err.message);
    state.grammarMode = 'Standard';
  } finally {
    state.grammarLoadingMode = false;
    renderWorkspace();
  }
}

function copyCorrectedGrammar() {
  if (!state.grammarResult) return;
  const text = state.grammarModeCache[state.grammarMode] || state.grammarResult.correctedText;
  navigator.clipboard.writeText(text);
  showToast(`Copied (${state.grammarMode}) text!`);
}

function replaceWithCorrectedGrammar() {
  if (!state.grammarResult) return;
  const text = state.grammarModeCache[state.grammarMode] || state.grammarResult.correctedText;
  state.grammarInput = text;
  state.grammarResult.suggestions = [];
  state.grammarResult.score = 100;
  renderWorkspace();
  showToast('Replaced original text!');
}

function acceptSuggestion(idx) {
  const s = state.grammarResult?.suggestions[idx];
  if (!s) return;
  state.grammarInput = state.grammarInput.replace(s.original, s.replacement);
  state.grammarResult.suggestions.splice(idx, 1);
  renderWorkspace();
  showToast('Applied fix');
}

function ignoreSuggestion(idx) {
  state.grammarResult?.suggestions.splice(idx, 1);
  renderWorkspace();
}

function fixAllGrammar() {
  replaceWithCorrectedGrammar();
}

async function pasteToGrammar() {
  try {
    const txt = await navigator.clipboard.readText();
    state.grammarInput = txt;
    renderWorkspace();
  } catch {
    showToast('Use Ctrl+V / Cmd+V to paste');
  }
}

function loadGrammarSample() {
  state.grammarInput = "Hi I'm from Kerala, my name thakkundu and i wants to build a awesome web app.";
  state.grammarResult = null;
  renderWorkspace();
}

function clearGrammar() {
  state.grammarInput = '';
  state.grammarResult = null;
  state.grammarModeCache = {};
  renderWorkspace();
}

async function runParaphrase() {
  if (!state.paraInput.trim()) return showToast('Enter text to paraphrase');
  const btn = document.getElementById('para-btn');
  if (btn) btn.textContent = 'Rewriting...';
  try {
    state.paraOutput = await callBackend({
      action: 'paraphrase',
      text: state.paraInput,
      mode: state.paraMode
    });
    renderWorkspace();
  } catch (e) {
    showToast(e.message);
    renderWorkspace();
  }
}

async function runHumanize() {
  if (!state.humanInput.trim()) return showToast('Paste some text first');
  const btn = document.getElementById('human-btn');
  if (btn) btn.textContent = 'Humanizing...';
  try {
    state.humanOutput = await callBackend({
      action: 'humanize',
      text: state.humanInput,
      tone: state.humanTone
    });
    renderWorkspace();
  } catch (e) {
    showToast(e.message);
    renderWorkspace();
  }
}

async function runDetect() {
  if (!state.detectInput.trim()) return showToast('Enter text to scan');
  const btn = document.getElementById('detect-btn');
  if (btn) btn.textContent = 'Scanning...';
  try {
    const raw = await callBackend({
      action: 'detect',
      text: state.detectInput
    });
    state.detectResult = JSON.parse(raw);
    renderWorkspace();
  } catch (e) {
    showToast(e.message);
    renderWorkspace();
  }
}

async function runSummarize() {
  if (!state.sumInput.trim()) return showToast('Paste text to summarize');
  const btn = document.getElementById('sum-btn');
  if (btn) btn.textContent = 'Summarizing...';
  try {
    state.sumOutput = await callBackend({
      action: 'summarize',
      text: state.sumInput,
      format: state.sumFormat,
      length: state.sumLength
    });
    renderWorkspace();
  } catch (e) {
    showToast(e.message);
    renderWorkspace();
  }
}

async function runTranslate() {
  if (!state.transInput.trim()) return showToast('Enter text to translate');
  const btn = document.getElementById('trans-btn');
  if (btn) btn.textContent = 'Translating...';
  try {
    state.transOutput = await callBackend({
      action: 'translate',
      text: state.transInput,
      fromLang: state.transFrom,
      toLang: state.transTo
    });
    renderWorkspace();
  } catch (e) {
    showToast(e.message);
    renderWorkspace();
  }
}

async function runCite() {
  const style = document.getElementById('cite-style').value;
  const type = document.getElementById('cite-type').value;
  const author = document.getElementById('cite-author').value;
  const year = document.getElementById('cite-year').value;
  const title = document.getElementById('cite-title').value;
  const source = document.getElementById('cite-source').value;
  if (!title) return showToast('Enter at least a title');
  try {
    state.citeOutput = await callBackend({
      action: 'cite',
      cite: { style, type, author, year, title, source }
    });
    renderWorkspace();
  } catch (e) {
    showToast(e.message);
  }
}

async function flowAiAction(action) {
  if (!state.flowContent.trim()) return showToast('Write a starting sentence first');
  showToast('AI is working...');
  const actionMap = {
    continue: 'flow_continue',
    grammar: 'flow_grammar',
    humanize: 'flow_humanize'
  };
  const backendAction = actionMap[action];
  if (!backendAction) return;

  try {
    const out = await callBackend({
      action: backendAction,
      text: state.flowContent
    });
    state.flowContent = action === 'continue'
      ? state.flowContent.trim() + '\n\n' + out
      : out;
    saveFlowDoc();
    renderWorkspace();
  } catch (e) {
    showToast(e.message);
  }
}

// Boot App
init();
