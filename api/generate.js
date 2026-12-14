const rateLimitMap = new Map();
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REQUESTS_PER_WINDOW = 15;
const MAX_TEXT_CHARS = 3000;
const MODEL_ID = 'gemini-3.5-flash-lite';

function isAllowedOrigin(req) {
  const origin = req.headers.origin || '';
  const host = req.headers.host || '';
  if (!origin || !host) return false;
  return origin === `https://${host}` || origin === `http://${host}`;
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now - entry.windowStart > WINDOW_MS) {
    rateLimitMap.set(ip, { windowStart: now, count: 1 });
    return true;
  }

  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }

  entry.count += 1;
  return true;
}

function buildPrompt({ action, text = '', mode = 'Standard', tone = '', format = '', length = '', fromLang = '', toLang = '', cite = {} }) {
  switch (action) {
    case 'grammar_check':
      return {
        jsonMode: true,
        prompt: `Analyze the following text for grammar, spelling, punctuation, capitalization, and clarity issues.
Return ONLY a valid JSON object with this exact schema:
{
  "score": <number from 0 to 100>,
  "correctedText": "<complete grammatically corrected text>",
  "suggestions": [
    {
      "category": "<GRAMMAR | SPELLING | PUNCTUATION | CLARITY>",
      "original": "<exact snippet from original text>",
      "replacement": "<corrected snippet>",
      "explanation": "<short explanation>"
    }
  ]
}

Text:
"""${text}"""`
      };

    case 'grammar_mode':
      return {
        jsonMode: false,
        prompt: `Rewrite this grammatically corrected text in "${mode}" mode while keeping its meaning. Return ONLY the rewritten text:\n\n"""${text}"""`
      };

    case 'paraphrase':
      return {
        jsonMode: false,
        prompt: `Paraphrase the following text in "${mode}" mode. Return ONLY the paraphrased text:\n\n"""${text}"""`
      };

    case 'humanize':
      return {
        jsonMode: false,
        prompt: `Rewrite this text so it sounds natural and human in a "${tone || 'Natural & Conversational'}" style without stiff AI transitions. Return ONLY the rewritten text:\n\n"""${text}"""`
      };

    case 'detect':
      return {
        jsonMode: true,
        prompt: `Estimate the likelihood this text was AI-generated. Return ONLY valid JSON:
{"aiPercent": <0-100>, "verdict": "<Likely Human | Mixed AI & Human | Likely AI-Generated>", "reasoning": "<2 sentence explanation>"}

Text:
"""${text}"""`
      };

    case 'summarize':
      return {
        jsonMode: false,
        prompt: `Summarize this text in "${format || 'Bullet Points'}" format with "${length || 'Medium'}" length:\n\n"""${text}"""`
      };

    case 'translate':
      return {
        jsonMode: false,
        prompt: `Translate this text from ${fromLang || 'Auto Detect'} to ${toLang || 'English'}. Return ONLY the translated text:\n\n"""${text}"""`
      };

    case 'cite':
      return {
        jsonMode: false,
        prompt: `Format a ${cite.style || 'APA 7th'} citation for a ${cite.type || 'Website'} with Author="${cite.author || ''}", Year="${cite.year || ''}", Title="${cite.title || ''}", Source="${cite.source || ''}". Return ONLY the citation.`
      };

    case 'flow_continue':
      return {
        jsonMode: false,
        prompt: `Continue writing naturally from the end of this draft in 1-2 paragraphs. Return ONLY the continuation:\n\n"""${text}"""`
      };

    case 'flow_grammar':
      return {
        jsonMode: false,
        prompt: `Fix grammar, spelling, and punctuation in this draft. Return ONLY the corrected text:\n\n"""${text}"""`
      };

    case 'flow_humanize':
      return {
        jsonMode: false,
        prompt: `Rewrite this draft to sound warm, natural, and human. Return ONLY the rewritten text:\n\n"""${text}"""`
      };

    default:
      return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isAllowedOrigin(req)) {
    return res.status(403).json({ error: 'Forbidden origin' });
  }

  const forwardedFor = req.headers['x-forwarded-for'];
  const ip = (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';

  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: 'Rate limit reached. Please try again later.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server API key not configured' });
  }

  const payload = req.body || {};
  const inputText = String(payload.text || '');

  if (inputText.length > MAX_TEXT_CHARS) {
    return res.status(400).json({ error: `Text exceeds ${MAX_TEXT_CHARS} character limit.` });
  }

  const built = buildPrompt(payload);
  if (!built) {
    return res.status(400).json({ error: 'Unsupported action' });
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_ID}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: built.prompt }] }],
        ...(built.jsonMode ? { generationConfig: { responseMimeType: 'application/json' } } : {})
      })
    });

    const data = await geminiRes.json().catch(() => ({}));
    if (!geminiRes.ok) {
      return res.status(geminiRes.status).json({ error: data.error?.message || 'Gemini API request failed' });
    }

    const textOut = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    return res.status(200).json({ text: textOut });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to reach Gemini API' });
  }
}
