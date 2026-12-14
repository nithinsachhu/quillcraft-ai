// =========================================================================
// API KEY & GEMINI API ENGINE
// =========================================================================
function updateApiBadge() {
  const badge = document.getElementById('api-status-badge');
  const text = document.getElementById('api-status-text');
  if (state.apiKey) {
    badge.className = 'cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200';
    text.textContent = 'Gemini Connected';
  } else {
    badge.className = 'cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200';
    text.textContent = 'Set Free API Key';
  }
}

function openApiModal() {
  document.getElementById('api-key-input').value = state.apiKey;
  document.getElementById('api-modal').classList.remove('hidden');
  document.getElementById('api-modal').classList.add('flex');
}

function closeApiModal() {
  document.getElementById('api-modal').classList.add('hidden');
  document.getElementById('api-modal').classList.remove('flex');
}

function saveApiKey() {
  const val = document.getElementById('api-key-input').value.trim();
  state.apiKey = val;
  localStorage.setItem('quillcraft_gemini_key', val);
  updateApiBadge();
  closeApiModal();
  showToast(val ? 'API Key saved locally!' : 'API Key cleared');
}

async function callGemini(prompt, jsonMode = false) {
  if (!state.apiKey) {
    openApiModal();
    throw new Error('Please add your free Google Gemini API Key first.');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(state.apiKey)}`;
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    ...(jsonMode ? { generationConfig: { responseMimeType: 'application/json' } } : {})
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || `API Error (${res.status})`);
  }

  const data = await res.json();
  const output = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return output.trim();
}

// =========================================================================
// TEXT HELPERS & DIFF HIGHLIGHTER
// =========================================================================
function highlightDiff(original, modified) {
  if (!original || !modified) return escapeHtml(modified || '');
  const origWords = new Set(
    original.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean)
  );
  return modified.split(/(\s+)/).map(token => {
    if (/^\s+$/.test(token)) return token;
    const clean = token.toLowerCase().replace(/[^\w]/g, '');
    if (clean && !origWords.has(clean)) {
      return `<span class="diff-added">${escapeHtml(token)}</span>`;
    }
    return escapeHtml(token);
  }).join('');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function countWords(str) {
  const m = str.trim().match(/\S+/g);
  return m ? m.length : 0;
}
