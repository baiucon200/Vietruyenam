module.exports=["[project]/src/app/series/[id]/page.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Workspace
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$mammoth$2f$lib$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/mammoth/lib/index.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$vietnamese$2d$clean$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/vietnamese-clean.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
;
;
;
function Workspace() {
    const { id } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useParams"])();
    const [s, setS] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [activeCh, setActiveCh] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [title, setTitle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [content, setContent] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [chapterSummary, setChapterSummary] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [saveStatus, setSaveStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('Đã lưu');
    const [rightTab, setRightTab] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('summary');
    const [comicScriptResult, setComicScriptResult] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [isComicLoading, setIsComicLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [aiInstruction, setAiInstruction] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [aiContinueResult, setAiContinueResult] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [isAiContinueLoading, setIsAiContinueLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [editingBookId, setEditingBookId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [bookSummaryText, setBookSummaryText] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [bTitle, setBTitle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cTitle, setCTitle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [targetB, setTargetB] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cCat, setCCat] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('CHARACTER');
    const [cName, setCName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cAliases, setCAliases] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cDesc, setCDesc] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cPronouns, setCPronouns] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cStatus, setCStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [cAvatarUrl, setCAvatarUrl] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [isUploadingAvatar, setIsUploadingAvatar] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    // Codex Extraction AI State
    // Quick Search State & Helpers
    const [quickQuery, setQuickQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [highlightCodexId, setHighlightCodexId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const removeVietnameseTonesAndLower = (str)=>{
        if (!str) return '';
        return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd');
    };
    const getSnippet = (text, query, length = 60)=>{
        if (!text) return '';
        const cleanText = text.replace(/\s+/g, ' ');
        const cleanTextLower = removeVietnameseTonesAndLower(cleanText);
        const queryLower = removeVietnameseTonesAndLower(query);
        const idx = cleanTextLower.indexOf(queryLower);
        if (idx === -1) return cleanText.slice(0, length) + (cleanText.length > length ? '...' : '');
        const start = Math.max(0, idx - Math.floor(length / 2));
        const end = Math.min(cleanText.length, start + length);
        let snippet = cleanText.slice(start, end);
        if (start > 0) snippet = '...' + snippet;
        if (end < cleanText.length) snippet = snippet + '...';
        return snippet;
    };
    const searchResults = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (!quickQuery.trim() || !s) return {
            codexResults: [],
            chapterResults: []
        };
        const q = removeVietnameseTonesAndLower(quickQuery.trim());
        // 1. Lọc Codex (tối đa 6 kết quả)
        const codexResults = (s.codexEntries || []).filter((c)=>{
            const name = removeVietnameseTonesAndLower(c.name || '');
            const cat = removeVietnameseTonesAndLower(c.category || '');
            const aliases = removeVietnameseTonesAndLower(c.aliases || '');
            const desc = removeVietnameseTonesAndLower(c.description || '');
            return name.includes(q) || cat.includes(q) || aliases.includes(q) || desc.includes(q);
        }).slice(0, 6);
        // 2. Lọc Chương (tối đa 8 chương)
        const chapterResults = [];
        if (s.books) {
            for (const b of s.books){
                if (b.chapters) {
                    for (const ch of b.chapters){
                        const chTitle = removeVietnameseTonesAndLower(ch.title || '');
                        const chContent = removeVietnameseTonesAndLower(ch.content || '');
                        if (chTitle.includes(q) || chContent.includes(q)) {
                            chapterResults.push({
                                bookTitle: b.title,
                                chapter: ch,
                                snippet: getSnippet(ch.content || '', quickQuery.trim(), 60)
                            });
                            if (chapterResults.length >= 8) break;
                        }
                    }
                }
                if (chapterResults.length >= 8) break;
            }
        }
        return {
            codexResults,
            chapterResults
        };
    }, [
        quickQuery,
        s
    ]);
    const [isExtractingCodex, setIsExtractingCodex] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [extractedCodexSuggestions, setExtractedCodexSuggestions] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const handleExtractCodexSuggestions = async ()=>{
        if (!activeCh) {
            alert('Vui lòng chọn một chương trước khi gợi ý Codex.');
            return;
        }
        if (!apiKey.trim()) {
            alert('Vui lòng cài đặt Gemini API Key trước khi sử dụng AI.');
            setIsAiModalOpen(true);
            return;
        }
        if (!content.trim() || content.trim().length < 20) {
            alert('Nội dung chương quá ngắn để trích xuất Codex.');
            return;
        }
        setIsExtractingCodex(true);
        setExtractedCodexSuggestions([]);
        try {
            const existingNames = s?.codexEntries ? s.codexEntries.map((c)=>c.name) : [];
            const res = await fetch('/api/ai/extract-codex', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    chapterContent: content,
                    existingNames,
                    apiKey: apiKey.trim()
                })
            });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || 'Lỗi khi gọi AI gợi ý Codex.');
                return;
            }
            setExtractedCodexSuggestions(data.entries || []);
            if (!data.entries || data.entries.length === 0) {
                alert('AI không tìm thấy mục Codex mới nào phù hợp trong chương này.');
            }
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối khi gọi AI trích xuất Codex.');
        } finally{
            setIsExtractingCodex(false);
        }
    };
    const handleAddExtractedCodexEntry = async (entry, index)=>{
        try {
            const payload = {
                seriesId: id,
                category: entry.category || 'CHARACTER',
                name: entry.name,
                aliases: entry.aliases || '',
                description: entry.description || '',
                pronounsRule: entry.pronounsRule || '',
                statusNote: entry.statusNote || '',
                avatarUrl: entry.avatarUrl || ''
            };
            const res = await fetch('/api/codex', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || 'Lỗi khi thêm mục Codex.');
                return;
            }
            // Remove added item from suggestions list
            setExtractedCodexSuggestions((prev)=>prev.filter((_, idx)=>idx !== index));
            await load();
            alert(`Đã thêm mục "${entry.name}" vào Codex thành công!`);
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối khi thêm mục Codex.');
        }
    };
    const [editingCodexId, setEditingCodexId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const handleAvatarUpload = async (e)=>{
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            alert('Vui lòng chọn file định dạng ảnh (image/*).');
            e.target.value = '';
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            alert('Dung lượng ảnh không được vượt quá 2MB.');
            e.target.value = '';
            return;
        }
        const formData = new FormData();
        formData.append('file', file);
        setIsUploadingAvatar(true);
        try {
            const res = await fetch('/api/codex/upload', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || 'Lỗi khi tải lên ảnh đại diện.');
                return;
            }
            setCAvatarUrl(data.avatarUrl);
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối khi tải lên ảnh.');
        } finally{
            setIsUploadingAvatar(false);
            e.target.value = '';
        }
    };
    // BYOK AI Key State
    const [apiKey, setApiKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [isAiModalOpen, setIsAiModalOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isAiLoading, setIsAiLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [aiBookLoadingId, setAiBookLoadingId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    // Translation State
    const [isTranslateModalOpen, setIsTranslateModalOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [translateDirection, setTranslateDirection] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('vi-to-en');
    const [translateSourceText, setTranslateSourceText] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [translateResultText, setTranslateResultText] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('');
    const [isTranslateLoading, setIsTranslateLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [translateSelRange, setTranslateSelRange] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const timer = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const fileInputRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const codexAvatarInputRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const editorTextAreaRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const multiFileInputRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const handleMultiFilesChange = async (e)=>{
        const filesList = e.target.files;
        if (!filesList || filesList.length === 0) return;
        // Kiểm tra xem đã chọn Tập nào chưa (dựa vào activeCh thuộc tập nào, hoặc tìm book chứa activeCh)
        // Nếu activeCh tồn tại, xác định bookId từ activeCh. Nếu không có activeCh, thử xem có book nào trong s.books không hoặc báo lỗi.
        let currentBook = null;
        if (activeCh && s?.books) {
            for (const b of s.books){
                if (b.chapters?.some((ch)=>ch.id === activeCh.id)) {
                    currentBook = b;
                    break;
                }
            }
        }
        if (!currentBook && s?.books?.length === 1) {
            currentBook = s.books[0];
        }
        if (!currentBook) {
            alert('Vui lòng chọn hoặc tạo một Tập trước khi nhập nhiều file thành chương!');
            e.target.value = '';
            return;
        }
        // Sắp xếp danh sách file theo tên tự nhiên
        const files = Array.from(filesList).sort((a, b)=>a.name.localeCompare(b.name, undefined, {
                numeric: true,
                sensitivity: 'base'
            }));
        let createdCount = 0;
        let skippedCount = 0;
        let firstCreatedChapter = null;
        // Xác định orderIndex tiếp theo sau chương cuối cùng của Tập đang chọn
        let maxOrderIndex = -1;
        if (currentBook.chapters && currentBook.chapters.length > 0) {
            maxOrderIndex = Math.max(...currentBook.chapters.map((ch)=>ch.orderIndex ?? 0));
        }
        for(let i = 0; i < files.length; i++){
            const file = files[i];
            const fileName = file.name.toLowerCase();
            const isTxt = fileName.endsWith('.txt');
            const isDocx = fileName.endsWith('.docx');
            if (!isTxt && !isDocx || file.size === 0) {
                skippedCount++;
                continue;
            }
            try {
                let rawText = '';
                if (isTxt) {
                    rawText = await file.text();
                } else if (isDocx) {
                    const arrayBuffer = await file.arrayBuffer();
                    const result = await __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$mammoth$2f$lib$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].extractRawText({
                        arrayBuffer
                    });
                    rawText = result.value || '';
                }
                const normalizedText = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$vietnamese$2d$clean$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeVietnameseText"])(rawText);
                if (!normalizedText) {
                    skippedCount++;
                    continue;
                }
                // Đặt tên chương mới theo tên file (bỏ đuôi .txt / .docx)
                let chTitle = file.name;
                if (chTitle.toLowerCase().endsWith('.txt')) {
                    chTitle = chTitle.slice(0, -4);
                } else if (chTitle.toLowerCase().endsWith('.docx')) {
                    chTitle = chTitle.slice(0, -5);
                }
                maxOrderIndex++;
                const res = await fetch('/api/chapters', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        bookId: currentBook.id,
                        title: chTitle,
                        content: normalizedText,
                        orderIndex: maxOrderIndex
                    })
                });
                if (res.ok) {
                    const newCh = await res.json();
                    createdCount++;
                    if (!firstCreatedChapter) {
                        firstCreatedChapter = newCh;
                    }
                } else {
                    skippedCount++;
                }
            } catch (err) {
                console.error(err);
                skippedCount++;
            }
        }
        e.target.value = '';
        // Báo tổng kết rõ ràng bằng tiếng Việt
        alert(`Đã tạo ${createdCount} chương mới, bỏ qua ${skippedCount} file rỗng/lỗi`);
        if (createdCount > 0) {
            await load();
            if (firstCreatedChapter) {
                selectCh(firstCreatedChapter);
            }
        }
    };
    const handleFileChange = async (e)=>{
        const file = e.target.files?.[0];
        if (!file) return;
        const fileName = file.name.toLowerCase();
        const isTxt = fileName.endsWith('.txt');
        const isDocx = fileName.endsWith('.docx');
        if (!isTxt && !isDocx) {
            alert('Định dạng file không hỗ trợ. Vui lòng chọn file .txt hoặc .docx');
            e.target.value = '';
            return;
        }
        if (file.size === 0) {
            alert('File được chọn đang trống. Vui lòng chọn file có nội dung.');
            e.target.value = '';
            return;
        }
        try {
            let rawText = '';
            if (isTxt) {
                rawText = await file.text();
            } else if (isDocx) {
                const arrayBuffer = await file.arrayBuffer();
                const result = await __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$mammoth$2f$lib$2f$index$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].extractRawText({
                    arrayBuffer
                });
                rawText = result.value || '';
            }
            const normalizedText = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$vietnamese$2d$clean$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeVietnameseText"])(rawText);
            if (!normalizedText) {
                alert('File không chứa văn bản hợp lệ hoặc nội dung trống.');
                e.target.value = '';
                return;
            }
            let applyText = normalizedText;
            if (content.trim().length > 0) {
                const confirmResult = window.confirm('Chương hiện tại đã có nội dung. Bạn muốn ghi đè nội dung mới hay nối thêm vào cuối?');
                if (confirmResult) {
                    applyText = normalizedText;
                } else {
                    const separator = content.endsWith('\n') ? '\n' : '\n\n';
                    applyText = content + separator + normalizedText;
                }
            }
            setContent(applyText);
            alert('Đã nhập file thành công! Hệ thống sẽ tự động lưu.');
        } catch (err) {
            console.error(err);
            alert('Đã xảy ra lỗi khi đọc file. Vui lòng thử lại với file khác.');
        } finally{
            e.target.value = '';
        }
    };
    const handleNormalizeContent = ()=>{
        if (!content.trim()) {
            alert('Nội dung chương đang trống.');
            return;
        }
        const cleaned = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$vietnamese$2d$clean$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeVietnameseText"])(content);
        setContent(cleaned);
        alert('Đã chuẩn hóa dấu và khoảng trắng thành công! Hệ thống sẽ tự động lưu.');
    };
    const handleOpenTranslateModal = ()=>{
        if (!activeCh) {
            alert('Vui lòng chọn một chương trước khi sử dụng tính năng dịch.');
            return;
        }
        const textarea = editorTextAreaRef.current;
        let textToTranslate = '';
        let range = null;
        if (textarea && textarea.selectionStart !== textarea.selectionEnd) {
            textToTranslate = textarea.value.substring(textarea.selectionStart, textarea.selectionEnd).trim();
            range = {
                start: textarea.selectionStart,
                end: textarea.selectionEnd
            };
        }
        if (!textToTranslate) {
            if (!content.trim()) {
                alert('Nội dung chương đang trống.');
                return;
            }
            textToTranslate = content;
            range = null;
        }
        setTranslateSourceText(textToTranslate);
        setTranslateSelRange(range);
        setTranslateResultText('');
        setIsTranslateModalOpen(true);
    };
    const handleRunTranslate = async ()=>{
        if (!apiKey.trim()) {
            alert('Vui lòng cài đặt Gemini API Key trước khi sử dụng AI.');
            setIsAiModalOpen(true);
            return;
        }
        if (!translateSourceText.trim()) {
            alert('Không có văn bản để dịch.');
            return;
        }
        setIsTranslateLoading(true);
        setTranslateResultText('');
        try {
            const glossaryNames = s?.codexEntries ? s.codexEntries.map((c)=>c.name) : [];
            const res = await fetch('/api/ai/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: translateSourceText,
                    direction: translateDirection,
                    glossaryNames,
                    apiKey: apiKey.trim()
                })
            });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || 'Lỗi khi gọi AI dịch thuật.');
                return;
            }
            setTranslateResultText(data.text);
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối khi gọi AI dịch thuật.');
        } finally{
            setIsTranslateLoading(false);
        }
    };
    const handleReplaceWithTranslation = ()=>{
        if (!translateResultText.trim()) return;
        if (translateSelRange) {
            const before = content.substring(0, translateSelRange.start);
            const after = content.substring(translateSelRange.end);
            setContent(before + translateResultText + after);
            setIsTranslateModalOpen(false);
            alert('Đã thay thế đoạn chọn bằng bản dịch thành công! Hệ thống sẽ tự động lưu.');
        } else {
            if (confirm('Bạn có chắc muốn thay thế toàn bộ nội dung chương hiện tại bằng bản dịch?')) {
                setContent(translateResultText);
                setIsTranslateModalOpen(false);
                alert('Đã thay thế toàn bộ chương bằng bản dịch thành công! Hệ thống sẽ tự động lưu.');
            }
        }
    };
    const load = async ()=>{
        const res = await fetch(`/api/series/${id}`);
        const data = await res.json();
        setS(data);
        if (data.books?.[0]?.chapters?.[0] && !activeCh) {
            setActiveCh(data.books[0].chapters[0]);
            setTitle(data.books[0].chapters[0].title);
            setContent(data.books[0].chapters[0].content || '');
            setChapterSummary(data.books[0].chapters[0].summary || '');
        }
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (id) load();
        const savedKey = localStorage.getItem('vietruyenam_gemini_key');
        if (savedKey) {
            setApiKey(savedKey);
        }
    }, [
        id
    ]);
    const handleSaveApiKey = (newKey)=>{
        setApiKey(newKey);
        localStorage.setItem('vietruyenam_gemini_key', newKey.trim());
        setIsAiModalOpen(false);
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!activeCh) return;
        setSaveStatus('Đang lưu...');
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(async ()=>{
            await fetch('/api/chapters', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: activeCh.id,
                    title,
                    content
                })
            });
            setSaveStatus('Đã lưu');
        }, 1500);
        return ()=>{
            if (timer.current) clearTimeout(timer.current);
        };
    }, [
        title,
        content
    ]);
    const selectCh = (ch)=>{
        setActiveCh(ch);
        setTitle(ch.title);
        setContent(ch.content || '');
        setChapterSummary(ch.summary || '');
    };
    const saveSum = async ()=>{
        if (!activeCh) return;
        await fetch('/api/chapters', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: activeCh.id,
                summary: chapterSummary
            })
        });
        alert('Đã lưu tóm tắt chương!');
        load();
    };
    const handleAiSummarizeChapter = async ()=>{
        if (!activeCh) return;
        if (!apiKey.trim()) {
            alert('Vui lòng cài đặt Gemini API Key trước khi sử dụng AI.');
            setIsAiModalOpen(true);
            return;
        }
        if (!content.trim() || content.trim().length < 10) {
            alert('Nội dung chương quá ngắn để tóm tắt.');
            return;
        }
        setIsAiLoading(true);
        try {
            const codexNames = s?.codexEntries ? s.codexEntries.map((c)=>c.name) : [];
            const res = await fetch('/api/ai/summarize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    mode: 'chapter',
                    text: content,
                    codexNames,
                    apiKey: apiKey.trim()
                })
            });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || 'Lỗi khi gọi AI tóm tắt chương.');
                return;
            }
            setChapterSummary(data.summary);
            await fetch('/api/chapters', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: activeCh.id,
                    summary: data.summary
                })
            });
            load();
            alert('AI đã tóm tắt và tự động lưu chương thành công!');
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối khi gọi AI tóm tắt.');
        } finally{
            setIsAiLoading(false);
        }
    };
    const handleAiSummarizeBook = async (book)=>{
        if (!apiKey.trim()) {
            alert('Vui lòng cài đặt Gemini API Key trước khi sử dụng AI.');
            setIsAiModalOpen(true);
            return;
        }
        const chaptersWithSummary = book.chapters?.filter((ch)=>ch.summary && ch.summary.trim().length > 0) || [];
        if (chaptersWithSummary.length === 0) {
            alert('Chưa có tóm tắt chương nào trong tập này. Vui lòng tóm tắt các chương trước.');
            return;
        }
        const combinedSummaries = book.chapters.map((ch, idx)=>`Chương ${idx + 1} (${ch.title}):\n${ch.summary || '(Chưa có tóm tắt)'}`).join('\n\n');
        setAiBookLoadingId(book.id);
        try {
            const res = await fetch('/api/ai/summarize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    mode: 'book',
                    text: combinedSummaries,
                    codexNames: [],
                    apiKey: apiKey.trim()
                })
            });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || 'Lỗi khi gọi AI gộp tóm tắt tập.');
                return;
            }
            await fetch('/api/books', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: book.id,
                    summary: data.summary
                })
            });
            load();
            alert('AI đã gộp và cập nhật tóm tắt tập thành công!');
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối khi gọi AI gộp tóm tắt tập.');
        } finally{
            setAiBookLoadingId(null);
        }
    };
    const addB = async (e)=>{
        e.preventDefault();
        if (!bTitle.trim()) return;
        await fetch('/api/books', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                seriesId: id,
                title: bTitle
            })
        });
        setBTitle('');
        load();
    };
    const addC = async (bookId, e)=>{
        e.preventDefault();
        if (!cTitle.trim()) return;
        const res = await fetch('/api/chapters', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                bookId,
                title: cTitle
            })
        });
        if (res.ok) {
            const x = await res.json();
            setCTitle('');
            setTargetB('');
            await load();
            selectCh(x);
        }
    };
    const saveCodex = async (e)=>{
        e.preventDefault();
        if (!cName.trim()) return;
        const payload = {
            category: cCat,
            name: cName,
            aliases: cAliases,
            description: cDesc,
            pronounsRule: cPronouns,
            statusNote: cStatus,
            avatarUrl: cAvatarUrl
        };
        if (editingCodexId) {
            await fetch('/api/codex', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: editingCodexId,
                    ...payload
                })
            });
            setEditingCodexId(null);
        } else {
            await fetch('/api/codex', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    seriesId: id,
                    ...payload
                })
            });
        }
        setCName('');
        setCAliases('');
        setCDesc('');
        setCPronouns('');
        setCStatus('');
        setCAvatarUrl('');
        load();
    };
    const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
    const handleAiContinue = async ()=>{
        if (!activeCh) return;
        if (!apiKey.trim()) {
            alert('Vui lòng cài đặt Gemini API Key trước khi sử dụng AI.');
            setIsAiModalOpen(true);
            return;
        }
        if (!content.trim()) {
            alert('Nội dung chương hiện tại đang trống. Vui lòng viết ít nhất một vài dòng để AI có cơ sở viết tiếp.');
            return;
        }
        // 1. recentText: tối đa 800 chữ cuối cùng của chương đang mở
        const words = content.trim().split(/\s+/);
        const recentText = words.slice(-800).join(' ');
        // 2. instruction: ô nhập ngắn cho tác giả gợi ý diễn biến tiếp theo
        const instruction = aiInstruction.trim();
        // 3. previousBookSummaries: tóm tắt (Book.summary) của các Tập đứng trước Tập hiện tại theo orderIndex
        let previousBookSummaries = [];
        let recentChapterSummaries = [];
        if (s?.books) {
            // Find current book containing activeCh
            let currentBookIdx = -1;
            let currentChIdx = -1;
            for(let bi = 0; bi < s.books.length; bi++){
                const b = s.books[bi];
                const chi = b.chapters?.findIndex((c)=>c.id === activeCh.id);
                if (chi !== -1 && chi !== undefined) {
                    currentBookIdx = bi;
                    currentChIdx = chi;
                    break;
                }
            }
            if (currentBookIdx !== -1) {
                // Books before current book
                previousBookSummaries = s.books.slice(0, currentBookIdx).map((b)=>({
                        title: b.title,
                        summary: b.summary || ''
                    }));
                // Recent chapter summaries (max 3 chapters immediately preceding current chapter)
                // If current chapter is the first chapter of a new book, take from the final chapters of the preceding book
                const allChaptersFlattened = [];
                for(let bi = 0; bi <= currentBookIdx; bi++){
                    const b = s.books[bi];
                    if (b.chapters) {
                        for(let chi = 0; chi < b.chapters.length; chi++){
                            if (bi === currentBookIdx && chi === currentChIdx) {
                                break;
                            }
                            allChaptersFlattened.push({
                                title: b.chapters[chi].title,
                                summary: b.chapters[chi].summary
                            });
                        }
                    }
                }
                // Take up to 3 most recent chapters
                recentChapterSummaries = allChaptersFlattened.slice(-3);
            }
        }
        // 4. relevantCodex: lọc từ danh sách CodexEntry của Series
        // gồm: toàn bộ mục có category === 'RULE', cộng với các mục có name hoặc bất kỳ từ nào trong aliases (tách bởi dấu phẩy, không phân biệt hoa thường) xuất hiện trong recentText hoặc instruction.
        // Chỉ gửi name, category, description, pronounsRule, statusNote.
        const lowerTextAndInstruction = `${recentText} ${instruction}`.toLowerCase();
        const relevantCodex = (s?.codexEntries || []).filter((c)=>{
            if (c.category === 'RULE') return true;
            const nameMatch = c.name && lowerTextAndInstruction.includes(c.name.toLowerCase());
            let aliasMatch = false;
            if (c.aliases) {
                const aliasList = c.aliases.split(',').map((a)=>a.trim().toLowerCase()).filter(Boolean);
                aliasMatch = aliasList.some((alias)=>lowerTextAndInstruction.includes(alias));
            }
            return nameMatch || aliasMatch;
        }).map((c)=>({
                name: c.name,
                category: c.category,
                description: c.description,
                pronounsRule: c.pronounsRule,
                statusNote: c.statusNote
            }));
        setIsAiContinueLoading(true);
        setAiContinueResult('');
        try {
            const res = await fetch('/api/ai/continue', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    recentText,
                    instruction,
                    previousBookSummaries,
                    recentChapterSummaries,
                    relevantCodex,
                    apiKey: apiKey.trim()
                })
            });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || 'Lỗi khi gọi AI viết tiếp.');
                return;
            }
            setAiContinueResult(data.text);
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối khi gọi AI viết tiếp.');
        } finally{
            setIsAiContinueLoading(false);
        }
    };
    const handleGenerateComicScript = async ()=>{
        if (!activeCh) return;
        if (!apiKey.trim()) {
            alert('Vui lòng cài đặt Gemini API Key trước khi sử dụng AI.');
            setIsAiModalOpen(true);
            return;
        }
        let sceneText = '';
        const textarea = editorTextAreaRef.current;
        if (textarea && textarea.selectionStart !== textarea.selectionEnd) {
            sceneText = textarea.value.substring(textarea.selectionStart, textarea.selectionEnd).trim();
        }
        if (!sceneText) {
            if (content && content.trim()) {
                const trimmed = content.trim();
                const paragraphs = trimmed.split(/\n\n+/);
                sceneText = paragraphs[paragraphs.length - 1] || trimmed;
            } else {
                alert('Chương hiện tại chưa có nội dung để tạo phân cảnh truyện tranh.');
                return;
            }
        }
        const codexSummary = (s?.codexEntries || []).map((c)=>`- [${c.category}] ${c.name}: ${c.description || ''} | Xưng hô: ${c.pronounsRule || 'N/A'} | Trạng thái: ${c.statusNote || 'N/A'}`).join('\n');
        setIsComicLoading(true);
        setComicScriptResult('');
        try {
            const res = await fetch('/api/ai/comic-script', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sceneText,
                    codexSummary,
                    apiKey: apiKey.trim()
                })
            });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || 'Lỗi khi gọi AI tạo phân cảnh truyện tranh.');
                return;
            }
            setComicScriptResult(data.comicScript);
        } catch (err) {
            console.error(err);
            alert('Lỗi kết nối khi gọi AI tạo phân cảnh truyện tranh.');
        } finally{
            setIsComicLoading(false);
        }
    };
    const handleInsertAiContent = ()=>{
        if (!aiContinueResult.trim()) return;
        // Nối đoạn AI viết vào cuối nội dung chương đang mở và kích hoạt auto-save (qua state content)
        const separator = content.endsWith('\n') ? '\n' : '\n\n';
        setContent((prev)=>prev + separator + aiContinueResult);
        setAiContinueResult('');
        alert('Đã chèn đoạn viết vào bản thảo! Hệ thống sẽ tự động lưu.');
    };
    if (!s) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "text-center py-20 text-slate-500",
        children: "Đang tải..."
    }, void 0, false, {
        fileName: "[project]/src/app/series/[id]/page.tsx",
        lineNumber: 907,
        columnNumber: 18
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "h-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center shrink-0 shadow-xs",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                href: "/",
                                className: "text-slate-600 hover:text-slate-900 text-sm font-medium",
                                children: "← Trang chủ"
                            }, void 0, false, {
                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                lineNumber: 914,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                className: "text-lg font-bold text-slate-900",
                                children: [
                                    "📖 ",
                                    s.title
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                lineNumber: 915,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/series/[id]/page.tsx",
                        lineNumber: 913,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: `inline-block w-2.5 h-2.5 rounded-full ${apiKey.trim() ? 'bg-emerald-500' : 'bg-rose-500'}`
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 919,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs text-slate-700 font-medium",
                                        children: apiKey.trim() ? 'Đã lưu AI Key' : 'Chưa có AI Key'
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 920,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                lineNumber: 918,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>setIsAiModalOpen(true),
                                className: "bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs",
                                children: "⚙️ Cài đặt AI"
                            }, void 0, false, {
                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                lineNumber: 924,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "text-xs text-slate-500 font-medium",
                                children: "Vietruyenam Workspace"
                            }, void 0, false, {
                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                lineNumber: 930,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/series/[id]/page.tsx",
                        lineNumber: 917,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/series/[id]/page.tsx",
                lineNumber: 912,
                columnNumber: 7
            }, this),
            isAiModalOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex justify-between items-center",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-base font-bold text-slate-900 flex items-center gap-2",
                                    children: "⚙️ Cài đặt Gemini API Key (BYOK)"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 939,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>setIsAiModalOpen(false),
                                    className: "text-slate-500 hover:text-slate-900 text-sm",
                                    children: "✕"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 940,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/series/[id]/page.tsx",
                            lineNumber: 938,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-xs text-slate-600 leading-relaxed",
                            children: [
                                "Nhập khóa Gemini API Key của bạn để sử dụng tính năng AI Tóm tắt chương và Gộp tóm tắt tập. Key được lưu trực tiếp trên trình duyệt của bạn (",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                    className: "text-amber-600",
                                    children: "localStorage"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 943,
                                    columnNumber: 156
                                }, this),
                                ")."
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/series/[id]/page.tsx",
                            lineNumber: 942,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "text-xs font-semibold text-slate-700",
                                    children: "Gemini API Key"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 946,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "password",
                                    placeholder: "Dán AI Key vào đây (ví dụ: AIzaSy...)",
                                    defaultValue: apiKey,
                                    id: "modalApiKeyInput",
                                    className: "w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 947,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/series/[id]/page.tsx",
                            lineNumber: 945,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex justify-end gap-2 pt-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>setIsAiModalOpen(false),
                                    className: "px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200",
                                    children: "Hủy"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 956,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>{
                                        const val = document.getElementById('modalApiKeyInput')?.value || '';
                                        handleSaveApiKey(val);
                                    },
                                    className: "px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-500 shadow-xs",
                                    children: "Lưu Key"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 962,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/series/[id]/page.tsx",
                            lineNumber: 955,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/series/[id]/page.tsx",
                    lineNumber: 937,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/series/[id]/page.tsx",
                lineNumber: 936,
                columnNumber: 9
            }, this),
            isTranslateModalOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white border border-slate-200 rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-2xl",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex justify-between items-center",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-base font-bold text-slate-900 flex items-center gap-2",
                                    children: "🌐 Dịch nhanh AI (Việt ↔ Anh)"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 980,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>setIsTranslateModalOpen(false),
                                    className: "text-slate-500 hover:text-slate-900 text-sm",
                                    children: "✕"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 981,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/series/[id]/page.tsx",
                            lineNumber: 979,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center gap-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "text-xs font-semibold text-slate-700",
                                    children: "Chiều dịch:"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 985,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    value: translateDirection,
                                    onChange: (e)=>setTranslateDirection(e.target.value),
                                    className: "bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-amber-600",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "vi-to-en",
                                            children: "Việt → Anh (Vietnamese to English)"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 991,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                            value: "en-to-vi",
                                            children: "Anh → Việt (English to Vietnamese)"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 992,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 986,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-[11px] text-amber-600 italic font-medium",
                                    children: translateSelRange ? 'Đang dịch đoạn bôi đen' : 'Đang dịch toàn bộ chương'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 994,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/series/[id]/page.tsx",
                            lineNumber: 984,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "grid grid-cols-2 gap-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "text-xs font-semibold text-slate-700",
                                            children: "Văn bản gốc:"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1001,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                            value: translateSourceText,
                                            onChange: (e)=>setTranslateSourceText(e.target.value),
                                            rows: 8,
                                            className: "w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-amber-600 resize-none font-serif leading-relaxed"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1002,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1000,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex justify-between items-center",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "text-xs font-semibold text-amber-600",
                                                    children: "Kết quả dịch:"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1011,
                                                    columnNumber: 19
                                                }, this),
                                                translateResultText && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>{
                                                        navigator.clipboard.writeText(translateResultText);
                                                        alert('Đã sao chép bản dịch vào clipboard!');
                                                    },
                                                    className: "text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 px-2 py-0.5 rounded font-medium",
                                                    children: "📋 Sao chép"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1013,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1010,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                            value: translateResultText,
                                            readOnly: true,
                                            placeholder: "Bản dịch sẽ hiển thị ở đây...",
                                            rows: 8,
                                            className: "w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-amber-600 resize-none font-serif leading-relaxed"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1024,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1009,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/series/[id]/page.tsx",
                            lineNumber: 999,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex justify-between items-center pt-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: handleRunTranslate,
                                    disabled: isTranslateLoading,
                                    className: "px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-2 disabled:opacity-50",
                                    children: isTranslateLoading ? '🤖 Đang dịch...' : '✨ Dịch ngay'
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1035,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: ()=>setIsTranslateModalOpen(false),
                                            className: "px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200",
                                            children: "Đóng"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1043,
                                            columnNumber: 17
                                        }, this),
                                        translateResultText && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: handleReplaceWithTranslation,
                                            className: "px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-xs",
                                            children: translateSelRange ? '📥 Thay thế đoạn chọn' : '📥 Thay thế toàn bộ chương'
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1050,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1042,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/series/[id]/page.tsx",
                            lineNumber: 1034,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/app/series/[id]/page.tsx",
                    lineNumber: 978,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/app/series/[id]/page.tsx",
                lineNumber: 977,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex-1 min-h-0 flex overflow-hidden",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "w-56 lg:w-1/5 shrink-0 bg-slate-900/60 border-r border-slate-800 p-4 overflow-y-auto space-y-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-xs font-bold uppercase tracking-wider text-slate-400",
                                    children: "Tập & Chương"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1067,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                lineNumber: 1066,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "relative",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        placeholder: "🔍 Tìm nhanh (chương, nhân vật...)",
                                        value: quickQuery,
                                        onChange: (e)=>setQuickQuery(e.target.value),
                                        className: "w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 1071,
                                        columnNumber: 13
                                    }, this),
                                    quickQuery && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>setQuickQuery(''),
                                        className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold",
                                        title: "Xóa nhanh",
                                        children: "×"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 1079,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                lineNumber: 1070,
                                columnNumber: 11
                            }, this),
                            quickQuery.trim() ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-4 pt-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-1.5",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-[11px] font-bold text-amber-400 uppercase",
                                                children: [
                                                    "📜 Codex (",
                                                    searchResults.codexResults.length,
                                                    ")"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                lineNumber: 1092,
                                                columnNumber: 17
                                            }, this),
                                            searchResults.codexResults.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "text-[11px] text-slate-500 italic py-1",
                                                children: "Không tìm thấy mục Codex phù hợp."
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                lineNumber: 1094,
                                                columnNumber: 19
                                            }, this) : searchResults.codexResults.map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    onClick: ()=>{
                                                        setRightTab('codex');
                                                        setHighlightCodexId(c.id);
                                                    },
                                                    className: "bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl p-2 cursor-pointer transition space-y-1",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex justify-between items-center",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-[9px] uppercase font-bold bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded",
                                                                    children: c.category
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1106,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-[10px] text-slate-400 font-bold truncate max-w-[100px]",
                                                                    children: c.name
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1107,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1105,
                                                            columnNumber: 23
                                                        }, this),
                                                        c.description && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "text-[11px] text-slate-300 line-clamp-2 leading-relaxed",
                                                            children: c.description
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1109,
                                                            columnNumber: 41
                                                        }, this)
                                                    ]
                                                }, c.id, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1097,
                                                    columnNumber: 21
                                                }, this))
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 1091,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-1.5 pt-2 border-t border-slate-800",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-[11px] font-bold text-amber-400 uppercase",
                                                children: [
                                                    "📖 Chương (",
                                                    searchResults.chapterResults.length,
                                                    ")"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                lineNumber: 1116,
                                                columnNumber: 17
                                            }, this),
                                            searchResults.chapterResults.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "text-[11px] text-slate-500 italic py-1",
                                                children: "Không tìm thấy chương phù hợp."
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                lineNumber: 1118,
                                                columnNumber: 19
                                            }, this) : searchResults.chapterResults.map((res)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    onClick: ()=>selectCh(res.chapter),
                                                    className: `bg-slate-950 hover:bg-slate-800 border rounded-xl p-2.5 cursor-pointer transition space-y-1 ${activeCh?.id === res.chapter.id ? 'border-amber-500 bg-amber-500/10' : 'border-slate-800'}`,
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "text-[10px] font-bold text-amber-400 truncate",
                                                            children: [
                                                                res.bookTitle,
                                                                " › ",
                                                                res.chapter.title
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1126,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "text-[11px] text-slate-300 font-serif italic line-clamp-2 leading-relaxed",
                                                            children: [
                                                                "“",
                                                                res.snippet,
                                                                "”"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1127,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, res.chapter.id, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1121,
                                                    columnNumber: 21
                                                }, this))
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 1115,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                lineNumber: 1090,
                                columnNumber: 13
                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-4",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                        onSubmit: addB,
                                        className: "flex gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "text",
                                                placeholder: "Thêm tập...",
                                                value: bTitle,
                                                onChange: (e)=>setBTitle(e.target.value),
                                                className: "flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                lineNumber: 1136,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "submit",
                                                className: "bg-amber-500 text-slate-950 px-3 py-1.5 rounded-xl text-xs font-semibold",
                                                children: "+"
                                            }, void 0, false, {
                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                lineNumber: 1137,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 1135,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "space-y-4",
                                        children: s.books.map((b)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "space-y-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex justify-between items-center",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "text-xs font-bold text-amber-400 truncate",
                                                                children: [
                                                                    "📖 ",
                                                                    b.title
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                lineNumber: 1144,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "flex items-center gap-1",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        onClick: ()=>handleAiSummarizeBook(b),
                                                                        disabled: aiBookLoadingId === b.id,
                                                                        title: "AI Gộp tóm tắt tập",
                                                                        className: "text-[10px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded font-medium disabled:opacity-50",
                                                                        children: aiBookLoadingId === b.id ? '🤖 Đang gộp...' : '✨ AI Gộp tập'
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                        lineNumber: 1146,
                                                                        columnNumber: 25
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        onClick: ()=>{
                                                                            setEditingBookId(b.id);
                                                                            setBookSummaryText(b.summary || '');
                                                                        },
                                                                        className: "text-[10px] text-slate-400",
                                                                        title: "Sửa tóm tắt tập",
                                                                        children: "📝"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                        lineNumber: 1154,
                                                                        columnNumber: 25
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        onClick: ()=>setTargetB(targetB === b.id ? '' : b.id),
                                                                        className: "text-[10px] bg-slate-800 text-slate-300 px-1.5 rounded",
                                                                        title: "Thêm chương",
                                                                        children: "+ Chương"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                        lineNumber: 1155,
                                                                        columnNumber: 25
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        onClick: async ()=>{
                                                                            if (confirm('Xóa tập?')) {
                                                                                await fetch(`/api/books?id=${b.id}`, {
                                                                                    method: 'DELETE'
                                                                                });
                                                                                load();
                                                                            }
                                                                        },
                                                                        className: "text-[10px] text-red-400",
                                                                        title: "Xóa tập",
                                                                        children: "✕"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                        lineNumber: 1156,
                                                                        columnNumber: 25
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                lineNumber: 1145,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                        lineNumber: 1143,
                                                        columnNumber: 21
                                                    }, this),
                                                    editingBookId === b.id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "space-y-2 pt-1",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                                                value: bookSummaryText,
                                                                onChange: (e)=>setBookSummaryText(e.target.value),
                                                                placeholder: "Tóm tắt tập...",
                                                                rows: 2,
                                                                className: "w-full bg-slate-900 border border-slate-800 rounded p-1 text-xs text-white resize-none"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                lineNumber: 1162,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "flex justify-end gap-2",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        onClick: ()=>setEditingBookId(null),
                                                                        className: "text-[10px] text-slate-400",
                                                                        children: "Hủy"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                        lineNumber: 1164,
                                                                        columnNumber: 27
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        onClick: async ()=>{
                                                                            await fetch('/api/books', {
                                                                                method: 'PUT',
                                                                                headers: {
                                                                                    'Content-Type': 'application/json'
                                                                                },
                                                                                body: JSON.stringify({
                                                                                    id: b.id,
                                                                                    summary: bookSummaryText
                                                                                })
                                                                            });
                                                                            setEditingBookId(null);
                                                                            load();
                                                                        },
                                                                        className: "bg-amber-500 text-slate-950 text-[10px] px-2 py-0.5 rounded font-semibold",
                                                                        children: "Lưu"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                        lineNumber: 1165,
                                                                        columnNumber: 27
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                lineNumber: 1163,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                        lineNumber: 1161,
                                                        columnNumber: 23
                                                    }, this),
                                                    b.summary && editingBookId !== b.id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-[11px] text-slate-400 italic line-clamp-2",
                                                        children: [
                                                            "Tóm tắt: ",
                                                            b.summary
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                        lineNumber: 1169,
                                                        columnNumber: 61
                                                    }, this),
                                                    targetB === b.id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                                        onSubmit: (e)=>addC(b.id, e),
                                                        className: "flex gap-1 pt-1",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                type: "text",
                                                                placeholder: "Tên chương...",
                                                                value: cTitle,
                                                                onChange: (e)=>setCTitle(e.target.value),
                                                                className: "flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                lineNumber: 1173,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "submit",
                                                                className: "bg-amber-500 text-slate-950 px-2 rounded text-xs font-semibold",
                                                                children: "Thêm"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                lineNumber: 1174,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                        lineNumber: 1172,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "pl-2 space-y-1 border-l border-slate-800 mt-2",
                                                        children: b.chapters.map((x)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                onClick: ()=>selectCh(x),
                                                                className: `group flex justify-between text-xs px-2.5 py-1.5 rounded-lg cursor-pointer ${activeCh?.id === x.id ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'text-slate-300 hover:bg-slate-800'}`,
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "truncate flex-1",
                                                                        children: x.title
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                        lineNumber: 1181,
                                                                        columnNumber: 27
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        onClick: async (e)=>{
                                                                            e.stopPropagation();
                                                                            if (confirm('Xóa chương?')) {
                                                                                await fetch(`/api/chapters?id=${x.id}`, {
                                                                                    method: 'DELETE'
                                                                                });
                                                                                load();
                                                                            }
                                                                        },
                                                                        className: "text-red-400 opacity-0 group-hover:opacity-100 px-1",
                                                                        children: "✕"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                        lineNumber: 1182,
                                                                        columnNumber: 27
                                                                    }, this)
                                                                ]
                                                            }, x.id, true, {
                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                lineNumber: 1180,
                                                                columnNumber: 25
                                                            }, this))
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                        lineNumber: 1178,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, b.id, true, {
                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                lineNumber: 1142,
                                                columnNumber: 19
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 1140,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                lineNumber: 1134,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/series/[id]/page.tsx",
                        lineNumber: 1065,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex-1 min-w-0 flex flex-col bg-slate-950 overflow-hidden",
                        children: activeCh ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex-1 flex flex-col h-full",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "border-b border-slate-800 px-4 lg:px-6 py-3 flex flex-wrap justify-between items-center gap-3 bg-slate-900/40 shrink-0",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "text",
                                            value: title,
                                            onChange: (e)=>setTitle(e.target.value),
                                            className: "bg-transparent text-lg font-bold text-white focus:outline-none flex-1 min-w-[180px] mr-2"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1198,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-wrap items-center gap-2 text-xs",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    ref: fileInputRef,
                                                    type: "file",
                                                    accept: ".txt,.docx",
                                                    className: "hidden",
                                                    onChange: handleFileChange
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1200,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    ref: multiFileInputRef,
                                                    type: "file",
                                                    accept: ".txt,.docx",
                                                    multiple: true,
                                                    className: "hidden",
                                                    onChange: handleMultiFilesChange
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1207,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>fileInputRef.current?.click(),
                                                    className: "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow",
                                                    title: "Nhập nội dung từ file .txt hoặc .docx vào chương hiện tại",
                                                    children: "📥 Nhập file (.txt / .docx)"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1215,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>multiFileInputRef.current?.click(),
                                                    className: "bg-amber-600 hover:bg-amber-500 text-white border border-amber-500 px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow",
                                                    title: "Nhập nhiều file .txt hoặc .docx tự tạo thành các Chương nối tiếp",
                                                    children: "📚 Nhập nhiều file → Chương"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1222,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: handleNormalizeContent,
                                                    className: "bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow",
                                                    title: "Chuẩn hóa dấu tiếng Việt, dọn khoảng trắng thừa và sửa lỗi dính chữ",
                                                    children: "🧹 Chuẩn hóa dấu"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1229,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: handleOpenTranslateModal,
                                                    className: "bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow",
                                                    title: "Dịch nhanh văn bản giữa Tiếng Việt và Tiếng Anh sử dụng AI",
                                                    children: "🌐 Việt ↔ Anh"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1236,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-slate-400",
                                                    children: [
                                                        "Số từ: ",
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                            className: "text-white",
                                                            children: wordCount
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1243,
                                                            columnNumber: 59
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1243,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "bg-emerald-950 text-emerald-400 border border-emerald-800 px-2.5 py-1 rounded-full font-medium",
                                                    children: saveStatus
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1244,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1199,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1197,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex-1 p-8 min-h-0 flex overflow-hidden",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                        ref: editorTextAreaRef,
                                        value: content,
                                        onChange: (e)=>setContent(e.target.value),
                                        placeholder: "Viết nội dung chương...",
                                        style: {
                                            fontFamily: "var(--font-lora), 'Times New Roman', serif"
                                        },
                                        className: "w-full flex-1 min-h-0 overflow-y-auto bg-transparent text-slate-100 text-lg leading-loose focus:outline-none resize-none tracking-wide"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 1248,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1247,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/app/series/[id]/page.tsx",
                            lineNumber: 1196,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex-1 flex items-center justify-center text-slate-500 text-sm",
                            children: "Chọn chương để viết"
                        }, void 0, false, {
                            fileName: "[project]/src/app/series/[id]/page.tsx",
                            lineNumber: 1252,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/app/series/[id]/page.tsx",
                        lineNumber: 1194,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "w-72 xl:w-[30%] shrink-0 bg-slate-900/60 border-l border-slate-800 flex flex-col overflow-hidden",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex border-b border-slate-800 bg-slate-950 shrink-0",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>setRightTab('summary'),
                                        className: `flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${rightTab === 'summary' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900' : 'text-slate-400'}`,
                                        children: "📑 Tóm Tắt"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 1259,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>setRightTab('continue'),
                                        className: `flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${rightTab === 'continue' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900' : 'text-slate-400'}`,
                                        children: "✍️ Viết tiếp"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 1260,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>setRightTab('comic'),
                                        className: `flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${rightTab === 'comic' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900' : 'text-slate-400'}`,
                                        children: "🎨 Truyện tranh"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 1261,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>setRightTab('codex'),
                                        className: `flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${rightTab === 'codex' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900' : 'text-slate-400'}`,
                                        children: [
                                            "📜 Codex (",
                                            s.codexEntries.length,
                                            ")"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                        lineNumber: 1262,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                lineNumber: 1258,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex-1 overflow-y-auto p-4 space-y-4",
                                children: rightTab === 'summary' ? activeCh ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-3 bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex justify-between items-center",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                    className: "text-sm font-bold text-white",
                                                    children: [
                                                        "Tóm Tắt: ",
                                                        activeCh.title
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1270,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: handleAiSummarizeChapter,
                                                    disabled: isAiLoading,
                                                    className: "bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 shadow disabled:opacity-50",
                                                    children: isAiLoading ? '🤖 Đang tóm tắt...' : '✨ AI Tóm tắt chương này'
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1271,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1269,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                            value: chapterSummary,
                                            onChange: (e)=>setChapterSummary(e.target.value),
                                            rows: 6,
                                            className: "w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1279,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: saveSum,
                                            className: "w-full bg-amber-500 text-slate-950 font-semibold py-2 rounded-xl text-xs",
                                            children: "💾 Lưu Tóm Tắt"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1280,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1268,
                                    columnNumber: 17
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-center py-10 text-slate-500 text-xs",
                                    children: "Chưa chọn chương"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1282,
                                    columnNumber: 19
                                }, this) : rightTab === 'continue' ? activeCh ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-4 bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            className: "text-sm font-bold text-white flex items-center gap-2",
                                            children: "✍️ AI Viết tiếp mạch truyện"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1286,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-slate-400 leading-relaxed",
                                            children: "AI sẽ tự động đọc 800 chữ cuối chương, tóm tắt các tập trước, các chương trước và lọc thông tin Codex để viết tiếp mạch văn liền mạch."
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1287,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1.5",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "text-xs font-semibold text-slate-300",
                                                    children: "Gợi ý cảnh tiếp theo (tùy chọn)"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1291,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "text",
                                                    placeholder: "Ví dụ: Nhân vật A rút kiếm đối đầu với kẻ thù...",
                                                    value: aiInstruction,
                                                    onChange: (e)=>setAiInstruction(e.target.value),
                                                    className: "w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1292,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1290,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: handleAiContinue,
                                            disabled: isAiContinueLoading,
                                            className: "w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-xs transition shadow flex items-center justify-center gap-2 disabled:opacity-50",
                                            children: isAiContinueLoading ? '🤖 AI đang viết tiếp...' : '✨ Viết tiếp mạch truyện'
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1300,
                                            columnNumber: 19
                                        }, this),
                                        aiContinueResult && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-3 pt-3 border-t border-slate-800",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex justify-between items-center",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-xs font-bold text-amber-400",
                                                            children: "📖 Đoạn AI vừa viết:"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1311,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-[10px] text-slate-400",
                                                            children: [
                                                                aiContinueResult.split(/\s+/).length,
                                                                " từ"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1312,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1310,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-serif leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap",
                                                    children: aiContinueResult
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1314,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex gap-2",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            onClick: handleInsertAiContent,
                                                            className: "flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-xl text-xs transition shadow",
                                                            children: "📥 Chèn vào bản thảo"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1318,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            onClick: handleAiContinue,
                                                            disabled: isAiContinueLoading,
                                                            className: "flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2 rounded-xl text-xs transition border border-slate-700",
                                                            children: "🔄 Viết lại"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1324,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1317,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1309,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1285,
                                    columnNumber: 17
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-center py-10 text-slate-500 text-xs",
                                    children: "Chưa chọn chương"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1335,
                                    columnNumber: 19
                                }, this) : rightTab === 'comic' ? activeCh ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-4 bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            className: "text-sm font-bold text-white flex items-center gap-2",
                                            children: "🎨 Chuyển cảnh sang Truyện tranh"
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1339,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-slate-400 leading-relaxed",
                                            children: "AI sẽ chuyển đoạn văn đang bôi đen trong khung soạn thảo (hoặc đoạn cuối/toàn bộ chương nếu không bôi đen) thành danh sách phân cảnh truyện tranh chi tiết."
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1340,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: handleGenerateComicScript,
                                            disabled: isComicLoading,
                                            className: "w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-xs transition shadow flex items-center justify-center gap-2 disabled:opacity-50",
                                            children: isComicLoading ? '🤖 AI đang tạo phân cảnh...' : '✨ Tạo phân cảnh truyện tranh'
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1343,
                                            columnNumber: 19
                                        }, this),
                                        comicScriptResult && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-3 pt-3 border-t border-slate-800",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex justify-between items-center",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-xs font-bold text-amber-400",
                                                            children: "📖 Phân cảnh truyện tranh:"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1354,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            onClick: ()=>{
                                                                navigator.clipboard.writeText(comicScriptResult);
                                                                alert('Đã sao chép kịch bản truyện tranh vào clipboard!');
                                                            },
                                                            className: "text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2 py-1 rounded font-medium",
                                                            children: "📋 Sao chép"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1355,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1353,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-serif leading-relaxed max-h-80 overflow-y-auto whitespace-pre-wrap",
                                                    children: comicScriptResult
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1365,
                                                    columnNumber: 23
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1352,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1338,
                                    columnNumber: 17
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "text-center py-10 text-slate-500 text-xs",
                                    children: "Chưa chọn chương"
                                }, void 0, false, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1371,
                                    columnNumber: 19
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "space-y-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex justify-between items-center",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                            className: "text-xs font-bold text-white uppercase",
                                                            children: "✨ Gợi ý từ chương hiện tại"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1378,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            onClick: handleExtractCodexSuggestions,
                                                            disabled: isExtractingCodex,
                                                            className: "bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl transition shadow disabled:opacity-50 flex items-center gap-1.5",
                                                            children: isExtractingCodex ? '🤖 Đang quét...' : '✨ Gợi ý từ chương'
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1379,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1377,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-xs text-slate-400 leading-relaxed",
                                                    children: "AI sẽ đọc chương hiện tại và đề xuất các mục nổi bật (nhân vật, sự kiện, địa danh, quy tắc) chưa có trong Codex để bạn duyệt nhanh."
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1387,
                                                    columnNumber: 19
                                                }, this),
                                                extractedCodexSuggestions.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "space-y-2.5 pt-2 border-t border-slate-800",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-[11px] font-bold text-amber-400",
                                                            children: [
                                                                "Danh sách gợi ý (",
                                                                extractedCodexSuggestions.length,
                                                                "):"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1393,
                                                            columnNumber: 23
                                                        }, this),
                                                        extractedCodexSuggestions.map((item, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "flex justify-between items-center gap-2",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "text-[10px] uppercase font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full",
                                                                                children: item.category
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                                lineNumber: 1397,
                                                                                columnNumber: 29
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                                onClick: ()=>handleAddExtractedCodexEntry(item, idx),
                                                                                className: "bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-lg text-xs transition shadow",
                                                                                children: "+ Thêm vào Codex"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                                lineNumber: 1398,
                                                                                columnNumber: 29
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                        lineNumber: 1396,
                                                                        columnNumber: 27
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                                type: "text",
                                                                                value: item.name,
                                                                                onChange: (e)=>{
                                                                                    const val = e.target.value;
                                                                                    setExtractedCodexSuggestions((prev)=>prev.map((el, i)=>i === idx ? {
                                                                                                ...el,
                                                                                                name: val
                                                                                            } : el));
                                                                                },
                                                                                className: "w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white font-bold mb-1"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                                lineNumber: 1406,
                                                                                columnNumber: 29
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                                                                value: item.description || '',
                                                                                onChange: (e)=>{
                                                                                    const val = e.target.value;
                                                                                    setExtractedCodexSuggestions((prev)=>prev.map((el, i)=>i === idx ? {
                                                                                                ...el,
                                                                                                description: val
                                                                                            } : el));
                                                                                },
                                                                                rows: 2,
                                                                                placeholder: "Mô tả...",
                                                                                className: "w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-300 resize-none mb-1"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                                lineNumber: 1417,
                                                                                columnNumber: 29
                                                                            }, this),
                                                                            item.pronounsRule && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                                type: "text",
                                                                                value: item.pronounsRule,
                                                                                onChange: (e)=>{
                                                                                    const val = e.target.value;
                                                                                    setExtractedCodexSuggestions((prev)=>prev.map((el, i)=>i === idx ? {
                                                                                                ...el,
                                                                                                pronounsRule: val
                                                                                            } : el));
                                                                                },
                                                                                placeholder: "Quy tắc xưng hô...",
                                                                                className: "w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-300 mb-1"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                                lineNumber: 1430,
                                                                                columnNumber: 31
                                                                            }, this),
                                                                            item.statusNote && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                                type: "text",
                                                                                value: item.statusNote,
                                                                                onChange: (e)=>{
                                                                                    const val = e.target.value;
                                                                                    setExtractedCodexSuggestions((prev)=>prev.map((el, i)=>i === idx ? {
                                                                                                ...el,
                                                                                                statusNote: val
                                                                                            } : el));
                                                                                },
                                                                                placeholder: "Trạng thái...",
                                                                                className: "w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-300"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                                lineNumber: 1444,
                                                                                columnNumber: 31
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                        lineNumber: 1405,
                                                                        columnNumber: 27
                                                                    }, this)
                                                                ]
                                                            }, idx, true, {
                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                lineNumber: 1395,
                                                                columnNumber: 25
                                                            }, this))
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1392,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1376,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                            onSubmit: saveCodex,
                                            className: "bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                    className: "text-xs font-bold text-white uppercase flex justify-between",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: editingCodexId ? 'Sửa Codex' : 'Thêm Codex'
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1466,
                                                            columnNumber: 21
                                                        }, this),
                                                        editingCodexId && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            onClick: ()=>{
                                                                setEditingCodexId(null);
                                                                setCName('');
                                                                setCAliases('');
                                                                setCDesc('');
                                                                setCPronouns('');
                                                                setCStatus('');
                                                            },
                                                            className: "text-[10px] text-slate-400 underline",
                                                            children: "Hủy"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1467,
                                                            columnNumber: 40
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1465,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "grid grid-cols-2 gap-2",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                            value: cCat,
                                                            onChange: (e)=>setCCat(e.target.value),
                                                            className: "bg-slate-900 border border-slate-800 rounded-xl px-2 py-1.5 text-xs text-white",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "CHARACTER",
                                                                    children: "Nhân vật"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1471,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "LOCATION",
                                                                    children: "Địa điểm"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1472,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "ITEM",
                                                                    children: "Vật phẩm"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1473,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: "RULE",
                                                                    children: "Quy tắc"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1474,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1470,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                            type: "text",
                                                            placeholder: "Tên *",
                                                            value: cName,
                                                            onChange: (e)=>setCName(e.target.value),
                                                            className: "bg-slate-900 border border-slate-800 rounded-xl px-2 py-1.5 text-xs text-white"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1476,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1469,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "text",
                                                    placeholder: "Bí danh (Aliases)",
                                                    value: cAliases,
                                                    onChange: (e)=>setCAliases(e.target.value),
                                                    className: "w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1478,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                                    placeholder: "Mô tả...",
                                                    value: cDesc,
                                                    onChange: (e)=>setCDesc(e.target.value),
                                                    rows: 2,
                                                    className: "w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white resize-none"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1479,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "text",
                                                    placeholder: "Quy tắc xưng hô (Pronouns Rule)",
                                                    value: cPronouns,
                                                    onChange: (e)=>setCPronouns(e.target.value),
                                                    className: "w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1480,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "text",
                                                    placeholder: "Trạng thái hiện tại (Status Note)",
                                                    value: cStatus,
                                                    onChange: (e)=>setCStatus(e.target.value),
                                                    className: "w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1481,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "space-y-1.5 pt-1",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            className: "text-[11px] font-semibold text-slate-300",
                                                            children: "Ảnh đại diện (Avatar, <= 2MB)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1484,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center gap-2",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                    ref: codexAvatarInputRef,
                                                                    type: "file",
                                                                    accept: "image/*",
                                                                    className: "hidden",
                                                                    onChange: handleAvatarUpload
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1486,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                    type: "button",
                                                                    onClick: ()=>codexAvatarInputRef.current?.click(),
                                                                    disabled: isUploadingAvatar,
                                                                    className: "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl text-xs font-medium transition disabled:opacity-50",
                                                                    children: isUploadingAvatar ? '⏳ Đang tải ảnh...' : '📷 Chọn ảnh đại diện'
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1493,
                                                                    columnNumber: 23
                                                                }, this),
                                                                cAvatarUrl && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "flex items-center gap-2",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                                                            src: cAvatarUrl,
                                                                            alt: "Avatar preview",
                                                                            className: "w-8 h-8 rounded-full object-cover border border-slate-700"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                            lineNumber: 1503,
                                                                            columnNumber: 27
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                            type: "button",
                                                                            onClick: ()=>setCAvatarUrl(''),
                                                                            className: "text-[10px] text-red-400 hover:underline",
                                                                            children: "Xóa"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                            lineNumber: 1504,
                                                                            columnNumber: 27
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1502,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1485,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1483,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "submit",
                                                    className: "w-full bg-amber-500 text-slate-950 font-semibold py-2 rounded-xl text-xs",
                                                    children: editingCodexId ? 'Cập Nhật' : 'Thêm Vào Sổ Tay'
                                                }, void 0, false, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1510,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1464,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-3",
                                            children: s.codexEntries.map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-2",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex justify-between items-center",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-[10px] uppercase font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full",
                                                                    children: c.category
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1517,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "flex gap-2",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                            onClick: ()=>{
                                                                                setEditingCodexId(c.id);
                                                                                setCCat(c.category);
                                                                                setCName(c.name);
                                                                                setCAliases(c.aliases || '');
                                                                                setCDesc(c.description || '');
                                                                                setCPronouns(c.pronounsRule || '');
                                                                                setCStatus(c.statusNote || '');
                                                                                setCAvatarUrl(c.avatarUrl || '');
                                                                            },
                                                                            className: "text-[10px] text-slate-400",
                                                                            children: "✏️"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                            lineNumber: 1519,
                                                                            columnNumber: 27
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                            onClick: async ()=>{
                                                                                if (confirm('Xóa?')) {
                                                                                    await fetch(`/api/codex?id=${c.id}`, {
                                                                                        method: 'DELETE'
                                                                                    });
                                                                                    load();
                                                                                }
                                                                            },
                                                                            className: "text-[10px] text-red-400",
                                                                            children: "🗑️"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                            lineNumber: 1520,
                                                                            columnNumber: 27
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1518,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1516,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex items-center gap-3",
                                                            children: [
                                                                c.avatarUrl && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                                                    src: c.avatarUrl,
                                                                    alt: c.name,
                                                                    className: "w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0 shadow"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1525,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "flex-1 min-w-0",
                                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                                                        className: "text-sm font-bold text-white truncate",
                                                                        children: [
                                                                            c.name,
                                                                            " ",
                                                                            c.aliases && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "text-amber-400/80 font-normal text-xs",
                                                                                children: [
                                                                                    "(",
                                                                                    c.aliases,
                                                                                    ")"
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                                lineNumber: 1528,
                                                                                columnNumber: 104
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                        lineNumber: 1528,
                                                                        columnNumber: 27
                                                                    }, this)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1527,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1523,
                                                            columnNumber: 23
                                                        }, this),
                                                        c.description && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "text-xs text-slate-300 line-clamp-3",
                                                            children: c.description
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1531,
                                                            columnNumber: 41
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "text-[11px] text-slate-400 space-y-0.5 pt-1 border-t border-slate-800",
                                                            children: [
                                                                c.pronounsRule && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    children: [
                                                                        "💬 Xưng hô: ",
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "text-slate-300",
                                                                            children: c.pronounsRule
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                            lineNumber: 1533,
                                                                            columnNumber: 61
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1533,
                                                                    columnNumber: 44
                                                                }, this),
                                                                c.statusNote && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    children: [
                                                                        "📌 Trạng thái: ",
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "text-slate-300",
                                                                            children: c.statusNote
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                            lineNumber: 1534,
                                                                            columnNumber: 62
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                                    lineNumber: 1534,
                                                                    columnNumber: 42
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                                            lineNumber: 1532,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, c.id, true, {
                                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                                    lineNumber: 1515,
                                                    columnNumber: 21
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/src/app/series/[id]/page.tsx",
                                            lineNumber: 1513,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/app/series/[id]/page.tsx",
                                    lineNumber: 1374,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/app/series/[id]/page.tsx",
                                lineNumber: 1265,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/series/[id]/page.tsx",
                        lineNumber: 1257,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/series/[id]/page.tsx",
                lineNumber: 1063,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/series/[id]/page.tsx",
        lineNumber: 910,
        columnNumber: 5
    }, this);
}
}),"[project]/src/lib/vietnamese-clean.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "normalizeVietnameseText",
    ()=>normalizeVietnameseText
]);
function normalizeVietnameseText(raw) {
    if (!raw) return '';
    // 1. Chuyển \r\n và \r thành \n
    let text = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    // 2. Gọi .normalize('NFC') để gộp dấu tiếng Việt tách rời về dạng chuẩn
    text = text.normalize('NFC');
    // 2.1. Xử lý các dấu thanh/dấu tổ hợp tiếng Việt đứng liền ngay sau chữ cái/nguyên âm 
    // (như ă kèm dấu tách rời không có khoảng trắng ở giữa hoặc có khoảng trắng) rồi gọi .normalize('NFC').
    text = text.replace(/([A-Za-zÀ-ỹĐđÊêÔôƠơƯưÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴ])\s*([\u0300-\u036F]+)/g, '$1$2');
    // Sau đó gọi lại .normalize('NFC') để các dấu vừa được kéo sát kịp thời gộp chuẩn vào ký tự gốc.
    text = text.normalize('NFC');
    // 3. Dọn ký tự điều khiển ẩn / zero-width (\u200B-\u200D, \uFEFF)
    text = text.replace(/[\u200B-\u200D\uFEFF]/g, '');
    // 4. Xử lý từng dòng: dọn khoảng trắng thừa đầu/cuối mỗi dòng
    const lines = text.split('\n').map((line)=>line.trimEnd());
    text = lines.join('\n');
    // 5. Sửa lỗi dính chữ sau dấu câu (., ! ?) khi không có khoảng trắng và chữ tiếp theo là chữ cái
    // Ví dụ: đêm.Không -> đêm. Không; hỏi?Thế -> hỏi? Thế; đi,về -> đi, về
    // Tránh làm hỏng số thập phân (vd: 3.14) hoặc tên/mã có dấu chấm liền số hoặc viết tắt.
    // Pattern: dấu câu theo sau bởi chữ cái (bao gồm tiếng Việt) mà không có khoảng trắng, 
    // nhưng đảm bảo không nằm giữa các chữ số (để tránh 3.14).
    text = text.replace(/([.,!?])([A-Za-zÀ-ỹĐđÊêÔôƠơƯưÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰÝỲỶỸỴ])/g, '$1 $2');
    // 6. Gom >2 dòng trống liên tiếp thành \n\n
    text = text.replace(/\n{3,}/g, '\n\n');
    return text.trim();
}
}),"[externals]/buffer [external] (buffer, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("buffer", () => require("buffer"));

module.exports = mod;
}),"[externals]/events [external] (events, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),"[externals]/fs [external] (fs, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),"[externals]/os [external] (os, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),"[externals]/stream [external] (stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),"[externals]/url [external] (url, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),"[externals]/util [external] (util, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__1tcm7ku9ypa5b._.js.map