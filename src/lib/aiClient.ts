export interface AiConfig {
  provider: 'gemini' | 'openai';
  geminiKey: string;
  openaiBaseUrl: string;
  openaiKey: string;
  openaiModel: string;
}

export interface AiUsage {
  date: string; // 'YYYY-MM-DD'
  calls: number;
  estimatedChars: number;
}

const CONFIG_KEY = 'vietruyenam_ai_config';
const LEGACY_KEY = 'vietruyenam_gemini_key';
const USAGE_KEY = 'vietruyenam_ai_usage';

export function getAiConfig(): AiConfig {
  if (typeof window === 'undefined') {
    return { provider: 'gemini', geminiKey: '', openaiBaseUrl: 'https://api.openai.com/v1', openaiKey: '', openaiModel: '' };
  }

  try {
    const saved = localStorage.getItem(CONFIG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        provider: parsed.provider === 'openai' ? 'openai' : 'gemini',
        geminiKey: typeof parsed.geminiKey === 'string' ? parsed.geminiKey : '',
        openaiBaseUrl: typeof parsed.openaiBaseUrl === 'string' && parsed.openaiBaseUrl ? parsed.openaiBaseUrl : 'https://api.openai.com/v1',
        openaiKey: typeof parsed.openaiKey === 'string' ? parsed.openaiKey : '',
        openaiModel: typeof parsed.openaiModel === 'string' ? parsed.openaiModel : '',
      };
    }
  } catch (e) {}

  const legacyKey = localStorage.getItem(LEGACY_KEY) || '';
  const defaultConfig: AiConfig = {
    provider: 'gemini',
    geminiKey: legacyKey.trim(),
    openaiBaseUrl: 'https://api.openai.com/v1',
    openaiKey: '',
    openaiModel: '',
  };
  
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(defaultConfig));
  } catch (e) {}

  return defaultConfig;
}

export function saveAiConfig(config: AiConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    if (config.provider === 'gemini' && config.geminiKey) {
      localStorage.setItem(LEGACY_KEY, config.geminiKey.trim());
    }
  } catch (e) {}
}

export function buildAiHeaders(): Record<string, string> {
  const config = getAiConfig();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-ai-provider': config.provider,
  };

  if (config.provider === 'openai') {
    headers['x-ai-key'] = config.openaiKey.trim();
    headers['x-ai-base-url'] = config.openaiBaseUrl.trim();
    headers['x-ai-model'] = config.openaiModel.trim();
  } else {
    const key = (config.geminiKey || localStorage.getItem(LEGACY_KEY) || '').trim();
    headers['x-ai-key'] = key;
    headers['x-gemini-key'] = key;
  }

  return headers;
}

export function getAiUsage(): AiUsage {
  const today = new Date().toISOString().slice(0, 10);
  if (typeof window === 'undefined') {
    return { date: today, calls: 0, estimatedChars: 0 };
  }

  try {
    const saved = localStorage.getItem(USAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.date === today) {
        return {
          date: today,
          calls: typeof parsed.calls === 'number' ? parsed.calls : 0,
          estimatedChars: typeof parsed.estimatedChars === 'number' ? parsed.estimatedChars : 0,
        };
      }
    }
  } catch (e) {}

  const freshUsage: AiUsage = { date: today, calls: 0, estimatedChars: 0 };
  try {
    localStorage.setItem(USAGE_KEY, JSON.stringify(freshUsage));
  } catch (e) {}

  return freshUsage;
}

export function recordAiUsage(chars: number = 0): AiUsage {
  const usage = getAiUsage();
  usage.calls += 1;
  usage.estimatedChars += Math.max(0, chars);
  try {
    localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('vietruyenam_ai_usage_updated', { detail: usage }));
    }
  } catch (e) {}
  return usage;
}

export function resetAiUsage(): AiUsage {
  const today = new Date().toISOString().slice(0, 10);
  const freshUsage: AiUsage = { date: today, calls: 0, estimatedChars: 0 };
  try {
    localStorage.setItem(USAGE_KEY, JSON.stringify(freshUsage));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('vietruyenam_ai_usage_updated', { detail: freshUsage }));
    }
  } catch (e) {}
  return freshUsage;
}

export interface FetchAiOptions extends RequestInit {
  estimatedPromptChars?: number;
}

export async function fetchAi(input: RequestInfo | URL, init?: FetchAiOptions, estimatedPromptChars?: number): Promise<Response> {
  const headers = {
    ...buildAiHeaders(),
    ...(init?.headers || {}),
  };

  const res = await fetch(input, {
    ...(init || {}),
    headers,
  });

  if (res.status === 429) {
    const errorObj: any = new Error('Hệ thống AI đang chạm giới hạn tốc độ (429 Rate Limit) hoặc hết hạn mức của nhà cung cấp. Vui lòng thử lại sau vài phút hoặc chuyển sang cấu hình AI khác.');
    errorObj.isRateLimit = true;
    errorObj.status = 429;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('vietruyenam_ai_ratelimit', { detail: { message: errorObj.message } }));
    }
    throw errorObj;
  }

  try {
    const cloned = res.clone();
    const data = await cloned.json();
    if (data && (data.error === 'RATE_LIMIT' || data.status === 429)) {
      const errorObj: any = new Error(data.message || 'Hệ thống AI đang chạm giới hạn tốc độ (429 Rate Limit) hoặc hết hạn mức của nhà cung cấp. Vui lòng thử lại sau vài phút hoặc chuyển sang cấu hình AI khác.');
      errorObj.isRateLimit = true;
      errorObj.status = 429;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('vietruyenam_ai_ratelimit', { detail: { message: errorObj.message } }));
      }
      throw errorObj;
    }
  } catch (e: any) {
    if (e && e.isRateLimit) throw e;
  }

  if (res.ok) {
    recordAiUsage(estimatedPromptChars || 500);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('vietruyenam_ai_success'));
    }
  }

  return res;
}
