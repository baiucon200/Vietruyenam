module.exports=["[project]/src/app/api/ai/comic-script/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
async function POST(request) {
    try {
        const { sceneText, codexSummary, apiKey } = await request.json();
        if (!apiKey || !apiKey.trim()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Chưa cấu hình Gemini API Key. Vui lòng nhập API Key ở phần Cài đặt AI.'
            }, {
                status: 400
            });
        }
        if (!sceneText || !sceneText.trim()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Thiếu đoạn văn bản cảnh truyện (sceneText).'
            }, {
                status: 400
            });
        }
        const codexContext = codexSummary && codexSummary.trim() ? codexSummary.trim() : '(Không có tóm tắt Codex cụ thể)';
        const systemPrompt = `Bạn là một đạo diễn hoạt hình và họa sĩ storyboard chuyên nghiệp. Nhiệm vụ của bạn là chuyển đổi đoạn văn bản cảnh truyện tiểu thuyết tiếng Việt được cung cấp thành danh sách phân cảnh truyện tranh (comic storyboard).

YÊU CẦU NGHIÊM NGẶT:
1. Chia thành các phân cảnh hợp lý, tối đa 6–8 khung (panels) cho mỗi lần chuyển đổi.
2. Mỗi khung bao gồm các mục rõ ràng theo định dạng sau:
   - Khung số [1, 2, 3...]
   - Góc máy & Bối cảnh (Camera angle & Setting): Miêu tả chi tiết góc nhìn (toàn cảnh, trung cảnh, cận cảnh, góc thấp...) và bối cảnh không gian.
   - Nhân vật & Biểu cảm/Hành động (Characters & Action/Expression): Miêu tả tư thế, biểu cảm khuôn mặt và hành động của nhân vật.
   - Lời thoại / SFX (Dialogue / Sound Effects): Các câu thoại trích dẫn từ truyện hoặc âm thanh hiệu ứng (SFX) phù hợp.
3. Tuyệt đối KHÔNG bịa thêm chi tiết mâu thuẫn hoặc sai lệch với tóm tắt Codex của truyện (codexSummary): "${codexContext}".
4. Trình bày bằng tiếng Việt rõ ràng, sinh động, dễ làm kịch bản vẽ truyện tranh.

ĐOẠN VĂN BẢN CẢNH TRUYỆN:
${sceneText}

Hãy tạo danh sách phân cảnh truyện tranh ngay lập tức:`;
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
            console.error('Gemini API Error (Comic Script):', errorData);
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
                error: 'Không nhận được kết quả phân cảnh truyện tranh từ Gemini API.'
            }, {
                status: 502
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            comicScript: generatedText.trim()
        });
    } catch (error) {
        console.error('Error in AI comic-script route:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Lỗi server khi tạo phân cảnh truyện tranh.'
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

//# sourceMappingURL=%5Broot-of-the-server%5D__0n360v7q0eoz2._.js.map