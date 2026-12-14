// =========================================================================
// MOBILE VIEW CONTROLLER (< 768px)
// =========================================================================
const MOBILE_MODES = [
  'Standard', 'Fluency', 'Humanize', 'Formal', 'Academic',
  'Simple', 'Creative', 'Expand', 'Shorten'
];

const MOBILE_QUICK_ACTIONS = [
  {
    label: 'Rewrite',
    action: 'paraphrase',
    mode: 'Standard',
    icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>'
  },
  {
    label: 'Humanize',
    action: 'humanize',
    mode: 'Humanize',
    icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>'
  },
  {
    label: 'Detect AI',
    action: 'detect',
    mode: 'Standard',
    icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 3.75H6A2.25 2.25 0 003.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0120.25 6v1.5m0 9V18A2.25 2.25 0 0118 20.25h-1.5m-9 0H6A2.25 2.25 0 013.75 18v-1.5" /></svg>'
  },
  {
    label: 'Translate',
    action: 'translate',
    mode: 'Standard',
    icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502" /></svg>'
  },
  {
    label: 'Formal',
    action: 'grammar_mode',
    mode: 'Formal',
    icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>'
  },
  {
    label: 'Shorten',
    action: 'grammar_mode',
    mode: 'Shorten',
    icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h12m-12 5.25h7.5" /></svg>'
  }
];

const mobileState = {
  screen: 'home', // 'home' | 'editor'
  drawerOpen: false,
  menuOpen: false,
  sheetOpen: false,
  loading: false,
  text: '',
  output: '',
  mode: 'Standard',
  toolAction: 'grammar_mode', // 'grammar_mode' | 'paraphrase' | 'humanize' | 'translate' | 'detect'
  issuesCount: 0
};

function syncMobileViewport() {
  const host = document.getElementById('mobile-shell');
  if (!host) return;
  const vv = window.visualViewport;
  if (vv && window.innerWidth < 768) {
    host.style.height = `${Math.round(vv.height)}px`;
    host.style.transform = `translateY(${Math.round(vv.offsetTop)}px)`;
    host.style.paddingBottom = '0px';
  } else {
    host.style.height = '';
    host.style.transform = '';
    host.style.paddingBottom = '';
  }
}

function renderMobileApp() {
  const host = document.getElementById('mobile-shell');
  if (!host) return;
  if (window.innerWidth >= 768) {
    host.innerHTML = '';
    return;
  }

  if (mobileState.screen === 'home') {
    host.innerHTML = renderMobileHome();
  } else {
    host.innerHTML = renderMobileEditor();
    const ta = document.getElementById('mobile-editor-textarea');
    if (ta && ta.value !== mobileState.text) {
      ta.value = mobileState.text;
    }
    toggleMobilePasteChip();
  }
  syncMobileViewport();
}

function renderMobileHome() {
  return `
    ${renderMobileDrawer()}
    <header class="h-14 px-4 flex items-center justify-between shrink-0 bg-[#f5faf7] z-20">
      <div class="flex items-center gap-2.5">
        <button type="button" onclick="toggleMobileDrawer(true)" aria-label="Open menu" class="w-11 h-11 rounded-full bg-white border border-slate-200/80 shadow-xs flex items-center justify-center text-slate-700 active:scale-95 transition">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>
        <span class="font-poppins text-lg font-bold tracking-tight text-slate-900">Quill<span class="text-emerald-600">Craft</span></span>
      </div>
    </header>

    <div class="flex-1 min-h-0 overflow-y-auto px-4 pt-2 pb-2 flex flex-col justify-between gap-3">
      <div class="shrink-0 my-auto py-1">
        <h2 class="font-poppins text-xl font-bold text-center text-slate-900 mb-4">Ready to write, buddy?</h2>

        <div class="grid grid-cols-3 gap-y-4 gap-x-2.5 max-w-sm mx-auto text-center">
          <button type="button" onclick="openMobileEditor('', 'grammar_mode')" class="flex flex-col items-center gap-1.5 group">
            <div class="w-16 h-16 rounded-2xl bg-[#197b3e] text-white flex items-center justify-center shadow-xs group-active:scale-95 transition">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487z" />
              </svg>
            </div>
            <span class="text-xs font-medium text-slate-800">Start writing</span>
          </button>

          <button type="button" onclick="openMobileEditor('', 'grammar_mode', true)" class="flex flex-col items-center gap-1.5 group">
            <div class="w-16 h-16 rounded-2xl bg-[#e3f1e8] text-slate-900 flex items-center justify-center font-bold text-lg group-active:scale-95 transition">
              A<span class="text-emerald-700 ml-0.5">&#10003;</span>
            </div>
            <span class="text-xs font-medium text-slate-800">Fix grammar</span>
          </button>

          <button type="button" onclick="openMobileEditor('', 'paraphrase', true)" class="flex flex-col items-center gap-1.5 group">
            <div class="w-16 h-16 rounded-2xl bg-[#e3f1e8] text-slate-800 flex items-center justify-center group-active:scale-95 transition">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
            </div>
            <span class="text-xs font-medium text-slate-800">Rewrite</span>
          </button>

          <button type="button" onclick="openMobileEditor('', 'translate', true)" class="flex flex-col items-center gap-1.5 group">
            <div class="w-16 h-16 rounded-2xl bg-[#e3f1e8] text-slate-800 flex items-center justify-center group-active:scale-95 transition">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502" />
              </svg>
            </div>
            <span class="text-xs font-medium text-slate-800">Translate</span>
          </button>

          <button type="button" onclick="openMobileEditor('', 'detect', true)" class="flex flex-col items-center gap-1.5 group">
            <div class="w-16 h-16 rounded-2xl bg-[#e3f1e8] text-slate-800 flex items-center justify-center group-active:scale-95 transition">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 3.75H6A2.25 2.25 0 003.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0120.25 6v1.5m0 9V18A2.25 2.25 0 0118 20.25h-1.5m-9 0H6A2.25 2.25 0 013.75 18v-1.5" />
              </svg>
            </div>
            <span class="text-xs font-medium text-slate-800">Detect AI</span>
          </button>

          <button type="button" onclick="openMobileEditor('', 'humanize', true)" class="flex flex-col items-center gap-1.5 group">
            <div class="w-16 h-16 rounded-2xl bg-[#e3f1e8] text-slate-800 flex items-center justify-center group-active:scale-95 transition">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
            <span class="text-xs font-medium text-slate-800">Humanize</span>
          </button>
        </div>
      </div>

      <div class="shrink-0">
        <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          <button type="button" onclick="runMobileHomeQuick('grammar_mode')" class="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-800">
            <span class="text-emerald-700 font-bold">A&#10003;</span> Check grammar
          </button>
          <button type="button" onclick="runMobileHomeQuick('paraphrase')" class="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-800">
            Paraphrase
          </button>
          <button type="button" onclick="runMobileHomeQuick('humanize')" class="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-800">
            Humanize
          </button>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-3.5">
          <textarea id="mobile-home-input" rows="1" placeholder="Ask QuillCraft..." class="w-full resize-none border-0 focus:ring-0 focus:outline-none text-sm text-slate-800 placeholder-slate-400 bg-transparent"></textarea>
          <div class="flex items-center justify-between pt-2">
            <button type="button" onclick="openMobileEditor(document.getElementById('mobile-home-input').value, 'grammar_mode')" class="w-10 h-10 rounded-full bg-[#e3f1e8] text-slate-800 flex items-center justify-center text-lg font-semibold active:scale-95 transition">+</button>
            <button type="button" onclick="submitMobileHomePrompt()" aria-label="Send" class="w-10 h-10 rounded-full bg-[#197b3e] text-white flex items-center justify-center active:scale-95 transition">
              &#8593;
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderMobileDrawer() {
  if (!mobileState.drawerOpen) return '';
  return `
    <div onclick="toggleMobileDrawer(false)" class="fixed inset-0 bg-slate-900/35 z-40"></div>
    <aside class="fixed top-0 left-0 bottom-0 w-72 bg-white z-50 p-5 flex flex-col justify-between shadow-xl">
      <div>
        <div class="flex items-center justify-between pb-4 border-b border-slate-100">
          <span class="font-poppins text-lg font-bold text-slate-900">Quill<span class="text-emerald-600">Craft</span></span>
          <button type="button" onclick="toggleMobileDrawer(false)" class="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center">&times;</button>
        </div>
        <div class="mt-4 space-y-1">
          ${TOOLS.filter(t => t.id !== 'home').map(t => `
            <button type="button" onclick="toggleMobileDrawer(false); openMobileEditor('', '${t.id === 'paraphraser' ? 'paraphrase' : t.id === 'humanizer' ? 'humanize' : t.id === 'translator' ? 'translate' : 'grammar_mode'}')" class="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition">
              ${t.label}
            </button>
          `).join('')}
        </div>
      </div>
      <div class="pt-3 border-t border-slate-100 text-xs text-slate-400">
        Free public AI writing suite
      </div>
    </aside>
  `;
}

function renderMobileEditor() {
  const titlePreview = mobileState.text.trim() ? mobileState.text.trim().slice(0, 26) : 'New document';

  return `
    <header class="h-14 px-4 flex items-center justify-between shrink-0 bg-[#f5faf7] z-20">
      <button type="button" onclick="closeMobileEditor()" aria-label="Back" class="w-11 h-11 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-800 shadow-2xs active:scale-95 transition">
        &#8592;
      </button>
      <span id="mobile-editor-title" class="text-sm font-medium text-slate-700 truncate max-w-[200px]">${escapeHtml(titlePreview)}</span>
      <div class="relative">
        <button type="button" onclick="mobileState.menuOpen = !mobileState.menuOpen; renderMobileApp()" aria-label="More options" class="w-11 h-11 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-800 shadow-2xs font-bold active:scale-95 transition">
          &#8942;
        </button>
        ${mobileState.menuOpen ? `
          <div class="absolute right-0 mt-1.5 w-40 bg-white rounded-2xl shadow-lg border border-slate-100 py-1.5 z-30 text-xs">
            <button type="button" onclick="pasteIntoMobileEditor(); mobileState.menuOpen=false;" class="w-full text-left px-3.5 py-2 text-slate-700 hover:bg-slate-50">Paste text</button>
            <button type="button" onclick="mobileState.text=''; mobileState.output=''; mobileState.sheetOpen=false; mobileState.menuOpen=false; renderMobileApp()" class="w-full text-left px-3.5 py-2 text-red-600 hover:bg-red-50">Clear text</button>
            <button type="button" onclick="copyMobileOutput(); mobileState.menuOpen=false; renderMobileApp()" class="w-full text-left px-3.5 py-2 text-slate-700 hover:bg-slate-50">Copy result</button>
          </div>
        ` : ''}
      </div>
    </header>

    <div class="flex-1 min-h-0 px-5 pt-2 pb-2 overflow-y-auto flex flex-col">
      <textarea
        id="mobile-editor-textarea"
        oninput="handleMobileEditorInput(this.value)"
        placeholder="Let's write..."
        class="w-full ${mobileState.sheetOpen ? 'min-h-[72px] max-h-[120px]' : 'flex-1 min-h-[140px]'} resize-none bg-transparent border-0 focus:outline-none text-base leading-relaxed text-slate-900 placeholder-slate-400"
      ></textarea>

      <div id="mobile-paste-row" class="${mobileState.text.trim() ? 'hidden' : 'flex'} items-center gap-2 pt-2">
        <button type="button" onclick="pasteIntoMobileEditor()" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200/90 shadow-2xs text-xs font-medium text-slate-800 active:scale-95 transition">
          <svg class="w-4 h-4 text-slate-700" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <span>Paste</span>
        </button>
      </div>
    </div>

    ${mobileState.sheetOpen ? renderMobileBottomSheet() : renderMobileKeyboardDock()}
  `;
}

function toggleMobilePasteChip() {
  const row = document.getElementById('mobile-paste-row');
  if (!row) return;
  if (mobileState.text.trim()) {
    row.classList.add('hidden');
    row.classList.remove('flex');
  } else {
    row.classList.remove('hidden');
    row.classList.add('flex');
  }
}

function renderMobileQuickIconBar() {
  return `
    <div class="px-3 pb-1.5 flex items-center gap-2 shrink-0">
      <button type="button" onclick="runMobileRewrite()" aria-label="Apply AI" class="w-11 h-11 shrink-0 rounded-full bg-[#e3f1e8] text-[#197b3e] flex items-center justify-center shadow-2xs active:scale-95 transition">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487z" />
        </svg>
      </button>

      <div id="mobile-quick-strip" class="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar bg-white rounded-3xl px-3 py-1.5 shadow-xs border border-slate-200/80">
        ${MOBILE_QUICK_ACTIONS.map(item => `
          <button type="button" onclick="triggerMobileQuickTool('${item.action}', '${item.mode}')" class="shrink-0 flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-xl text-[11px] font-medium text-slate-700 hover:bg-emerald-50 active:scale-95 transition">
            ${item.icon}
            <span>${item.label}</span>
          </button>
        `).join('')}
      </div>

      <button type="button" onclick="scrollMobileQuickStrip()" aria-label="More tools" class="w-10 h-10 shrink-0 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 shadow-2xs active:scale-95 transition">
        &#8250;
      </button>
    </div>
  `;
}

function renderMobileKeyboardDock() {
  return `
    <div class="shrink-0 bg-[#f5faf7] pt-1 pb-1 flex flex-col">
      ${renderMobileQuickIconBar()}
    </div>
  `;
}

function scrollMobileQuickStrip() {
  const strip = document.getElementById('mobile-quick-strip');
  if (strip) {
    strip.scrollBy({ left: 140, behavior: 'smooth' });
  }
}

function triggerMobileQuickTool(action, mode) {
  mobileState.toolAction = action;
  mobileState.mode = mode;
  runMobileRewrite();
}

async function pasteIntoMobileEditor() {
  try {
    const clipText = await navigator.clipboard.readText();
    if (!clipText) return showToast('Clipboard is empty');
    mobileState.text = clipText;
    const ta = document.getElementById('mobile-editor-textarea');
    if (ta) {
      ta.value = clipText;
      ta.focus();
    }
    handleMobileEditorInput(clipText);
  } catch (err) {
    showToast('Tap and hold in the text area to paste');
  }
}

function handleMobileEditorInput(val) {
  mobileState.text = val;
  toggleMobilePasteChip();
  const titleEl = document.getElementById('mobile-editor-title');
  if (titleEl) {
    titleEl.textContent = val.trim() ? val.trim().slice(0, 26) : 'New document';
  }
}

function renderMobileBottomSheet() {
  return `
    ${renderMobileQuickIconBar()}

    <div class="px-3 pb-1.5 flex items-center gap-2 shrink-0">
      <div class="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-white rounded-full px-2 py-1.5 shadow-sm border border-slate-200/70">
        ${MOBILE_MODES.map(m => {
          const active = mobileState.mode === m;
          return `
            <button type="button" onclick="selectMobileMode('${m}')" class="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
              active ? 'bg-[#e3f1e8] text-[#197b3e] font-semibold' : 'text-slate-600 hover:text-slate-900'
            }">
              ${m}
            </button>
          `;
        }).join('')}
      </div>
      <button type="button" onclick="mobileState.sheetOpen = false; renderMobileApp()" aria-label="Close sheet" class="w-10 h-10 shrink-0 rounded-full bg-white border border-slate-200/80 shadow-sm flex items-center justify-center text-slate-700 text-base active:scale-95 transition">
        &times;
      </button>
    </div>

    <div class="bg-white rounded-t-3xl shadow-lg border-t border-slate-100 px-5 pt-3 pb-3 flex flex-col justify-between min-h-[210px] shrink-0">
      <div class="flex-1 flex flex-col">
        <div class="w-9 h-1 rounded-full bg-slate-200 mx-auto mb-2.5"></div>
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-sm font-bold text-slate-900">${escapeHtml(mobileState.mode)}</h3>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#e9f5ed] text-[#197b3e]">
            <span class="w-1.5 h-1.5 rounded-full bg-[#197b3e]"></span>
            Public AI Ready
          </span>
        </div>
        <div class="flex-1 min-h-[115px] max-h-44 overflow-y-auto rounded-2xl bg-[#f8fbf9] border border-slate-200/70 p-3">
          <p class="text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
            ${mobileState.loading ? '<span class="text-slate-400">Generating...</span>' : escapeHtml(mobileState.output || mobileState.text)}
          </p>
        </div>
      </div>

      <div class="flex items-center justify-between pt-3 mt-2">
        <div class="flex items-center gap-2.5">
          <button type="button" onclick="copyMobileOutput()" aria-label="Copy" class="w-10 h-10 rounded-full bg-[#e9f5ed] text-[#197b3e] flex items-center justify-center active:scale-95 transition">
            &#128203;
          </button>
          <button type="button" onclick="runMobileRewrite()" aria-label="Regenerate" class="w-10 h-10 rounded-full bg-[#e9f5ed] text-[#197b3e] flex items-center justify-center active:scale-95 transition">
            &#8635;
          </button>
        </div>
        <button type="button" onclick="replaceMobileText()" class="px-6 py-2.5 rounded-full bg-[#197b3e] text-white text-xs font-semibold shadow-xs active:scale-95 transition">
          Replace
        </button>
      </div>
    </div>
  `;
}

function toggleMobileDrawer(open) {
  mobileState.drawerOpen = open;
  renderMobileApp();
}

function openMobileEditor(initialText = '', action = 'grammar_mode', autoRun = false) {
  mobileState.text = initialText;
  mobileState.output = '';
  mobileState.toolAction = action;
  mobileState.menuOpen = false;
  mobileState.sheetOpen = false;
  mobileState.screen = 'editor';
  renderMobileApp();
  const ta = document.getElementById('mobile-editor-textarea');
  if (ta) {
    ta.value = initialText;
    ta.focus();
  }
  if (autoRun && initialText.trim()) {
    runMobileRewrite();
  }
}

function closeMobileEditor() {
  mobileState.screen = 'home';
  mobileState.sheetOpen = false;
  mobileState.menuOpen = false;
  renderMobileApp();
}

function submitMobileHomePrompt() {
  const val = (document.getElementById('mobile-home-input')?.value || '').trim();
  if (!val) return showToast('Write something first');
  openMobileEditor(val, 'grammar_mode', true);
}

function runMobileHomeQuick(action) {
  const val = (document.getElementById('mobile-home-input')?.value || '').trim();
  openMobileEditor(val, action, Boolean(val));
}

function selectMobileMode(mode) {
  mobileState.mode = mode;
  mobileState.toolAction = mode === 'Humanize' ? 'humanize' : 'grammar_mode';
  runMobileRewrite();
}

async function runMobileRewrite() {
  const ta = document.getElementById('mobile-editor-textarea');
  if (ta) mobileState.text = ta.value;
  const text = mobileState.text.trim();
  if (!text) return showToast('Write something first');

  mobileState.loading = true;
  mobileState.sheetOpen = true;
  renderMobileApp();

  try {
    const payload = mobileState.toolAction === 'paraphrase'
      ? { action: 'paraphrase', text, mode: mobileState.mode }
      : mobileState.toolAction === 'humanize'
        ? { action: 'humanize', text, tone: 'Natural & Conversational' }
        : { action: 'grammar_mode', text, mode: mobileState.mode };

    mobileState.output = await callBackend(payload);
  } catch (err) {
    mobileState.output = '';
    showToast(err.message);
  } finally {
    mobileState.loading = false;
    renderMobileApp();
  }
}

function replaceMobileText() {
  if (!mobileState.output) return;
  mobileState.text = mobileState.output;
  mobileState.sheetOpen = false;
  renderMobileApp();
  showToast('Replaced text');
}

function copyMobileOutput() {
  const target = mobileState.output || mobileState.text;
  if (!target) return;
  navigator.clipboard.writeText(target);
  showToast('Copied');
}

let lastIsMobile = window.innerWidth < 768;

window.addEventListener('DOMContentLoaded', () => {
  renderMobileApp();
  syncMobileViewport();
});

window.addEventListener('resize', () => {
  const isMobileNow = window.innerWidth < 768;
  if (isMobileNow !== lastIsMobile) {
    lastIsMobile = isMobileNow;
    renderMobileApp();
  } else {
    syncMobileViewport();
  }
});

if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', syncMobileViewport);
  window.visualViewport.addEventListener('scroll', syncMobileViewport);
}
