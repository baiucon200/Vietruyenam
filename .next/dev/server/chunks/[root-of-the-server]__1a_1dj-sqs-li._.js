module.exports=["[project]/src/app/api/ai/summarize/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
;
async function POST(request) {
    try {
        const { mode, text, codexNames, apiKey } = await request.json();
        if (!apiKey || !apiKey.trim()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Chưa cấu hình Gemini API Key. Vui lòng nhập API Key ở phần Cài đặt AI.'
            }, {
                status: 400
            });
        }
        if (!text || !text.trim() || text.trim().length < 10) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Văn bản quá ngắn để thực hiện tóm tắt.'
            }, {
                status: 400
            });
        }
        let prompt = '';
        const namesList = Array.isArray(codexNames) ? codexNames.join(', ') : '';
        if (mode === 'chapter') {
            prompt = `Bạn là một trợ lý AI chuyên nghiệp phân tích văn bản tiểu thuyết.
Dưới đây là nội dung chương truyện cần tóm tắt.
Danh sách tên nhân vật / địa điểm / vật phẩm / quy tắc chuẩn (Codex) trong truyện (nếu có): [${namesList}].

YÊU CẦU NGHIÊM NGẶT:
- Chỉ dùng thông tin có thật trong văn bản được cung cấp, tuyệt đối không bịa thêm tình tiết ngoài văn bản.
- Giữ đúng chính xác tên các thực thể trong danh sách [codexNames] (nếu xuất hiện).
- Trả về kết quả ĐÚNG 4 gạch đầu dòng ngắn gọn (tổng dung lượng tối đa 300 từ) theo định dạng chính xác sau:
- Sự kiện chính đã xảy ra: ...
- Biến động nhân vật (vị trí, thương tích, quan hệ): ...
- Manh mối / vật phẩm / quy tắc mới lộ diện: ...
- Điểm mở nối sang chương hoặc tập tiếp theo: ...

NỘI DUNG CHƯƠNG:
${text}`;
        } else if (mode === 'book') {
            prompt = `Bạn là một trợ lý AI chuyên nghiệp tổng hợp cốt truyện tiểu thuyết.
Dưới đây là chuỗi tóm tắt của các chương trong tập truyện:
${text}

YÊU CẦU NGHIÊM NGẶT:
- Nén các tóm tắt chương trên thành bản tóm tắt chung của cả Tập (tối đa 250 từ).
- Giữ mạch nối đuôi liền mạch sang tập sau, phản ánh tiến trình cốt truyện và sự phát triển của tập này.
- Trả về văn bản súc tích, rõ ràng bằng tiếng Việt.`;
        } else {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Chế độ (mode) tóm tắt không hợp lệ.'
            }, {
                status: 400
            });
        }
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
            summary: generatedText.trim()
        });
    } catch (error) {
        console.error('Error in AI summarize route:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Lỗi server khi gọi AI tóm tắt.'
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

//# sourceMappingURL=%5Broot-of-the-server%5D__1a_1dj-sqs-li._.js.map