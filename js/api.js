// =========================================================================
// PUBLIC BACKEND API CLIENT (/api/generate)
// =========================================================================
function updateApiBadge() {
  const badge = document.getElementById('api-status-badge');
  const text = document.getElementById('api-status-text');
  if (!badge || !text) return;

  badge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200';
  text.textContent = 'Public AI Ready';
}

async function callBackend(payload) {
  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  return (data.text || '').trim();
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
  const m = str.trim().match(/\S+/);
  return m ? m.length : 0;
}
