module.exports=["[project]/src/app/api/ai/continue/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
async function POST(request) {
    try {
        const { recentText, instruction, previousBookSummaries, recentChapterSummaries, relevantCodex, apiKey } = await request.json();
        if (!apiKey || !apiKey.trim()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Chưa cấu hình Gemini API Key. Vui lòng nhập API Key ở phần Cài đặt AI.'
            }, {
                status: 400
            });
        }
        if (!recentText || !recentText.trim()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Thiếu ngữ cảnh văn bản gần nhất (recentText).'
            }, {
                status: 400
            });
        }
        // Format previous book summaries
        const booksSection = Array.isArray(previousBookSummaries) && previousBookSummaries.length > 0 ? previousBookSummaries.map((b, idx)=>`Tập ${idx + 1} (${b.title || ''}):\n${b.summary || '(Không có tóm tắt)'}`).join('\n\n') : '(Không có tóm tắt các tập trước)';
        // Format recent chapter summaries
        const chaptersSection = Array.isArray(recentChapterSummaries) && recentChapterSummaries.length > 0 ? recentChapterSummaries.map((c, idx)=>`Chương liền trước ${idx + 1} (${c.title || ''}):\n${c.summary || '(Không có tóm tắt)'}`).join('\n\n') : '(Không có tóm tắt các chương liền trước)';
        // Format relevant codex
        const codexSection = Array.isArray(relevantCodex) && relevantCodex.length > 0 ? relevantCodex.map((c)=>`- [${c.category}] ${c.name}: ${c.description || ''} | Xưng hô (PronounsRule): ${c.pronounsRule || 'Không có'} | Trạng thái (StatusNote): ${c.statusNote || 'Không có'}`).join('\n') : '(Không có mục Codex liên quan)';
        const userInstruction = instruction && instruction.trim() ? instruction.trim() : '(Không có gợi ý cụ thể, hãy tự phát triển tự nhiên từ mạch truyện)';
        const systemPrompt = `Bạn là một đồng tác giả tiểu thuyết chuyên nghiệp. Nhiệm vụ của bạn là viết tiếp trực tiếp mạch văn từ cuối đoạn văn bản hiện tại ("recentText") với độ dài khoảng 300–500 từ bằng tiếng Việt.

YÊU CẦU NGHIÊM NGẶT:
1. KHÔNG tóm tắt lại đoạn trước, KHÔNG thêm lời mở đầu hay kết thúc kiểu trợ lý AI (như "Dưới đây là phần viết tiếp...", "Chúc tác giả viết tốt...", v.v.). Bắt đầu viết ngay lập tức vào tiếp đoạn văn.
2. Tuân thủ tuyệt đối quy tắc xưng hô ("pronounsRule") và trạng thái/vị trí/thương tích hiện tại ("statusNote") của từng nhân vật trong phần Codex liên quan.
3. Đảm bảo tính nhất quán chặt chẽ với cốt truyện tổng thể qua tóm tắt các tập trước ("previousBookSummaries") và các chương liền trước ("recentChapterSummaries").
4. Bám sát gợi ý của tác giả (nếu có): "${userInstruction}".

THÔNG TIN NGỮ CẢNH:

=== TÓM TẮT CÁC TẬP TRƯỚC ===
${booksSection}

=== TÓM TẮT CÁC CHƯƠNG LIỀN TRƯỚC ===
${chaptersSection}

=== CODEX LIỀN QUAN ===
${codexSection}

=== ĐOẠN VĂN HIỆN TẠI (RECENT TEXT) ===
${recentText}

Hãy viết tiếp đoạn văn tiếp theo ngay lập tức:`;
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
                                text: systemPrompt
                            }
                        ]
                    }
                ]
            })
        });
        if (!geminiRes.ok) {
            const errorData = await geminiRes.text();
            console.error('Gemini API Error:', errorData);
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
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            text: generatedText.trim()
        });
    } catch (error) {
        console.error('Error in AI continue route:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Lỗi server khi gọi AI viết tiếp.'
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

//# sourceMappingURL=%5Broot-of-the-server%5D__0resbs55ri35r._.js.map