/**
 * Unified AI Client for Wortschatz (Standalone)
 * Supports:
 *   - Google Gemini API (key from Settings or VITE_GEMINI_API_KEY in .env)
 *   - OpenAI-compatible APIs (OpenAI, Groq, OpenRouter, or local Ollama)
 */

export function getEffectiveAiConfig(settings = {}) {
  const envGeminiKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || '';
  const provider = settings.ai_provider && settings.ai_provider !== 'none'
    ? settings.ai_provider
    : envGeminiKey
      ? 'gemini'
      : 'none';

  const apiKey = settings.ai_api_key || (provider === 'gemini' ? envGeminiKey : '');
  const model = settings.ai_model || (provider === 'gemini' ? 'gemini-2.0-flash' : 'gpt-4o-mini');
  const baseUrl = (settings.ai_base_url || 'https://api.openai.com/v1').replace(/\/+$/, '');

  return { provider, apiKey, model, baseUrl };
}

export function isAiConfigured(settings = {}) {
  const cfg = getEffectiveAiConfig(settings);
  if (cfg.provider === 'none') return false;
  if (cfg.provider === 'gemini') return Boolean(cfg.apiKey);
  if (cfg.provider === 'openai') {
    // Allow local Ollama without an API key
    if (cfg.baseUrl.includes('localhost') || cfg.baseUrl.includes('127.0.0.1')) return true;
    return Boolean(cfg.apiKey);
  }
  return false;
}

function extractJsonText(raw) {
  const trimmed = String(raw || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  return trimmed;
}

export async function callAiJson({ settings, prompt, systemPrompt = '' }) {
  const cfg = getEffectiveAiConfig(settings);
  if (!isAiConfigured(settings)) {
    throw new Error('AI chưa được cấu hình. Vào Cài đặt → AI để nhập API key.');
  }

  if (cfg.provider === 'gemini') {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
    const body = {
      contents: [
        {
          role: 'user',
          parts: [{ text: systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt }]
        }
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.4
      }
    };
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Gemini API lỗi (${res.status}): ${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!text) throw new Error('Gemini không trả về nội dung.');
    return JSON.parse(extractJsonText(text));
  }

  if (cfg.provider === 'openai') {
    const endpoint = `${cfg.baseUrl}/chat/completions`;
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
    const messages = [];
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
    messages.push({ role: 'user', content: prompt });

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: cfg.model,
        messages,
        temperature: 0.4
      })
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`AI API lỗi (${res.status}): ${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || '';
    if (!text) throw new Error('AI không trả về nội dung.');
    return JSON.parse(extractJsonText(text));
  }

  throw new Error('Nhà cung cấp AI không hợp lệ.');
}

export async function testAiConnection(settings) {
  const result = await callAiJson({
    settings,
    prompt: 'Return JSON: {"ok": true, "message": "Xin chào từ Wortschatz!"}'
  });
  return result;
}
