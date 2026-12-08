import { NextResponse } from 'next/server';

export interface AiConfig {
  provider: 'gemini' | 'openai';
  apiKey: string;
  baseUrl: string;
  model: string;
}

export function parseAiConfig(request: Request): { config?: AiConfig; errorResponse?: NextResponse } {
  const headers = request.headers;

  const providerHeader = (headers.get('x-ai-provider') || 'gemini').trim().toLowerCase();
  const provider: 'gemini' | 'openai' = providerHeader === 'openai' ? 'openai' : 'gemini';

  const aiKeyHeader = headers.get('x-ai-key');
  const geminiKeyHeader = headers.get('x-gemini-key');
  const apiKey = (aiKeyHeader || geminiKeyHeader || '').trim();

  if (!apiKey) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Chưa cấu hình AI API Key. Vui lòng nhập API Key ở phần Cài đặt AI.' },
        { status: 400 }
      ),
    };
  }

  let baseUrl = (headers.get('x-ai-base-url') || 'https://api.openai.com/v1').trim();
  while (baseUrl.endsWith('/')) {
    baseUrl = baseUrl.slice(0, -1);
  }

  if (!baseUrl.startsWith('http://') && !baseUrl.startsWith('https://')) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Base URL phải bắt đầu bằng http:// hoặc https://' },
        { status: 400 }
      ),
    };
  }

  let model = (headers.get('x-ai-model') || '').trim();
  if (!model) {
    if (provider === 'gemini') {
      model = 'gemini-2.5-flash';
    } else {
      return {
        errorResponse: NextResponse.json(
          { error: 'Vui lòng cung cấp tên model (x-ai-model) khi sử dụng OpenAI-compatible provider.' },
          { status: 400 }
        ),
      };
    }
  }

  return {
    config: {
      provider,
      apiKey,
      baseUrl,
      model,
    },
  };
}

function handleUpstreamError(resStatus: number, errorText: string): NextResponse {
  console.error(`Upstream AI Error [Status ${resStatus}]:`, errorText);
  if (resStatus === 429) {
    return NextResponse.json(
      {
        error: 'RATE_LIMIT',
        message: 'Key đang chạm giới hạn tốc độ hoặc hết hạn mức miễn phí của nhà cung cấp.',
      },
      { status: 429 }
    );
  }
  return NextResponse.json(
    { error: `Lỗi từ AI Provider: ${resStatus} - ${errorText.slice(0, 300)}` },
    { status: resStatus >= 400 && resStatus < 600 ? resStatus : 502 }
  );
}

export async function generateAiText(
  config: AiConfig,
  prompt: string,
  systemInstruction?: string
): Promise<Response | NextResponse> {
  if (config.provider === 'gemini') {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      config.model
    )}:generateContent?key=${encodeURIComponent(config.apiKey)}`;

    let contents: any;
    if (systemInstruction) {
      contents = [
        {
          role: 'user',
          parts: [{ text: `${systemInstruction}\n\n${prompt}` }],
        },
      ];
    } else {
      contents = [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ];
    }

    const res = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ contents }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return handleUpstreamError(res.status, errText);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (text === undefined || text === null) {
      return NextResponse.json(
        { error: 'Không nhận được kết quả phản hồi từ Gemini API.' },
        { status: 502 }
      );
    }
    return NextResponse.json({ text });
  } else {
    const url = `${config.baseUrl}/chat/completions`;
    const messages: any[] = [];
    if (systemInstruction) {
      messages.push({ role: 'system', content: systemInstruction });
    }
    messages.push({ role: 'user', content: prompt });

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        stream: false,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return handleUpstreamError(res.status, errText);
    }

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (text === undefined || text === null) {
      return NextResponse.json(
        { error: 'Không nhận được kết quả phản hồi từ OpenAI-compatible API.' },
        { status: 502 }
      );
    }
    return NextResponse.json({ text });
  }
}


export async function streamAiText(
  config: AiConfig,
  prompt: string,
  systemInstruction?: string
): Promise<Response | NextResponse> {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  if (config.provider === 'gemini') {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      config.model
    )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(config.apiKey)}`;

    let contents: any;
    if (systemInstruction) {
      contents = [
        {
          role: 'user',
          parts: [{ text: `${systemInstruction}\n\n${prompt}` }],
        },
      ];
    } else {
      contents = [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ];
    }

    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ contents }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return handleUpstreamError(geminiRes.status, errText);
    }

    const stream = new ReadableStream({
      async start(controller) {
        const reader = geminiRes.body?.getReader();
        if (!reader) {
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
          return;
        }

        try {
          let buffer = '';
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmedLine = line.trim();
              if (trimmedLine.startsWith('data:')) {
                const jsonStr = trimmedLine.slice(5).trim();
                if (jsonStr) {
                  try {
                    const parsed = JSON.parse(jsonStr);
                    const chunkText = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (chunkText) {
                      const ssePayload = `data: ${JSON.stringify({ text: chunkText })}\n\n`;
                      controller.enqueue(encoder.encode(ssePayload));
                    }
                  } catch (e) {
                    // Ignore JSON parse errors on partial chunks
                  }
                }
              }
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        } catch (error) {
          console.error('Streaming error in Gemini adapter:', error);
          controller.error(error);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });
  } else {
    const url = `${config.baseUrl}/chat/completions`;
    const messages: any[] = [];
    if (systemInstruction) {
      messages.push({ role: 'system', content: systemInstruction });
    }
    messages.push({ role: 'user', content: prompt });

    const openAiRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        stream: true,
      }),
    });

    if (!openAiRes.ok) {
      const errText = await openAiRes.text();
      return handleUpstreamError(openAiRes.status, errText);
    }

    const stream = new ReadableStream({
      async start(controller) {
        const reader = openAiRes.body?.getReader();
        if (!reader) {
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
          return;
        }

        try {
          let buffer = '';
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmedLine = line.trim();
              if (trimmedLine.startsWith('data:')) {
                const dataStr = trimmedLine.slice(5).trim();
                if (dataStr === '[DONE]') {
                  continue;
                }
                if (dataStr) {
                  try {
                    const parsed = JSON.parse(dataStr);
                    const deltaText = parsed?.choices?.[0]?.delta?.content;
                    if (deltaText) {
                      const ssePayload = `data: ${JSON.stringify({ text: deltaText })}\n\n`;
                      controller.enqueue(encoder.encode(ssePayload));
                    }
                  } catch (e) {
                    // Ignore JSON parse errors on partial chunks
                  }
                }
              }
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        } catch (error) {
          console.error('Streaming error in OpenAI-compatible adapter:', error);
          controller.error(error);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });
  }
}
