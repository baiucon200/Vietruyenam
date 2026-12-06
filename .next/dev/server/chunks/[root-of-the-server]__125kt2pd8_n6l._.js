module.exports=["[project]/src/app/api/ai/extract-codex/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
async function POST(request) {
    try {
        const { chapterContent, chapterSummary, existingCodex, apiKey } = await request.json();
        if (!apiKey || !apiKey.trim()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Chưa cấu hình Gemini API Key. Vui lòng nhập API Key ở phần Cài đặt AI.'
            }, {
                status: 400
            });
        }
        if (!chapterContent || !chapterContent.trim()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Nội dung chương trống. Vui lòng cung cấp nội dung chương để kiểm tra tính nhất quán.'
            }, {
                status: 400
            });
        }
        const codexSummary = Array.isArray(existingCodex) && existingCodex.length > 0 ? existingCodex.map((c)=>`- [${c.category}] ${c.name} (Bí danh: ${c.aliases || 'Không'}, Xưng hô: ${c.pronounsRule || 'N/A'}, Trạng thái hiện tại: ${c.statusNote || 'N/A'}): ${c.description || ''}`).join('\n') : '(Chưa có mục Codex nào)';
        const prompt = `Bạn là một biên tập viên tiểu thuyết và chuyên gia kiểm tra tính nhất quán (continuity editor) sắc bén. Nhiệm vụ của bạn là rà soát chương truyện hiện tại so với dữ liệu bách khoa (Codex) hiện có của bộ truyện để phát hiện các điểm mâu thuẫn/lệch lạc và đề xuất cập nhật Codex.

DỮ LIỆU CODEX HIỆN CÓ CỦA BỘ TRUYỆN:
${codexSummary}

TÓM TẮT CHƯƠNG HIỆN TẠI:
${chapterSummary ? chapterSummary.trim() : '(Chưa có tóm tắt)'}

NỘI DUNG CHƯƠNG HIỆN TẠI:
${chapterContent.trim()}

YÊU CẦU NGHIÊM NGẶT VỀ ĐỊNH DẠNG VÀ NỘI DUNG:
1. Phân tích nội dung và trả về ĐÚNG định dạng JSON dạng Object với 2 trường chính:
   - "contradictions": Mảng các object chứa các điểm mâu thuẫn / lệch lạc (ví dụ: nhân vật đã chết nhưng xuất hiện, sai quy tắc xưng hô, thay đổi tình trạng vật phẩm/vết thương mâu thuẫn với Codex). Mỗi object gồm:
     + "title": Tiêu đề ngắn gọn về điểm mâu thuẫn (ví dụ: "Mâu thuẫn trạng thái nhân vật A").
     + "description": Giải thích chi tiết sự mâu thuẫn giữa chương và Codex.
   - "suggestions": Mảng các object chứa các mục Codex mới hoặc đề xuất cập nhật trạng thái mục Codex hiện có dựa trên chương này. Mỗi object gồm:
     + "name": Tên mục Codex cần thêm hoặc cập nhật.
     + "category": Phân loại ("CHARACTER", "LOCATION", "ITEM", "RULE", "EVENT").
     + "description": Mô tả ngắn gọn.
     + "pronounsRule": Quy tắc xưng hô (nếu có).
     + "statusNote": Trạng thái mới ghi nhận trong chương này.

2. Trả về thuần túy JSON (có thể bọc trong \`\`\`json ... \`\`\`), không kèm văn bản thừa ngoài JSON. Nếu không có mâu thuẫn nào, trả về mảng "contradictions" rỗng.

Hãy trả về kết quả JSON kiểm tra tính nhất quán ngay lập tức:`;
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey.trim()}`;
        const geminiRes = await fetch(geminiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            {
                                text: prompt
                            }
                        ]
                    }
                ]
            })
        });
        if (!geminiRes.ok) {
            const errorData = await geminiRes.text();
            console.error('Gemini API Error (Consistency Check):', errorData);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: `Lỗi từ Gemini API: ${geminiRes.status} - ${geminiRes.statusText}`
            }, {
                status: 502
            });
        }
        const geminiData = await geminiRes.json();
        const generatedText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!generatedText) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Không nhận được kết quả phản hồi từ Gemini API.'
            }, {
                status: 502
            });
        }
        let cleanedJsonText = generatedText.trim();
        if (cleanedJsonText.startsWith('```')) {
            cleanedJsonText = cleanedJsonText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
        }
        let parsedResult = {
            contradictions: [],
            suggestions: []
        };
        try {
            parsedResult = JSON.parse(cleanedJsonText);
        } catch (parseError) {
            console.error('Failed to parse Gemini JSON response for consistency check:', generatedText);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'AI trả về định dạng không phải JSON hợp lệ. Vui lòng thử lại.'
            }, {
                status: 502
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            contradictions: Array.isArray(parsedResult.contradictions) ? parsedResult.contradictions : [],
            suggestions: Array.isArray(parsedResult.suggestions) ? parsedResult.suggestions : []
        });
    } catch (error) {
        console.error('Error in AI consistency check route:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Lỗi server khi gọi AI kiểm tra nhất quán.'
        }, {
            status: 500
        });
    }
}
}),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__125kt2pd8_n6l._.js.map