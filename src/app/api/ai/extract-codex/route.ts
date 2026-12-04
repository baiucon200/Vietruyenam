import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { chapterContent, existingNames, apiKey } = await request.json();

    if (!apiKey || !apiKey.trim()) {
      return NextResponse.json(
        { error: 'Chưa cấu hình Gemini API Key. Vui lòng nhập API Key ở phần Cài đặt AI.' },
        { status: 400 }
      );
    }

    if (!chapterContent || !chapterContent.trim()) {
      return NextResponse.json(
        { error: 'Nội dung chương trống. Vui lòng cung cấp nội dung chương để trích xuất Codex.' },
        { status: 400 }
      );
    }

    const existingList =
      Array.isArray(existingNames) && existingNames.length > 0
        ? existingNames.join(', ')
        : '(Chưa có mục nào)';

    const prompt = `Bạn là một biên tập viên tiểu thuyết chuyên nghiệp. Nhiệm vụ của bạn là đọc nội dung chương truyện hiện tại và trích xuất các mục Codex nổi bật nhất (tối đa 5 mục nổi bật nhất trong chương, tránh trùng lặp với danh sách các mục đã tồn tại trong truyện).

DANH SÁCH TÊN MỤC CODEX ĐÃ TỒN TẠI TRONG TRUYỆN (TUYỆT ĐỐI KHÔNG TRÍCH XUẤT LẠI CÁC TÊN NÀY):
[${existingList}]

YÊU CẦU NGHIÊM NGẶT VỀ ĐỊNH DẠNG VÀ NỘI DUNG:
1. Trích xuất tối đa 5 mục nổi bật nhất xuất hiện hoặc được nhắc đến trong chương (nhân vật, sự kiện, địa danh, quy tắc...).
2. Trả về ĐÚNG định dạng JSON dạng mảng (Array) các object, không kèm bất kỳ văn bản giải thích nào ngoài JSON. Nếu có markdown code fence (như \`\`\`json ... \`\`\`), hãy đảm bảo cấu trúc JSON hợp lệ để parse.
3. Mỗi object trong mảng gồm các trường sau:
   - "name": Tên mục Codex (chuẩn xác theo chương).
   - "category": Phân loại, bắt buộc phải chọn một trong các giá trị sau: "CHARACTER" (nếu là nhân vật), "LOCATION" (nếu là địa danh), "ITEM" (nếu là vật phẩm), "RULE" (nếu là quy tắc), hoặc "EVENT" (nếu là sự kiện).
   - "description": Mô tả ngắn gọn (tối đa 2-3 câu).
   - "pronounsRule": Quy tắc xưng hô (nếu là nhân vật, ví dụ: "Xưng là ta, gọi người đối diện là ngươi", hoặc "Để trống nếu không phải nhân vật").
   - "statusNote": Trạng thái hoặc sự kiện nổi bật trong chương này (ví dụ: "Bị thương ở vai trái", "Đang ở thành phố X", "Đã khởi phát sự kiện...").

NỘI DUNG CHƯƠNG:
${chapterContent.trim()}

Hãy trả về JSON danh sách Codex gợi ý ngay lập tức:`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey.trim()}`;

    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    });

    if (!geminiRes.ok) {
      const errorData = await geminiRes.text();
      console.error('Gemini API Error (Extract Codex):', errorData);
      return NextResponse.json(
        { error: `Lỗi từ Gemini API: ${geminiRes.status} - ${geminiRes.statusText}` },
        { status: 502 }
      );
    }

    const geminiData = await geminiRes.json();
    const generatedText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      return NextResponse.json(
        { error: 'Không nhận được kết quả phản hồi từ Gemini API.' },
        { status: 502 }
      );
    }

    // Parse JSON safely, handling markdown code fences if present
    let cleanedJsonText = generatedText.trim();
    if (cleanedJsonText.startsWith('```')) {
      cleanedJsonText = cleanedJsonText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
    }

    let parsedEntries = [];
    try {
      parsedEntries = JSON.parse(cleanedJsonText);
    } catch (parseError) {
      console.error('Failed to parse Gemini JSON response for extract-codex:', generatedText);
      return NextResponse.json(
        { error: 'AI trả về định dạng không phải JSON hợp lệ. Vui lòng thử lại.' },
        { status: 502 }
      );
    }

    if (!Array.isArray(parsedEntries)) {
      parsedEntries = [parsedEntries];
    }

    return NextResponse.json({ entries: parsedEntries });
  } catch (error) {
    console.error('Error in AI extract-codex route:', error);
    return NextResponse.json({ error: 'Lỗi server khi gọi AI trích xuất Codex.' }, { status: 500 });
  }
}
