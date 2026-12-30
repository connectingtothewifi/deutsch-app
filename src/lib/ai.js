/**
 * Unified AI Client for Wortschatz (Standalone)
 * Supports:
 *   - Google Gemini API (with automatic live model discovery/fallback on 404!)
 *   - xAI Grok API
 *   - OpenAI-compatible APIs (OpenAI, Groq, OpenRouter, or local Ollama)
 */

const MODEL_CACHE_KEY = 'wortschatz_gemini_model_cache_v1';
const GROQ_CACHE_KEY = 'wortschatz_groq_model_cache_v1';
let discoveredGeminiModel = (() => {
  try {
    return localStorage.getItem(MODEL_CACHE_KEY) || '';
  } catch {
    return '';
  }
})();
let discoveredGroqModel = (() => {
  try {
    return localStorage.getItem(GROQ_CACHE_KEY) || '';
  } catch {
    return '';
  }
})();

export function getEffectiveAiConfig(settings = {}, { purpose = 'general' } = {}) {
  const envGeminiKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || '';
  const envXaiKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_XAI_API_KEY) || '';
  const envOpenAiKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OPENAI_API_KEY) || '';

  const provider = settings.ai_provider && settings.ai_provider !== 'none'
    ? settings.ai_provider
    : envGeminiKey
      ? 'gemini'
      : envXaiKey
        ? 'grok'
        : envOpenAiKey
          ? 'openai'
          : 'none';

  const apiKey = settings.ai_api_key || (
    provider === 'gemini'
      ? envGeminiKey
      : provider === 'grok'
        ? envXaiKey
        : provider === 'openai'
          ? envOpenAiKey
          : ''
  );

  const defaultModels = {
    gemini: {
      general: discoveredGeminiModel || 'gemini-3.8-flash',
      analysis: discoveredGeminiModel || 'gemini-3.8-flash'
    },
    groq: {
      general: discoveredGroqModel || 'llama-3.1-8b-instant',
      analysis: discoveredGroqModel || 'llama-3.3-70b-versatile'
    },
    grok: { general: 'grok-3', analysis: 'grok-4' },
    openai: { general: 'gpt-4o-mini', analysis: 'gpt-4o' }
  };

  const preset = defaultModels[provider] || { general: '', analysis: '' };
  let model = purpose === 'analysis'
    ? (settings.ai_analysis_model || settings.ai_model || preset.analysis)
    : (settings.ai_model || preset.general);

  // Skip known-broken old model if we already discovered a working model
  if (provider === 'gemini' && discoveredGeminiModel && model === 'gemini-2.5-pro') {
    model = discoveredGeminiModel;
  }
  if (provider === 'groq' && discoveredGroqModel && model === 'llama-3.3-70b-versatile') {
    model = discoveredGroqModel;
  }

  const defaultBaseUrl = provider === 'grok'
    ? 'https://api.x.ai/v1'
    : provider === 'groq'
      ? 'https://api.groq.com/openai/v1'
      : 'https://api.openai.com/v1';
  const baseUrl = (settings.ai_base_url || defaultBaseUrl).replace(/\/+$/, '');

  return { provider, apiKey, model, baseUrl };
}

export function isAiConfigured(settings = {}) {
  const cfg = getEffectiveAiConfig(settings);
  if (cfg.provider === 'none') return false;
  if (cfg.provider === 'gemini' || cfg.provider === 'grok' || cfg.provider === 'groq') return Boolean(cfg.apiKey);
  if (cfg.provider === 'openai') {
    if (cfg.baseUrl.includes('localhost') || cfg.baseUrl.includes('127.0.0.1')) return true;
    return Boolean(cfg.apiKey);
  }
  return false;
}

export function aiSetupMessage() {
  return 'Chưa cấu hình AI. Vào Cài đặt → AI tự động để chọn Gemini, xAI Grok hoặc OpenAI và dán API key.';
}

function extractJsonText(raw) {
  const trimmed = String(raw || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const firstBrace = trimmed.search(/[\[{]/);
  if (firstBrace > 0) return trimmed.slice(firstBrace);
  return trimmed;
}

/**
 * Robust JSON parser for LLM output:
 * 1. Direct JSON.parse
 * 2. Trim trailing text after last } or ]
 * 3. Salvage complete objects if a JSON array was truncated mid-output
 */
function parseAiJsonRobust(raw) {
  const cleaned = extractJsonText(raw);
  try {
    return JSON.parse(cleaned);
  } catch {
    // Try trimming after last closing bracket/brace
    const lastArr = cleaned.lastIndexOf(']');
    const lastObj = cleaned.lastIndexOf('}');
    const cutAt = Math.max(lastArr, lastObj);
    if (cutAt > 0) {
      try {
        return JSON.parse(cleaned.slice(0, cutAt + 1));
      } catch {
        // continue to salvage
      }
    }

    // Salvage complete {...} items inside a truncated JSON array (top-level [ or inside {"words":[...})
    const arrStart = cleaned.indexOf('[');
    if (arrStart !== -1) {
      const slice = cleaned.slice(arrStart);
      const salvaged = [];
      let depth = 0;
      let inStr = false;
      let escape = false;
      let objStart = -1;
      for (let i = 0; i < slice.length; i++) {
        const ch = slice[i];
        if (escape) {
          escape = false;
          continue;
        }
        if (ch === '\\' && inStr) {
          escape = true;
          continue;
        }
        if (ch === '"') {
          inStr = !inStr;
          continue;
        }
        if (inStr) continue;
        if (ch === '{') {
          if (depth === 0) objStart = i;
          depth++;
        } else if (ch === '}') {
          depth--;
          if (depth === 0 && objStart !== -1) {
            try {
              salvaged.push(JSON.parse(slice.slice(objStart, i + 1)));
            } catch {
              // skip malformed item
            }
            objStart = -1;
          }
        }
      }
      if (salvaged.length > 0) return salvaged;
    }

    throw new Error('AI trả về JSON chưa hoàn chỉnh. Hãy thử lại.');
  }
}

async function discoverAvailableGeminiModels(apiKey) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
  );
  if (!res.ok) return [];
  const data = await res.json();
  const models = Array.isArray(data?.models) ? data.models : [];
  const supported = models
    .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
    .map((m) => String(m.name || '').replace(/^models\//, ''))
    .filter(Boolean);

  supported.sort((a, b) => {
    const score = (name) => {
      if (name.includes('flash') && !name.includes('lite')) return 3;
      if (name.includes('flash')) return 2;
      if (name.includes('pro')) return 1;
      return 0;
    };
    const diff = score(b) - score(a);
    if (diff !== 0) return diff;
    return b.localeCompare(a);
  });

  return supported;
}

async function callGeminiOnce(apiKey, modelName, fullPrompt, temperature) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  return fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature,
        maxOutputTokens: 8192
      }
    })
  });
}

export async function callAiJson({
  settings,
  prompt,
  systemPrompt = '',
  purpose = 'general',
  temperature = 0.4
}) {
  const cfg = getEffectiveAiConfig(settings, { purpose });
  if (!isAiConfigured(settings)) {
    throw new Error(aiSetupMessage());
  }

  if (cfg.provider === 'gemini') {
    const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
    let res = await callGeminiOnce(cfg.apiKey, cfg.model, fullPrompt, temperature);

    // Auto-discover available Gemini models if configured model returns 404
    if (res.status === 404) {
      const available = await discoverAvailableGeminiModels(cfg.apiKey);
      for (const candidate of available) {
        if (candidate === cfg.model) continue;
        const retryRes = await callGeminiOnce(cfg.apiKey, candidate, fullPrompt, temperature);
        if (retryRes.ok) {
          discoveredGeminiModel = candidate;
          try { localStorage.setItem(MODEL_CACHE_KEY, candidate); } catch {}
          res = retryRes;
          break;
        }
      }
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini API lỗi (${res.status}): ${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!text) throw new Error('Gemini không trả về nội dung.');
    return parseAiJsonRobust(text);
  }

  if (cfg.provider === 'grok' || cfg.provider === 'groq' || cfg.provider === 'openai') {
    const endpoint = `${cfg.baseUrl}/chat/completions`;
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
    const messages = [];
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
    messages.push({ role: 'user', content: prompt });

    const callOpenAiOnce = (modelId) =>
      fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model: modelId, messages, temperature, max_tokens: 4096 })
      });

    let res = await callOpenAiOnce(cfg.model);

    // Auto-discover available chat models if configured model returns 404
    if (res.status === 404) {
      try {
        const modelsRes = await fetch(`${cfg.baseUrl}/models`, { headers });
        if (modelsRes.ok) {
          const mData = await modelsRes.json();
          const ids = (Array.isArray(mData?.data) ? mData.data : [])
            .map((m) => m.id)
            .filter((id) =>
              id &&
              !id.includes('whisper') &&
              !id.includes('guard') &&
              !id.includes('tts') &&
              !id.includes('embed') &&
              !id.includes('playai')
            );
          ids.sort((a, b) => {
            const score = (s) => (s.includes('70b') || s.includes('120b') ? 3 : s.includes('32b') || s.includes('llama') ? 2 : 1);
            return score(b) - score(a);
          });
          for (const candidate of ids) {
            if (candidate === cfg.model) continue;
            const retryRes = await callOpenAiOnce(candidate);
            if (retryRes.ok) {
              if (cfg.provider === 'groq') {
                discoveredGroqModel = candidate;
                try { localStorage.setItem(GROQ_CACHE_KEY, candidate); } catch {}
              }
              res = retryRes;
              break;
            }
          }
        }
      } catch {
        // ignore discovery error
      }
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`AI API lỗi (${res.status}): ${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || '';
    if (!text) throw new Error('AI không trả về nội dung.');
    return parseAiJsonRobust(text);
  }

  throw new Error('Nhà cung cấp AI không hợp lệ.');
}

export async function testAiConnection(settings) {
  return callAiJson({
    settings,
    purpose: 'analysis',
    prompt: 'Return ONLY JSON: {"ok": true, "message": "Kết nối AI thành công!"}'
  });
}

export async function suggestMnemonic({ settings, word, sense }) {
  const fullWord = sense?.article ? `${sense.article} ${word.lemma}` : word.lemma;
  const meaning = (sense?.meaning_vi || []).join(', ');
  const data = await callAiJson({
    settings,
    purpose: 'general',
    temperature: 0.7,
    prompt: `Tạo 1 mẹo nhớ ngắn (1-2 câu tiếng Việt, dễ liên tưởng âm thanh hoặc hình ảnh) giúp người Việt nhớ từ tiếng Đức "${fullWord}" (${word.pos}) nghĩa "${meaning}".
Trả về ONLY JSON: {"mnemonic": "..."}`
  });
  return String(data?.mnemonic || '').trim();
}

export async function explainMistake({ settings, mode, word, sense, userAnswer }) {
  const fullWord = sense?.article ? `${sense.article} ${word.lemma}` : word.lemma;
  const meaning = (sense?.meaning_vi || []).join(', ');
  const data = await callAiJson({
    settings,
    purpose: 'analysis',
    temperature: 0.3,
    prompt: `Người Việt đang học tiếng Đức A1 vừa trả lời sai ở chế độ "${mode}".
Từ: "${fullWord}" (${word.pos}), nghĩa "${meaning}", số nhiều "${sense?.plural || ''}", Partizip II "${sense?.partizip2 || ''}", trợ động từ "${sense?.aux || ''}".
Đáp án người dùng chọn/gõ: "${userAnswer || '(trống)'}".
Giải thích ngắn gọn trong 2 câu tiếng Việt vì sao sai và cách phân biệt để lần sau không nhầm.
Trả về ONLY JSON: {"explanation": "..."}`
  });
  return String(data?.explanation || '').trim();
}
