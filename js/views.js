// =========================================================================
// 1. HOME HUB VIEW
// =========================================================================
function renderHomeView() {
  return `
    <div class="max-w-4xl mx-auto pt-6 pb-12">
      <div class="text-center mb-8">
        <h2 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Create something great today</h2>
        <p class="text-sm text-slate-500 mt-1.5">Free, unlimited AI writing, grammar correction, humanizing & summarizing</p>
      </div>

      <!-- Hero Prompt Card -->
      <div class="bg-white rounded-3xl border border-emerald-200/80 p-4 hero-glow transition mb-6">
        <textarea id="home-prompt" rows="3" placeholder="Paste your text or describe what you want to write, fix, paraphrase, or summarize..." class="w-full resize-none border-0 focus:outline-none text-sm text-slate-800 placeholder-slate-400 p-2"></textarea>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div class="flex flex-wrap items-center gap-1.5">
            <button onclick="launchFromHome('flow')" class="px-3.5 py-1.5 rounded-full text-xs font-medium border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 transition">✨ Create</button>
            <button onclick="launchFromHome('paraphraser')" class="px-3.5 py-1.5 rounded-full text-xs font-medium border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 transition">🔄 Paraphraser</button>
            <button onclick="launchFromHome('grammar')" class="px-3.5 py-1.5 rounded-full text-xs font-medium border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 transition">✅ Grammar Check</button>
            <button onclick="launchFromHome('humanizer')" class="px-3.5 py-1.5 rounded-full text-xs font-medium border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 transition">🧑 AI Humanizer</button>
            <button onclick="launchFromHome('detector')" class="px-3.5 py-1.5 rounded-full text-xs font-medium border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 transition">🔍 AI Detector</button>
            <button onclick="launchFromHome('summarizer')" class="px-3.5 py-1.5 rounded-full text-xs font-medium border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 transition">📝 Summarize</button>
          </div>
          <button onclick="launchFromHome('grammar')" class="w-9 h-9 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-sm transition" title="Go">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
          </button>
        </div>
      </div>

      <!-- Starter Ideas -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-10">
        <button onclick="switchTool('grammar', 'Hi I\\'m from Kerala, my name thakkundu')" class="text-left p-4 bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-400 hover:shadow-xs transition">
          <div class="text-xs font-semibold text-emerald-700 mb-1">Grammar + Style Modes</div>
          <div class="text-xs text-slate-500">Fix broken grammar and switch between Standard, Formal, Fluency & more.</div>
        </button>
        <button onclick="switchTool('humanizer', 'Furthermore, it is imperative to leverage cutting-edge synergies in order to optimize operational workflows seamlessly.')" class="text-left p-4 bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-400 hover:shadow-xs transition">
          <div class="text-xs font-semibold text-emerald-700 mb-1">Humanize Robotic AI Text</div>
          <div class="text-xs text-slate-500">Turn stiff, repetitive AI paragraphs into warm, natural human writing.</div>
        </button>
        <button onclick="switchTool('paraphraser', 'Artificial intelligence is transforming modern software design by automating repetitive tasks and accelerating prototyping.')" class="text-left p-4 bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-400 hover:shadow-xs transition">
          <div class="text-xs font-semibold text-emerald-700 mb-1">Rewrite & Paraphrase</div>
          <div class="text-xs text-slate-500">Rephrase sentences across 8 distinct tones with synonym control.</div>
        </button>
      </div>

      <!-- Recent Documents -->
      <div>
        <h3 class="text-sm font-bold text-slate-800 mb-3">Recent</h3>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <button onclick="createNewDoc()" class="h-36 rounded-2xl bg-emerald-50/70 border-2 border-dashed border-emerald-300 hover:bg-emerald-100/70 flex flex-col items-center justify-center transition">
            <span class="px-4 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold shadow-xs">+ New</span>
          </button>
          ${state.docs.slice(0, 3).map(d => `
            <div onclick="openDoc('${d.id}')" class="cursor-pointer h-36 rounded-2xl bg-white border border-slate-200 p-4 flex flex-col justify-between hover:border-emerald-400 transition">
              <p class="text-xs text-slate-600 line-clamp-3">${escapeHtml(d.content || 'Empty document...')}</p>
              <div>
                <div class="text-xs font-semibold text-slate-900 truncate">${escapeHtml(d.title)}</div>
                <div class="text-[10px] text-slate-400">${d.updatedAt}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 2. GRAMMAR CHECKER VIEW
// =========================================================================
function renderGrammarView() {
  const res = state.grammarResult;
  const activeMode = state.grammarMode;
  const activeCorrected = res ? (state.grammarModeCache[activeMode] || res.correctedText) : '';
  const suggestions = res?.suggestions || [];

  return `
    <div class="max-w-5xl mx-auto space-y-5 pb-10">
      <div class="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div class="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
          <span class="text-xs font-bold tracking-wider text-slate-500 uppercase">Document Text</span>
          <div class="flex items-center gap-2">
            <button onclick="pasteToGrammar()" class="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition">Paste</button>
            <button onclick="loadGrammarSample()" class="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 transition">Sample</button>
            <button onclick="clearGrammar()" title="Clear" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
            </button>
          </div>
        </div>

        <div class="p-5">
          <textarea id="grammar-textarea" oninput="state.grammarInput = this.value; document.getElementById('grammar-word-count').textContent = countWords(this.value) + ' words';" rows="5" placeholder="Type or paste your text here to check grammar, spelling, and punctuation..." class="w-full resize-none border-0 focus:outline-none text-base text-slate-800 leading-relaxed">${escapeHtml(state.grammarInput)}</textarea>
        </div>

        <div class="px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
          <span id="grammar-word-count" class="text-xs text-slate-500 font-medium">${countWords(state.grammarInput)} words</span>
          <div class="flex items-center gap-2.5">
            ${suggestions.length > 0 ? `
              <button onclick="fixAllGrammar()" class="px-4 py-2 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition">
                Fix All (${suggestions.length})
              </button>
            ` : ''}
            <button id="grammar-check-btn" onclick="runGrammarCheck()" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span>Check Grammar</span>
            </button>
          </div>
        </div>
      </div>

      ${res ? `
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold tracking-wider text-slate-500 uppercase">Corrected Text & Fixes</span>
            <span class="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Score: ${res.score}%
            </span>
          </div>

          <div class="bg-white border border-slate-200/90 rounded-full p-1.5 flex items-center gap-1 overflow-x-auto scrollbar-thin shadow-2xs">
            ${MODES.map(mode => {
              const isActive = activeMode === mode;
              return `
                <button onclick="selectGrammarMode('${mode}')" class="px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }">
                  ${mode}
                </button>
              `;
            }).join('')}
          </div>

          <div class="rounded-2xl bg-emerald-50/60 border border-emerald-200/90 p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span class="text-xs font-bold tracking-wider text-emerald-900 uppercase">Full Corrected Text (${activeMode})</span>
              </div>
              <div class="flex items-center gap-2">
                <button onclick="copyCorrectedGrammar()" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 text-xs font-medium text-slate-700 shadow-2xs transition">
                  <svg class="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" /></svg>
                  <span>Copy Corrected</span>
                </button>
                <button onclick="replaceWithCorrectedGrammar()" class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white shadow-2xs transition">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                  <span>Replace Original</span>
                </button>
              </div>
            </div>

            <div class="bg-white rounded-xl border border-emerald-100 p-4 text-base text-slate-900 leading-relaxed ${state.grammarLoadingMode ? 'shimmer opacity-70' : ''}">
              ${state.grammarLoadingMode
                ? 'Rewriting in ' + activeMode + ' tone...'
                : highlightDiff(state.grammarInput, activeCorrected)
              }
            </div>
          </div>

          ${suggestions.length > 0 ? `
            <div class="pt-2 space-y-3">
              <div class="text-xs font-bold tracking-wider text-slate-500 uppercase">Individual Suggestions (${suggestions.length})</div>
              ${suggestions.map((s, idx) => `
                <div class="rounded-xl border border-slate-200 p-4 space-y-2.5 hover:border-slate-300 transition">
                  <div class="flex items-center justify-between">
                    <span class="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
                      ${escapeHtml(s.category || 'Grammar')}
                    </span>
                    <div class="flex items-center gap-2">
                      <button onclick="acceptSuggestion(${idx})" class="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">Accept</button>
                      <button onclick="ignoreSuggestion(${idx})" class="px-2.5 py-1 rounded-lg text-slate-500 hover:bg-slate-100 text-xs font-medium transition">Ignore</button>
                    </div>
                  </div>
                  <div class="space-y-1 text-xs">
                    <div class="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 line-through">${escapeHtml(s.original)}</div>
                    <div class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 font-semibold">${escapeHtml(s.replacement)}</div>
                  </div>
                  <p class="text-xs text-slate-600">${escapeHtml(s.explanation)}</p>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="text-center py-4 text-xs text-emerald-700 font-medium">
              ✨ No remaining issues! Your text looks clean and well-structured.
            </div>
          `}
        </div>
      ` : ''}
    </div>
  `;
}

// =========================================================================
// 3. PARAPHRASER VIEW
// =========================================================================
function renderParaphraserView() {
  return `
    <div class="max-w-6xl mx-auto space-y-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-1 overflow-x-auto scrollbar-thin">
          ${MODES.map(m => `
            <button onclick="state.paraMode='${m}'; renderWorkspace();" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
              state.paraMode === m ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }">${m}</button>
          `).join('')}
        </div>
        <div class="flex items-center gap-2 text-xs text-slate-600">
          <span class="font-medium">Synonyms:</span>
          <input type="range" min="1" max="3" value="${state.paraSynonyms}" onchange="state.paraSynonyms=this.value" class="accent-emerald-600 w-20" />
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-white rounded-2xl border border-slate-200 flex flex-col h-96">
          <div class="px-4 py-2.5 border-b border-slate-100 flex justify-between items-center">
            <span class="text-xs font-bold text-slate-500 uppercase">Original Text</span>
            <button onclick="state.paraInput=''; state.paraOutput=''; renderWorkspace();" class="text-xs text-slate-400 hover:text-rose-600">Clear</button>
          </div>
          <textarea id="para-input" oninput="state.paraInput=this.value" placeholder="Enter text to paraphrase..." class="flex-1 p-4 resize-none border-0 focus:outline-none text-sm text-slate-800 leading-relaxed">${escapeHtml(state.paraInput)}</textarea>
          <div class="px-4 py-3 border-t border-slate-100 flex justify-between items-center">
            <span class="text-xs text-slate-400">${countWords(state.paraInput)} words</span>
            <button id="para-btn" onclick="runParaphrase()" class="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">Paraphrase</button>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 flex flex-col h-96">
          <div class="px-4 py-2.5 border-b border-slate-100 flex justify-between items-center">
            <span class="text-xs font-bold text-emerald-700 uppercase">Paraphrased (${state.paraMode})</span>
            <button onclick="navigator.clipboard.writeText(state.paraOutput); showToast('Copied!');" class="text-xs font-medium text-emerald-700 hover:underline">Copy</button>
          </div>
          <div class="flex-1 p-4 overflow-y-auto text-sm text-slate-800 leading-relaxed">
            ${state.paraOutput ? highlightDiff(state.paraInput, state.paraOutput) : '<span class="text-slate-400">Your rewritten text will appear here with highlighted changes...</span>'}
          </div>
          <div class="px-4 py-3 border-t border-slate-100 flex justify-between items-center">
            <span class="text-xs text-slate-400">${countWords(state.paraOutput)} words</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 4. AI HUMANIZER VIEW
// =========================================================================
function renderHumanizerView() {
  const tones = ['Natural & Conversational', 'Warm & Storytelling', 'Crisp & Direct', 'Casual Blog Style'];
  return `
    <div class="max-w-6xl mx-auto space-y-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 flex-wrap">
          ${tones.map(t => `
            <button onclick="state.humanTone='${t}'; renderWorkspace();" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
              state.humanTone === t ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }">${t}</button>
          `).join('')}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-white rounded-2xl border border-slate-200 flex flex-col h-96">
          <div class="px-4 py-2.5 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase">AI-Generated Draft</div>
          <textarea oninput="state.humanInput=this.value" placeholder="Paste ChatGPT / Claude / AI text here to make it sound genuinely human..." class="flex-1 p-4 resize-none border-0 focus:outline-none text-sm text-slate-800 leading-relaxed">${escapeHtml(state.humanInput)}</textarea>
          <div class="px-4 py-3 border-t border-slate-100 flex justify-between items-center">
            <span class="text-xs text-slate-400">${countWords(state.humanInput)} words</span>
            <button id="human-btn" onclick="runHumanize()" class="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">Humanize Text</button>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 flex flex-col h-96">
          <div class="px-4 py-2.5 border-b border-slate-100 flex justify-between items-center">
            <span class="text-xs font-bold text-emerald-700 uppercase">Humanized Output</span>
            <button onclick="navigator.clipboard.writeText(state.humanOutput); showToast('Copied!');" class="text-xs font-medium text-emerald-700 hover:underline">Copy</button>
          </div>
          <div class="flex-1 p-4 overflow-y-auto text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">${state.humanOutput ? escapeHtml(state.humanOutput) : '<span class="text-slate-400">Natural, human-sounding text will appear here...</span>'}</div>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 5. AI DETECTOR VIEW
// =========================================================================
function renderDetectorView() {
  const r = state.detectResult;
  return `
    <div class="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
      <div class="md:col-span-2 bg-white rounded-2xl border border-slate-200 flex flex-col h-96">
        <div class="px-4 py-2.5 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase">Text to Scan</div>
        <textarea oninput="state.detectInput=this.value" placeholder="Paste text to analyze for AI writing patterns..." class="flex-1 p-4 resize-none border-0 focus:outline-none text-sm text-slate-800 leading-relaxed">${escapeHtml(state.detectInput)}</textarea>
        <div class="px-4 py-3 border-t border-slate-100 flex justify-between items-center">
          <span class="text-xs text-slate-400">${countWords(state.detectInput)} words</span>
          <button id="detect-btn" onclick="runDetect()" class="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">Scan for AI</button>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
        <div>
          <div class="text-xs font-bold text-slate-500 uppercase mb-4">AI Probability Score</div>
          ${r ? `
            <div class="text-center py-6 bg-slate-50 rounded-2xl mb-4">
              <div class="text-4xl font-extrabold ${r.aiPercent > 50 ? 'text-amber-600' : 'text-emerald-600'}">${r.aiPercent}%</div>
              <div class="text-xs font-semibold text-slate-600 mt-1">${r.verdict}</div>
            </div>
            <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(r.reasoning)}</p>
          ` : `
            <div class="text-center py-12 text-xs text-slate-400">Run a scan to inspect burstiness, predictability, and AI phrasing patterns.</div>
          `}
        </div>
        ${r && r.aiPercent > 40 ? `
          <button onclick="switchTool('humanizer', state.detectInput)" class="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition">Humanize This Text →</button>
        ` : ''}
      </div>
    </div>
  `;
}

// =========================================================================
// 6. SUMMARIZER VIEW
// =========================================================================
function renderSummarizerView() {
  return `
    <div class="max-w-6xl mx-auto space-y-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center gap-4">
        <div class="flex items-center gap-1.5">
          <span class="text-xs font-semibold text-slate-500">Format:</span>
          ${['Bullet Points', 'Paragraph', 'Executive Brief'].map(f => `
            <button onclick="state.sumFormat='${f}'; renderWorkspace();" class="px-3 py-1 rounded-full text-xs font-semibold ${state.sumFormat===f ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}">${f}</button>
          `).join('')}
        </div>
        <div class="flex items-center gap-1.5">
          <span class="text-xs font-semibold text-slate-500">Length:</span>
          ${['Short', 'Medium', 'Detailed'].map(l => `
            <button onclick="state.sumLength='${l}'; renderWorkspace();" class="px-3 py-1 rounded-full text-xs font-semibold ${state.sumLength===l ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}">${l}</button>
          `).join('')}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-white rounded-2xl border border-slate-200 flex flex-col h-96">
          <div class="px-4 py-2.5 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase">Source Article / Notes</div>
          <textarea oninput="state.sumInput=this.value" placeholder="Paste an article, essay, or meeting notes to summarize..." class="flex-1 p-4 resize-none border-0 focus:outline-none text-sm text-slate-800 leading-relaxed">${escapeHtml(state.sumInput)}</textarea>
          <div class="px-4 py-3 border-t border-slate-100 flex justify-between items-center">
            <span class="text-xs text-slate-400">${countWords(state.sumInput)} words</span>
            <button id="sum-btn" onclick="runSummarize()" class="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition">Summarize</button>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 flex flex-col h-96">
          <div class="px-4 py-2.5 border-b border-slate-100 flex justify-between items-center">
            <span class="text-xs font-bold text-emerald-700 uppercase">Key Takeaways</span>
            <button onclick="navigator.clipboard.writeText(state.sumOutput); showToast('Copied!');" class="text-xs font-medium text-emerald-700 hover:underline">Copy</button>
          </div>
          <div class="flex-1 p-4 overflow-y-auto text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">${state.sumOutput ? escapeHtml(state.sumOutput) : '<span class="text-slate-400">Your concise summary will appear here...</span>'}</div>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 7. TRANSLATOR VIEW
// =========================================================================
function renderTranslatorView() {
  const langs = ['English', 'Malayalam', 'Hindi', 'Spanish', 'French', 'German', 'Arabic', 'Japanese', 'Korean', 'Portuguese', 'Chinese'];
  return `
    <div class="max-w-6xl mx-auto space-y-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-3 flex items-center gap-3">
        <select onchange="state.transFrom=this.value" class="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
          <option ${state.transFrom==='Auto Detect'?'selected':''}>Auto Detect</option>
          ${langs.map(l => `<option ${state.transFrom===l?'selected':''}>${l}</option>`).join('')}
        </select>
        <span class="text-slate-400">→</span>
        <select onchange="state.transTo=this.value" class="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
          ${langs.map(l => `<option ${state.transTo===l?'selected':''}>${l}</option>`).join('')}
        </select>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-white rounded-2xl border border-slate-200 flex flex-col h-80">
          <textarea oninput="state.transInput=this.value" placeholder="Enter text to translate..." class="flex-1 p-4 resize-none border-0 focus:outline-none text-sm text-slate-800">${escapeHtml(state.transInput)}</textarea>
          <div class="px-4 py-3 border-t border-slate-100 flex justify-end">
            <button id="trans-btn" onclick="runTranslate()" class="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Translate</button>
          </div>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200 flex flex-col h-80">
          <div class="flex-1 p-4 overflow-y-auto text-sm text-slate-800 whitespace-pre-wrap">${state.transOutput ? escapeHtml(state.transOutput) : '<span class="text-slate-400">Translation appears here...</span>'}</div>
          <div class="px-4 py-3 border-t border-slate-100 flex justify-end">
            <button onclick="navigator.clipboard.writeText(state.transOutput); showToast('Copied!');" class="text-xs font-semibold text-emerald-700">Copy Translation</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 8. CITATION GENERATOR VIEW
// =========================================================================
function renderCitationView() {
  return `
    <div class="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
      <div class="flex flex-wrap gap-3">
        <select id="cite-style" class="text-xs font-semibold border border-slate-200 rounded-lg px-3 py-2">
          <option>APA 7th</option><option>MLA 9th</option><option>Chicago</option><option>Harvard</option><option>IEEE</option>
        </select>
        <select id="cite-type" class="text-xs font-semibold border border-slate-200 rounded-lg px-3 py-2">
          <option>Website</option><option>Book</option><option>Journal Article</option>
        </select>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input id="cite-author" placeholder="Author(s) e.g. Jane Doe" class="px-3.5 py-2 text-xs border border-slate-200 rounded-xl" />
        <input id="cite-year" placeholder="Year e.g. 2026" class="px-3.5 py-2 text-xs border border-slate-200 rounded-xl" />
        <input id="cite-title" placeholder="Page / Book / Article Title" class="px-3.5 py-2 text-xs border border-slate-200 rounded-xl sm:col-span-2" />
        <input id="cite-source" placeholder="Website Name / Publisher / URL" class="px-3.5 py-2 text-xs border border-slate-200 rounded-xl sm:col-span-2" />
      </div>
      <button onclick="runCite()" class="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Generate Citation</button>
      ${state.citeOutput ? `
        <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
          <div class="text-xs text-slate-900 font-medium">${escapeHtml(state.citeOutput)}</div>
          <button onclick="navigator.clipboard.writeText(state.citeOutput); showToast('Copied citation!');" class="shrink-0 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold">Copy</button>
        </div>
      ` : ''}
    </div>
  `;
}

// =========================================================================
// 9. WRITING FLOW EDITOR VIEW
// =========================================================================
function renderFlowView() {
  return `
    <div class="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[calc(100vh-7.5rem)]">
      <div class="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <input value="${escapeHtml(state.flowTitle)}" oninput="state.flowTitle=this.value; saveFlowDoc();" class="text-sm font-bold text-slate-900 focus:outline-none" placeholder="Document Title..." />
        <div class="flex items-center gap-1.5">
          <button onclick="flowAiAction('continue')" class="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold">✨ Continue Writing</button>
          <button onclick="flowAiAction('grammar')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">✅ Fix Grammar</button>
          <button onclick="flowAiAction('humanize')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">🧑 Humanize</button>
        </div>
      </div>
      <textarea oninput="state.flowContent=this.value; saveFlowDoc();" placeholder="Start drafting your document here. Use the AI buttons above to continue writing, fix grammar, or polish your draft..." class="flex-1 p-6 resize-none border-0 focus:outline-none text-base text-slate-800 leading-relaxed">${escapeHtml(state.flowContent)}</textarea>
      <div class="px-5 py-2.5 border-t border-slate-100 text-xs text-slate-400 flex justify-between">
        <span>Auto-saved to browser storage</span>
        <span>${countWords(state.flowContent)} words</span>
      </div>
    </div>
  `;
}

// =========================================================================
// 10. PROJECTS VIEW
// =========================================================================
function renderProjectsView() {
  return `
    <div class="max-w-5xl mx-auto">
      <div class="flex items-center justify-between mb-5">
        <h2 class="text-base font-bold text-slate-900">Your Saved Documents (${state.docs.length})</h2>
        <button onclick="createNewDoc()" class="px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold">+ New Document</button>
      </div>
      ${state.docs.length === 0 ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-500">
          No saved documents yet. Click <strong>+ New Document</strong> to start writing.
        </div>
      ` : `
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          ${state.docs.map(d => `
            <div onclick="openDoc('${d.id}')" class="cursor-pointer bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-400 transition flex flex-col justify-between h-40">
              <p class="text-xs text-slate-600 line-clamp-4">${escapeHtml(d.content || 'Empty document...')}</p>
              <div class="flex items-center justify-between pt-2 border-t border-slate-100">
                <div class="truncate">
                  <div class="text-xs font-bold text-slate-900 truncate">${escapeHtml(d.title)}</div>
                  <div class="text-[10px] text-slate-400">${d.updatedAt}</div>
                </div>
                <button onclick="deleteDoc('${d.id}', event)" class="text-xs text-slate-400 hover:text-rose-600 px-2 py-1">Delete</button>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}
