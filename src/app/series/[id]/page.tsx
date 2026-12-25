'use client';
import WorkspaceModals from "@/components/workspace/WorkspaceModals";

import { useMemo } from 'react';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import mammoth from 'mammoth';
import { normalizeVietnameseText } from '@/lib/vietnamese-clean';
import { SeriesPublicToggle, ChapterPublicToggle } from '@/components/workspace/PublicToggles';
import { removeVietnameseTonesAndLower, getSnippet, getSnippetAroundIndex, computeCodexBacklinks, filterCodexSuggestions } from '@/lib/codexHelpers';
import CodexDetailModal from '@/components/workspace/CodexDetailModal';
import CodexTimelineBox from '@/components/workspace/CodexTimelineBox';
import AnchorAuditBox from '@/components/workspace/AnchorAuditBox';
import { buildAiHeaders } from '@/lib/aiClient';

export default function Workspace() {
  const { id } = useParams();
  const [s, setS] = useState<any>(null);
  const [activeCh, setActiveCh] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [chapterSummary, setChapterSummary] = useState('');
  const [saveStatus, setSaveStatus] = useState<string>('Đã lưu');
  
  const [isLeftOpen, setIsLeftOpen] = useState(true);
  const [isRightOpen, setIsRightOpen] = useState(false);

  // 2 dropdown groups state for center toolbar & click outside handler
  const [isGroup1Open, setIsGroup1Open] = useState(false);
  const [isGroup2Open, setIsGroup2Open] = useState(false);
  const [isRightMenuOpen, setIsRightMenuOpen] = useState(false);
  const group1Ref = useRef<HTMLDivElement | null>(null);
  const group2Ref = useRef<HTMLDivElement | null>(null);
  const rightMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (group1Ref.current && !group1Ref.current.contains(event.target as Node)) {
        setIsGroup1Open(false);
      }
      if (group2Ref.current && !group2Ref.current.contains(event.target as Node)) {
        setIsGroup2Open(false);
      }
      if (rightMenuRef.current && !rightMenuRef.current.contains(event.target as Node)) {
        setIsRightMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleRightTab = (tab: 'summary' | 'continue' | 'comic' | 'codex' | 'plot-threads') => {
    if (isRightOpen && rightTab === tab) {
      setIsRightOpen(false);
    } else {
      setRightTab(tab);
      setIsRightOpen(true);
    }
  };
  
  const [rightTab, setRightTab] = useState<'codex' | 'summary' | 'continue' | 'comic' | 'plot-threads'>('summary');
  const [comicScriptResult, setComicScriptResult] = useState('');
  const [isComicLoading, setIsComicLoading] = useState(false);
  const [aiInstruction, setAiInstruction] = useState('');
  const [aiContinueResult, setAiContinueResult] = useState('');
  const [isAiContinueLoading, setIsAiContinueLoading] = useState(false);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [bookSummaryText, setBookSummaryText] = useState('');

  const [bTitle, setBTitle] = useState('');
  const [cTitle, setCTitle] = useState('');
  const [targetB, setTargetB] = useState('');

  const [cCat, setCCat] = useState('CHARACTER');
  const [cName, setCName] = useState('');
  const [cAliases, setCAliases] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cPronouns, setCPronouns] = useState('');
  const [cStatus, setCStatus] = useState('');
  const [cAvatarUrl, setCAvatarUrl] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  // Codex Extraction AI State
  // Quick Search State & Helpers
  const [quickQuery, setQuickQuery] = useState('');
  const [highlightCodexId, setHighlightCodexId] = useState<string | null>(null);

  // Editor Font Size State (with localStorage persistence)
  const [editorFontSize, setEditorFontSize] = useState<string>('18px');
  
  // Find & Replace Modal State
  const [isFindReplaceOpen, setIsFindReplaceOpen] = useState(false);
  const [dismissedImportHint, setDismissedImportHint] = useState(false);
  // Toast notification state for draft restoration & sync
  const [draftToast, setDraftToast] = useState<string | null>(null);
  const draftDebounceTimer = useRef<any>(null);

  // Helper to save draft to localStorage immediately / with debounce
  const persistDraftToLocal = (chId: string, currentTitle: string, currentContent: string, syncedState: boolean) => {
    if (!chId) return;
    try {
      const draftObj = {
        title: currentTitle,
        content: currentContent,
        updatedAt: Date.now(),
        synced: syncedState,
      };
      localStorage.setItem(`vietruyenam_draft_${chId}`, JSON.stringify(draftObj));
    } catch (e) {
      console.error('Failed to save draft to localStorage', e);
    }
  };
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [findMatchCount, setFindMatchCount] = useState<number | null>(null);

  // Helper to send stat updates safely and silently
  const trackStat = async (payload: { wordsAdded?: number; uploadCountDelta?: number; aiUsageDelta?: number }) => {
    try {
      await fetch('/api/stats/daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // bỏ qua êm ái khi lỗi mạng
    }
  };

  const lastSavedWordCountRef = useRef<number>(0);

  useEffect(() => {
    const savedFontSize = localStorage.getItem('vietruyenam_editor_font_size');
    if (savedFontSize) {
      setEditorFontSize(savedFontSize);
    }
  }, []);

  const handleUpdateFontSize = (size: string) => {
    setEditorFontSize(size);
    localStorage.setItem('vietruyenam_editor_font_size', size);
  };

  const handleFindMatches = () => {
    if (!findQuery.trim() || !content) {
      setFindMatchCount(0);
      return;
    }
    const regex = new RegExp(findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    const matches = content.match(regex);
    setFindMatchCount(matches ? matches.length : 0);
  };

  const handleReplaceNext = () => {
    if (!findQuery.trim() || !content) return;
    const idx = content.indexOf(findQuery);
    if (idx === -1) {
      alert('Không tìm thấy cụm từ cần thay thế trong chương.');
      return;
    }
    const newContent = content.substring(0, idx) + replaceQuery + content.substring(idx + findQuery.length);
    setContent(newContent);
    alert('Đã thay thế 1 lần! Hệ thống sẽ tự động lưu.');
    handleFindMatches();
  };

  const handleReplaceAll = () => {
    if (!findQuery.trim() || !content) return;
    const regex = new RegExp(findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    const matches = content.match(regex);
    if (!matches || matches.length === 0) {
      alert('Không tìm thấy cụm từ nào để thay thế trong chương.');
      return;
    }
    if (confirm(`Bạn có chắc muốn thay thế tất cả ${matches.length} vị trí xuất hiện của "${findQuery}"?`)) {
      const newContent = content.replace(regex, replaceQuery);
      setContent(newContent);
      alert(`Đã thay thế tất cả ${matches.length} vị trí! Hệ thống sẽ tự động lưu.`);
      setFindMatchCount(0);
    }
  };



  const getSnippet = (text: string, query: string, length = 60) => {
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

  // Plot Threads State & Handlers
  const [plotThreads, setPlotThreads] = useState<any[]>([]);
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadChapterLabel, setNewThreadChapterLabel] = useState('');
  const [plotThreadFilter, setPlotThreadFilter] = useState<'ALL' | 'OPEN' | 'PLANTED' | 'RESOLVED'>('ALL');
  const [isPlotThreadSubmitting, setIsPlotThreadSubmitting] = useState(false);

  useEffect(() => {
    if (s && s.plotThreads) {
      setPlotThreads(s.plotThreads);
    }
  }, [s]);

  const handleCreatePlotThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThreadTitle.trim() || !id) return;
    setIsPlotThreadSubmitting(true);
    try {
      const res = await fetch(`/api/series/${id}/plot-threads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newThreadTitle,
          chapterLabel: newThreadChapterLabel || (activeCh ? activeCh.title : ''),
          status: 'OPEN',
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setPlotThreads([created, ...plotThreads]);
        setNewThreadTitle('');
        setNewThreadChapterLabel('');
      } else {
        const err = await res.json();
        alert(err.error || 'Lỗi khi tạo tình tiết');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi tạo tình tiết');
    } finally {
      setIsPlotThreadSubmitting(false);
    }
  };

  const handleUpdatePlotThreadStatus = async (threadId: string, status: string) => {
    if (!id) return;
    try {
      const res = await fetch(`/api/series/${id}/plot-threads`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId, status }),
      });
      if (res.ok) {
        const updated = await res.json();
        setPlotThreads(plotThreads.map(t => t.id === threadId ? updated : t));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePlotThread = async (threadId: string) => {
    if (!id || !confirm('Bạn có chắc muốn xóa tình tiết này khỏi sổ nợ?')) return;
    try {
      const res = await fetch(`/api/series/${id}/plot-threads?threadId=${threadId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setPlotThreads(plotThreads.filter(t => t.id !== threadId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 4. Quét nhân vật vắng mặt (tối giản bằng code thường, không dùng AI)
  const absentCharacters = useMemo(() => {
    if (!s || !s.codexEntries || !s.books) return [];
    
    // Lấy tất cả nhân vật từ Codex (category === 'CHARACTER')
    const characters = s.codexEntries.filter((c: any) => c.category === 'CHARACTER');
    if (characters.length === 0) return [];

    // Flatten tất cả các chương theo thứ tự từ trước ra sau
    const allChapters: Array<{ id: string; title: string; content: string; index: number }> = [];
    let idx = 1;
    for (const b of s.books) {
      if (b.chapters) {
        for (const ch of b.chapters) {
          allChapters.push({
            id: ch.id,
            title: ch.title,
            content: ch.content || '',
            index: idx++,
          });
        }
      }
    }

    if (allChapters.length === 0) return [];

    const totalChaptersCount = allChapters.length;
    const result: Array<{ name: string; avatarUrl: string; absentCount: number; lastChapterTitle: string }> = [];

    for (const char of characters) {
      const namesToCheck = [char.name, ...(char.aliases ? char.aliases.split(',').map((a: string) => a.trim()).filter(Boolean) : [])];
      
      let lastSeenIndex = -1;
      let lastChapterTitle = '';

      // Quét từ chương mới nhất ngược về trước
      for (let i = allChapters.length - 1; i >= 0; i--) {
        const ch = allChapters[i];
        const textToCheck = removeVietnameseTonesAndLower(`${ch.title} ${ch.content}`);
        
        let found = false;
        for (const n of namesToCheck) {
          const cleanN = removeVietnameseTonesAndLower(n);
          if (cleanN && textToCheck.includes(cleanN)) {
            found = true;
            break;
          }
        }

        if (found) {
          lastSeenIndex = ch.index;
          lastChapterTitle = ch.title;
          break;
        }
      }

      let absentCount = 0;
      if (lastSeenIndex === -1) {
        // Chưa từng xuất hiện chương nào -> vắng mặt từ đầu (tổng số chương)
        absentCount = totalChaptersCount;
        lastChapterTitle = 'Chưa xuất hiện';
      } else {
        absentCount = totalChaptersCount - lastSeenIndex;
      }

      if (absentCount >= 5) {
        result.push({
          name: char.name,
          avatarUrl: char.avatarUrl || '',
          absentCount,
          lastChapterTitle,
        });
      }
    }

    // Sắp xếp giảm dần theo số chương vắng mặt
    return result.sort((a, b) => b.absentCount - a.absentCount);
  }, [s]);
  const seriesChaptersList = useMemo(() => {
    if (!s || !s.books) return [];
    const list: Array<{ id: string; title: string; bookTitle: string }> = [];
    for (const b of s.books) {
      if (b.chapters) {
        for (const ch of b.chapters) {
          list.push({ id: ch.id, title: ch.title, bookTitle: b.title });
        }
      }
    }
    return list;
  }, [s]);


  // 3. Tự động tính toán backlinks cho mỗi mục Codex
  const codexBacklinksMap = useMemo(() => {
    if (!s || !s.codexEntries) return new Map<string, Array<{ bookTitle: string; chapter: any; snippet: string; matchCount: number }>>();

    const map = new Map<string, Array<{ bookTitle: string; chapter: any; snippet: string; matchCount: number }>>();

    for (const c of s.codexEntries) {
      const results: Array<{ bookTitle: string; chapter: any; snippet: string; matchCount: number }> = [];
      const namesToCheck = [c.name, ...(c.aliases ? c.aliases.split(',').map((a: string) => a.trim()).filter(Boolean) : [])];

      if (s.books) {
        for (const b of s.books) {
          if (b.chapters) {
            for (const ch of b.chapters) {
              const chContent = ch.content || '';
              if (!chContent) continue;

              let totalMatchesInChapter = 0;
              let bestSnippet = '';

              for (const n of namesToCheck) {
                if (!n || n.length < 2) continue;
                const escaped = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const regex = new RegExp('(^|[^a-zA-Z0-9_\u00C0-\u1EF9])(' + escaped + ')([^a-zA-Z0-9_\u00C0-\u1EF9]|$)', 'gi');
                
                let match;
                let chapterMatches = 0;
                while ((match = regex.exec(chContent)) !== null) {
                  chapterMatches++;
                  if (!bestSnippet) {
                    const idx = match.index + (match[1] ? match[1].length : 0);
                    bestSnippet = getSnippetAroundIndex(chContent, idx, n.length, 60);
                  }
                }
                totalMatchesInChapter += chapterMatches;
              }

              if (totalMatchesInChapter > 0) {
                results.push({
                  bookTitle: b.title,
                  chapter: ch,
                  snippet: bestSnippet || getSnippet(chContent, c.name, 60),
                  matchCount: totalMatchesInChapter,
                });
              }
            }
          }
        }
      }

      map.set(c.id, results);
    }

    return map;
  }, [s]);


  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);

    const textarea = editorTextAreaRef.current;
    if (!textarea) return;
    const cursor = textarea.selectionStart;

    const textBeforeCursor = val.substring(0, cursor);
    const lastOpenBracket = textBeforeCursor.lastIndexOf('[[');

    if (lastOpenBracket !== -1) {
      const between = textBeforeCursor.substring(lastOpenBracket + 2);
      if (!between.includes('\n') && !between.includes(']]')) {
        setIsCodexPopupOpen(true);
        setCodexPopupQuery(between);
        setCodexPopupPosition({ startPos: lastOpenBracket, keyword: between });
        setCodexPopupIndex(0);
        return;
      }
    }

    setIsCodexPopupOpen(false);
    setCodexPopupPosition(null);
  };

  const handleSelectCodexPopupItem = (c: any) => {
    if (!codexPopupPosition || !editorTextAreaRef.current) return;
    const textarea = editorTextAreaRef.current;
    const startPos = codexPopupPosition.startPos;
    const cursor = textarea.selectionStart;

    const val = content;
    const before = val.substring(0, startPos);
    const after = val.substring(cursor);
    const inserted = c.name;

    const newContent = before + inserted + after;
    setContent(newContent);
    setIsCodexPopupOpen(false);
    setCodexPopupPosition(null);

    setTimeout(() => {
      if (editorTextAreaRef.current) {
        const newCursorPos = startPos + inserted.length;
        editorTextAreaRef.current.focus();
        editorTextAreaRef.current.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  const handleContentKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!isCodexPopupOpen || !s || !s.codexEntries) return;

    const q = removeVietnameseTonesAndLower(codexPopupQuery);
    const filtered = (s.codexEntries || []).filter((item: any) => {
      const name = removeVietnameseTonesAndLower(item.name || '');
      const cat = removeVietnameseTonesAndLower(item.category || '');
      const aliases = removeVietnameseTonesAndLower(item.aliases || '');
      return name.includes(q) || cat.includes(q) || aliases.includes(q);
    });

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) {
        setCodexPopupIndex((prev) => (prev + 1) % filtered.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) {
        setCodexPopupIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      if (filtered.length > 0) {
        const target = filtered[codexPopupIndex] || filtered[0];
        handleSelectCodexPopupItem(target);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsCodexPopupOpen(false);
      setCodexPopupPosition(null);
    }
  };

  const [isCodexPopupOpen, setIsCodexPopupOpen] = useState(false);
  const [codexPopupQuery, setCodexPopupQuery] = useState('');
  const [codexPopupIndex, setCodexPopupIndex] = useState(0);
  const [codexPopupPosition, setCodexPopupPosition] = useState<{ startPos: number; keyword: string } | null>(null);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [selectedCodexForBacklinks, setSelectedCodexForBacklinks] = useState<any>(null);


  const searchResults = useMemo(() => {
    if (!quickQuery.trim() || !s) return { codexResults: [], chapterResults: [] };
    const q = removeVietnameseTonesAndLower(quickQuery.trim());

    // 1. Lọc Codex (tối đa 6 kết quả)
    const codexResults = (s.codexEntries || []).filter((c: any) => {
      const name = removeVietnameseTonesAndLower(c.name || '');
      const cat = removeVietnameseTonesAndLower(c.category || '');
      const aliases = removeVietnameseTonesAndLower(c.aliases || '');
      const desc = removeVietnameseTonesAndLower(c.description || '');
      return name.includes(q) || cat.includes(q) || aliases.includes(q) || desc.includes(q);
    }).slice(0, 6);

    // 2. Lọc Chương (tối đa 8 chương)
    const chapterResults: any[] = [];
    if (s.books) {
      for (const b of s.books) {
        if (b.chapters) {
          for (const ch of b.chapters) {
            const chTitle = removeVietnameseTonesAndLower(ch.title || '');
            const chContent = removeVietnameseTonesAndLower(ch.content || '');
            if (chTitle.includes(q) || chContent.includes(q)) {
              chapterResults.push({
                bookTitle: b.title,
                chapter: ch,
                snippet: getSnippet(ch.content || '', quickQuery.trim(), 60),
              });
              if (chapterResults.length >= 8) break;
            }
          }
        }
        if (chapterResults.length >= 8) break;
      }
    }

    return { codexResults, chapterResults };
  }, [quickQuery, s]);

  const [isExtractingCodex, setIsExtractingCodex] = useState(false);
  const [extractedCodexSuggestions, setExtractedCodexSuggestions] = useState<any[]>([]);
  
  // Consistency Check AI State
  const [isCheckingConsistency, setIsCheckingConsistency] = useState(false);
  const [consistencyResult, setConsistencyResult] = useState<{ contradictions: any[]; suggestions: any[] } | null>(null);

  const handleRunConsistencyCheck = async () => {
    if (!activeCh) {
      alert('Vui lòng chọn một chương trước khi kiểm tra nhất quán.');
      return;
    }
    if (!apiKey.trim()) {
      alert('Vui lòng cài đặt Gemini API Key trước khi sử dụng AI.');
      setIsAiModalOpen(true);
      return;
    }
    if (!content.trim() || content.trim().length < 20) {
      alert('Nội dung chương quá ngắn để kiểm tra nhất quán.');
      return;
    }

    setIsCheckingConsistency(true);
    setConsistencyResult(null);
    try {
      const existingCodex = s?.codexEntries || [];
      const res = await fetch('/api/ai/extract-codex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterContent: content,
          chapterSummary: chapterSummary || activeCh.summary || '',
          existingCodex,
          apiKey: apiKey.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Lỗi khi gọi AI kiểm tra nhất quán.');
        return;
      }

      setConsistencyResult({
        contradictions: data.contradictions || [],
        suggestions: data.suggestions || [],
      });
      trackStat({ aiUsageDelta: 1 });

      if ((!data.contradictions || data.contradictions.length === 0) && (!data.suggestions || data.suggestions.length === 0)) {
        alert('AI rà soát thấy chương hoàn toàn nhất quán với Codex và không phát hiện điểm mâu thuẫn hay mục mới nào.');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi gọi AI kiểm tra nhất quán.');
    } finally {
      setIsCheckingConsistency(false);
    }
  };

  const handleAddConsistencySuggestion = async (item: any, index: number) => {
    try {
      const payload = {
        seriesId: id,
        category: item.category || 'CHARACTER',
        name: item.name,
        aliases: item.aliases || '',
        description: item.description || '',
        pronounsRule: item.pronounsRule || '',
        statusNote: item.statusNote || '',
        avatarUrl: item.avatarUrl || '',
      };

      const res = await fetch('/api/codex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Lỗi khi thêm mục Codex.');
        return;
      }

      setConsistencyResult((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          suggestions: prev.suggestions.filter((_, idx) => idx !== index),
        };
      });
      await load();
      alert(`Đã thêm mục "${item.name}" vào Codex thành công!`);
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi thêm mục Codex.');
    }
  };
  const handleExtractCodexSuggestions = async () => {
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
      const existingNames = s?.codexEntries ? s.codexEntries.map((c: any) => c.name) : [];
      const res = await fetch('/api/ai/extract-codex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterContent: content,
          existingNames,
          apiKey: apiKey.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Lỗi khi gọi AI gợi ý Codex.');
        return;
      }

      setExtractedCodexSuggestions(data.entries || []);
      trackStat({ aiUsageDelta: 1 });
      if (!data.entries || data.entries.length === 0) {
        alert('AI không tìm thấy mục Codex mới nào phù hợp trong chương này.');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi gọi AI trích xuất Codex.');
    } finally {
      setIsExtractingCodex(false);
    }
  };

  const handleAddExtractedCodexEntry = async (entry: any, index: number) => {
    try {
      const payload = {
        seriesId: id,
        category: entry.category || 'CHARACTER',
        name: entry.name,
        aliases: entry.aliases || '',
        description: entry.description || '',
        pronounsRule: entry.pronounsRule || '',
        statusNote: entry.statusNote || '',
        avatarUrl: entry.avatarUrl || '',
      };

      const res = await fetch('/api/codex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Lỗi khi thêm mục Codex.');
        return;
      }

      // Remove added item from suggestions list
      setExtractedCodexSuggestions((prev) => prev.filter((_, idx) => idx !== index));
      await load();
      alert(`Đã thêm mục "${entry.name}" vào Codex thành công!`);
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi thêm mục Codex.');
    }
  };
  const [editingCodexId, setEditingCodexId] = useState<string | null>(null);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        body: formData,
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
    } finally {
      setIsUploadingAvatar(false);
      e.target.value = '';
    }
  };

  // BYOK AI Key State
  const [apiKey, setApiKey] = useState('');
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiBookLoadingId, setAiBookLoadingId] = useState<string | null>(null);


  // Translation State
  const [isTranslateModalOpen, setIsTranslateModalOpen] = useState(false);
  const [translateDirection, setTranslateDirection] = useState<'vi-to-en' | 'en-to-vi'>('vi-to-en');
  const [translateSourceText, setTranslateSourceText] = useState('');
  const [translateResultText, setTranslateResultText] = useState('');
  const [isTranslateLoading, setIsTranslateLoading] = useState(false);
  const [translateSelRange, setTranslateSelRange] = useState<{ start: number; end: number } | null>(null);

  const timer = useRef<any>(null);
  const continueScrollRef = useRef<HTMLDivElement | null>(null);
  const comicScrollRef = useRef<HTMLDivElement | null>(null);
  const summaryScrollRef = useRef<HTMLTextAreaElement | null>(null);
  const codexAvatarInputRef = useRef<HTMLInputElement | null>(null);
  const editorTextAreaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const multiFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleMultiFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const filesList = e.target.files;
    if (!filesList || filesList.length === 0) return;

    // Kiểm tra xem đã chọn Tập nào chưa (dựa vào activeCh thuộc tập nào, hoặc tìm book chứa activeCh)
    // Nếu activeCh tồn tại, xác định bookId từ activeCh. Nếu không có activeCh, thử xem có book nào trong s.books không hoặc báo lỗi.
    let currentBook: any = null;
    if (activeCh && s?.books) {
      for (const b of s.books) {
        if (b.chapters?.some((ch: any) => ch.id === activeCh.id)) {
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
    const files = Array.from(filesList).sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
    );

    let createdCount = 0;
    let skippedCount = 0;
    let firstCreatedChapter: any = null;

    // Xác định orderIndex tiếp theo sau chương cuối cùng của Tập đang chọn
    let maxOrderIndex = -1;
    if (currentBook.chapters && currentBook.chapters.length > 0) {
      maxOrderIndex = Math.max(...currentBook.chapters.map((ch: any) => ch.orderIndex ?? 0));
    }

    for (let i = 0; i < files.length; i++) {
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
          const result = await mammoth.extractRawText({ arrayBuffer });
          rawText = result.value || '';
        }

        const normalizedText = normalizeVietnameseText(rawText);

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
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookId: currentBook.id,
            title: chTitle,
            content: normalizedText,
            orderIndex: maxOrderIndex,
          }),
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
      trackStat({ uploadCountDelta: 1 });
      await load();
      if (firstCreatedChapter) {
        selectCh(firstCreatedChapter);
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        const result = await mammoth.extractRawText({ arrayBuffer });
        rawText = result.value || '';
      }

      const normalizedText = normalizeVietnameseText(rawText);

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
      trackStat({ uploadCountDelta: 1 });
      alert('Đã nhập file thành công! Hệ thống sẽ tự động lưu.');
    } catch (err) {
      console.error(err);
      alert('Đã xảy ra lỗi khi đọc file. Vui lòng thử lại với file khác.');
    } finally {
      e.target.value = '';
    }
  };

  const handleNormalizeContent = () => {
    if (!content.trim()) {
      alert('Nội dung chương đang trống.');
      return;
    }
    const cleaned = normalizeVietnameseText(content);
    setContent(cleaned);
    alert('Đã chuẩn hóa dấu và khoảng trắng thành công! Hệ thống sẽ tự động lưu.');
  };

  const handleOpenTranslateModal = () => {
    if (!activeCh) {
      alert('Vui lòng chọn một chương trước khi sử dụng tính năng dịch.');
      return;
    }
    const textarea = editorTextAreaRef.current;
    let textToTranslate = '';
    let range: { start: number; end: number } | null = null;

    if (textarea && textarea.selectionStart !== textarea.selectionEnd) {
      textToTranslate = textarea.value.substring(textarea.selectionStart, textarea.selectionEnd).trim();
      range = { start: textarea.selectionStart, end: textarea.selectionEnd };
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

  const handleRunTranslate = async () => {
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
      const glossaryNames = s?.codexEntries ? s.codexEntries.map((c: any) => c.name) : [];
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: translateSourceText,
          direction: translateDirection,
          glossaryNames,
          apiKey: apiKey.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Lỗi khi gọi AI dịch thuật.');
        return;
      }

      setTranslateResultText(data.text);
      trackStat({ aiUsageDelta: 1 });
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi gọi AI dịch thuật.');
    } finally {
      setIsTranslateLoading(false);
    }
  };

  const handleReplaceWithTranslation = () => {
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

  const load = async () => {
    const res = await fetch(`/api/series/${id}`);
    const data = await res.json();
    setS(data);
    if (!activeCh && data.books && data.books.length > 0) {
      const firstBookWithChapter = data.books.find((b: any) => b.chapters && b.chapters.length > 0);
      if (firstBookWithChapter && firstBookWithChapter.chapters[0]) {
        const firstCh = firstBookWithChapter.chapters[0];
        setActiveCh(firstCh);
        setTitle(firstCh.title);
        setContent(firstCh.content || '');
        setChapterSummary(firstCh.summary || '');
      }
    }
  };

  useEffect(() => {
    if (id) load();
    const savedKey = localStorage.getItem('vietruyenam_gemini_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, [id]);

  const handleSaveApiKey = (newKey: string) => {
    setApiKey(newKey);
    localStorage.setItem('vietruyenam_gemini_key', newKey.trim());
    setIsAiModalOpen(false);
  };

  // 1. Lưu đệm cục bộ ngay khi gõ (onChange của nội dung/tiêu đề chương) với debounce ~300ms
  useEffect(() => {
    if (!activeCh || !activeCh.id) return;
    
    // Ghi ngay trạng thái `synced: false` vào localStorage khi gõ
    persistDraftToLocal(activeCh.id, title, content, false);

    if (draftDebounceTimer.current) clearTimeout(draftDebounceTimer.current);
    draftDebounceTimer.current = setTimeout(() => {
      persistDraftToLocal(activeCh.id, title, content, false);
    }, 300);

    return () => {
      if (draftDebounceTimer.current) clearTimeout(draftDebounceTimer.current);
    };
  }, [title, content, activeCh?.id]);

  // 2 & 3. Gọi API lưu chương & Xử lý rớt mạng / đồng bộ
  const performSaveChapter = async (chId: string, chTitle: string, chContent: string) => {
    if (!chId) return;
    setSaveStatus('Đang lưu...');
    try {
      const res = await fetch('/api/chapters', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: chId, title: chTitle, content: chContent }),
      });
      if (res.ok) {
        setSaveStatus('Đã lưu');
        // Thành công: cập nhật synced: true (hoặc xóa key draft)
        persistDraftToLocal(chId, chTitle, chContent, true);
        // Hoặc xóa hẳn key draft nếu muốn: localStorage.removeItem(`vietruyenam_draft_${chId}`);

        const currentWordCount = chContent.trim() ? chContent.trim().split(/\s+/).length : 0;
        const deltaWords = currentWordCount - lastSavedWordCountRef.current;
        if (deltaWords > 0) {
          trackStat({ wordsAdded: deltaWords });
          lastSavedWordCountRef.current = currentWordCount;
        }
      } else {
        throw new Error('API save failed');
      }
    } catch (err) {
      // API lưu thất bại (do rớt mạng hoặc lỗi mạng): chuyển huy hiệu sang màu vàng/cam
      setSaveStatus('Mất mạng • Đã lưu tạm trên máy');
      persistDraftToLocal(chId, chTitle, chContent, false);
    }
  };

  useEffect(() => {
    if (!activeCh || !activeCh.id) return;
    setSaveStatus('Đang lưu...');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      performSaveChapter(activeCh.id, title, content);
    }, 1500);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [title, content]);

  // 3. Khôi phục & Tự đồng bộ khi có mạng lại
  const checkAndRestoreDraft = (ch: any) => {
    if (!ch || !ch.id) return;
    try {
      const rawDraft = localStorage.getItem(`vietruyenam_draft_${ch.id}`);
      if (!rawDraft) return;

      const draft = JSON.parse(rawDraft);
      if (draft && draft.synced === false) {
        const isDifferent = draft.content !== (ch.content || '') || draft.title !== (ch.title || '');
        if (isDifferent) {
          // Khôi phục nội dung vào editor
          setTitle(draft.title || ch.title || '');
          setContent(draft.content || ch.content || '');
          setDraftToast('Đã khôi phục bản nháp chưa đồng bộ trên máy');
          setTimeout(() => setDraftToast(null), 5000);

          // Kích hoạt lưu lại lên server ngay lập tức
          performSaveChapter(ch.id, draft.title || ch.title || '', draft.content || ch.content || '');
        }
      }
    } catch (e) {
      console.error('Error checking local draft:', e);
    }
  };

  // Lắng nghe sự kiện online để tự động retry đồng bộ khi mạng phục hồi
  useEffect(() => {
    const handleOnlineEvent = () => {
      if (!activeCh || !activeCh.id) return;
      try {
        const rawDraft = localStorage.getItem(`vietruyenam_draft_${activeCh.id}`);
        if (rawDraft) {
          const draft = JSON.parse(rawDraft);
          if (draft && draft.synced === false) {
            setDraftToast('Mạng đã khôi phục • Đang tự động đồng bộ bản nháp...');
            setTimeout(() => setDraftToast(null), 4000);
            performSaveChapter(activeCh.id, draft.title, draft.content);
          }
        }
      } catch (e) {
        console.error('Error on online sync:', e);
      }
    };

    window.addEventListener('online', handleOnlineEvent);
    return () => {
      window.removeEventListener('online', handleOnlineEvent);
    };
  }, [activeCh]);

  const selectCh = (ch: any) => {
    setActiveCh(ch);
    setTitle(ch.title);
    const chContent = ch.content || '';
    setContent(chContent);
    setChapterSummary(ch.summary || '');
    lastSavedWordCountRef.current = chContent.trim() ? chContent.trim().split(/\s+/).length : 0;

    // Kiểm tra và khôi phục bản nháp chưa đồng bộ
    checkAndRestoreDraft(ch);
  };

  const saveSum = async () => {
    if (!activeCh) return;
    await fetch('/api/chapters', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: activeCh.id, summary: chapterSummary }),
    });
    alert('Đã lưu tóm tắt chương!');
    load();
  };

  const handleAiSummarizeChapter = async () => {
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
    setChapterSummary('');
    try {
      const codexNames = s?.codexEntries ? s.codexEntries.map((c: any) => c.name) : [];
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'chapter',
          text: content,
          codexNames,
          apiKey: apiKey.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'Lỗi khi gọi AI tóm tắt chương.');
        setIsAiLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setChapterSummary(accumulated);
          if (summaryScrollRef.current) {
            summaryScrollRef.current.scrollTop = summaryScrollRef.current.scrollHeight;
          }
        }
      }

      const finalSummary = accumulated.trim();
      setChapterSummary(finalSummary);
      await fetch('/api/chapters', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: activeCh.id, summary: finalSummary }),
      });
      load();
      trackStat({ aiUsageDelta: 1 });
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi gọi AI tóm tắt.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAiSummarizeBook = async (book: any) => {
    if (!apiKey.trim()) {
      alert('Vui lòng cài đặt Gemini API Key trước khi sử dụng AI.');
      setIsAiModalOpen(true);
      return;
    }

    const chaptersWithSummary = book.chapters?.filter((ch: any) => ch.summary && ch.summary.trim().length > 0) || [];
    if (chaptersWithSummary.length === 0) {
      alert('Chưa có tóm tắt chương nào trong tập này. Vui lòng tóm tắt các chương trước.');
      return;
    }

    const combinedSummaries = book.chapters
      .map((ch: any, idx: number) => `Chương ${idx + 1} (${ch.title}):\n${ch.summary || '(Chưa có tóm tắt)'}`)
      .join('\n\n');

    setAiBookLoadingId(book.id);
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'book',
          text: combinedSummaries,
          codexNames: [],
          apiKey: apiKey.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Lỗi khi gọi AI gộp tóm tắt tập.');
        return;
      }

      await fetch('/api/books', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: book.id, summary: data.summary }),
      });

      load();
      trackStat({ aiUsageDelta: 1 });
      alert('AI đã gộp và cập nhật tóm tắt tập thành công!');
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi gọi AI gộp tóm tắt tập.');
    } finally {
      setAiBookLoadingId(null);
    }
  };

  const addB = async (e: any) => {
    e.preventDefault();
    if (!bTitle.trim()) return;
    await fetch('/api/books', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seriesId: id, title: bTitle }) });
    setBTitle(''); load();
  };

  const addC = async (bookId: string, e: any) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    const res = await fetch('/api/chapters', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bookId, title: cTitle }) });
    if (res.ok) {
      const x = await res.json();
      setCTitle(''); setTargetB('');
      await load(); selectCh(x);
    }
  };

  const saveCodex = async (e: any) => {
    e.preventDefault();
    if (!cName.trim()) return;
    const payload = { category: cCat, name: cName, aliases: cAliases, description: cDesc, pronounsRule: cPronouns, statusNote: cStatus, avatarUrl: cAvatarUrl };
    if (editingCodexId) {
      await fetch('/api/codex', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editingCodexId, ...payload }) });
      setEditingCodexId(null);
    } else {
      await fetch('/api/codex', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seriesId: id, ...payload }) });
    }
    setCName(''); setCAliases(''); setCDesc(''); setCPronouns(''); setCStatus(''); setCAvatarUrl('');
    load();
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  const handleAiContinue = async () => {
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
    let previousBookSummaries: any[] = [];
    let recentChapterSummaries: any[] = [];

    if (s?.books) {
      // Find current book containing activeCh
      let currentBookIdx = -1;
      let currentChIdx = -1;
      for (let bi = 0; bi < s.books.length; bi++) {
        const b = s.books[bi];
        const chi = b.chapters?.findIndex((c: any) => c.id === activeCh.id);
        if (chi !== -1 && chi !== undefined) {
          currentBookIdx = bi;
          currentChIdx = chi;
          break;
        }
      }

      if (currentBookIdx !== -1) {
        // Books before current book
        previousBookSummaries = s.books.slice(0, currentBookIdx).map((b: any) => ({
          title: b.title,
          summary: b.summary || '',
        }));

        // Recent chapter summaries (max 3 chapters immediately preceding current chapter)
        // If current chapter is the first chapter of a new book, take from the final chapters of the preceding book
        const allChaptersFlattened: { title: string; summary: string | null }[] = [];
        for (let bi = 0; bi <= currentBookIdx; bi++) {
          const b = s.books[bi];
          if (b.chapters) {
            for (let chi = 0; chi < b.chapters.length; chi++) {
              if (bi === currentBookIdx && chi === currentChIdx) {
                // reached current chapter, stop flattening future chapters
                break;
              }
              allChaptersFlattened.push({
                title: b.chapters[chi].title,
                summary: b.chapters[chi].summary,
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
    const relevantCodex = (s?.codexEntries || []).filter((c: any) => {
      if (c.category === 'RULE') return true;
      const nameMatch = c.name && lowerTextAndInstruction.includes(c.name.toLowerCase());
      let aliasMatch = false;
      if (c.aliases) {
        const aliasList = c.aliases.split(',').map((a: string) => a.trim().toLowerCase()).filter(Boolean);
        aliasMatch = aliasList.some((alias: string) => lowerTextAndInstruction.includes(alias));
      }
      return nameMatch || aliasMatch;
    }).map((c: any) => ({
      name: c.name,
      category: c.category,
      description: c.description,
      pronounsRule: c.pronounsRule,
      statusNote: c.statusNote,
    }));

    setIsAiContinueLoading(true);
    setAiContinueResult('');
    try {
      const res = await fetch('/api/ai/continue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recentText,
          instruction,
          previousBookSummaries,
          recentChapterSummaries,
          relevantCodex,
          apiKey: apiKey.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'Lỗi khi gọi AI viết tiếp.');
        setIsAiContinueLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setAiContinueResult(accumulated);
          if (continueScrollRef.current) {
            continueScrollRef.current.scrollTop = continueScrollRef.current.scrollHeight;
          }
        }
      }

      setAiContinueResult(accumulated.trim());
      trackStat({ aiUsageDelta: 1 });
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi gọi AI viết tiếp.');
    } finally {
      setIsAiContinueLoading(false);
    }
  };

  const handleGenerateComicScript = async () => {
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

    const codexSummary = (s?.codexEntries || [])
      .map((c: any) => `- [${c.category}] ${c.name}: ${c.description || ''} | Xưng hô: ${c.pronounsRule || 'N/A'} | Trạng thái: ${c.statusNote || 'N/A'}`)
      .join('\n');

    setIsComicLoading(true);
    setComicScriptResult('');
    try {
      const res = await fetch('/api/ai/comic-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneText,
          codexSummary,
          apiKey: apiKey.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'Lỗi khi gọi AI tạo phân cảnh truyện tranh.');
        setIsComicLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setComicScriptResult(accumulated);
          if (comicScrollRef.current) {
            comicScrollRef.current.scrollTop = comicScrollRef.current.scrollHeight;
          }
        }
      }

      setComicScriptResult(accumulated.trim());
      trackStat({ aiUsageDelta: 1 });
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối khi gọi AI tạo phân cảnh truyện tranh.');
    } finally {
      setIsComicLoading(false);
    }
  };


  const handleInsertAiContent = () => {
    if (!aiContinueResult.trim()) return;
    // Nối đoạn AI viết vào cuối nội dung chương đang mở và kích hoạt auto-save (qua state content)
    const separator = content.endsWith('\n') ? '\n' : '\n\n';
    setContent((prev) => prev + separator + aiContinueResult);
    setAiContinueResult('');
    alert('Đã chèn đoạn viết vào bản thảo! Hệ thống sẽ tự động lưu.');
  };

  if (!s) return <div className="text-center py-20 text-slate-500 font-sans">Đang tải...</div>;

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-2.5 flex justify-between items-center shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-bold text-slate-900 truncate max-w-sm sm:max-w-md">📖 {s.title}</h1>
        </div>
        <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
          <div className="hidden sm:flex items-center gap-2">
            <span className={`inline-block w-2.5 h-2.5 rounded-full ${apiKey.trim() ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
            <span className="text-xs text-slate-700 font-medium">
              {apiKey.trim() ? 'Đã lưu AI Key' : '• Chưa có AI Key'}
            </span>
          </div>
          <button
            onClick={() => setIsAiModalOpen(true)}
            className="bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
          >
            ⚙️ Cài đặt AI
          </button>
        </div>
      </div>

      {/* AI Settings Modal */}
      
      <WorkspaceModals
        isAiModalOpen={isAiModalOpen}
        onCloseAiModal={() => setIsAiModalOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
        isTranslateModalOpen={isTranslateModalOpen}
        onCloseTranslateModal={() => setIsTranslateModalOpen(false)}
        translateDirection={translateDirection}
        onChangeTranslateDirection={setTranslateDirection}
        translateSourceText={translateSourceText}
        onChangeTranslateSourceText={setTranslateSourceText}
        translateResultText={translateResultText}
        isTranslateLoading={isTranslateLoading}
        translateSelRange={translateSelRange}
        onRunTranslate={handleRunTranslate}
        onReplaceWithTranslation={handleReplaceWithTranslation}
        isFindReplaceOpen={isFindReplaceOpen}
        onCloseFindReplaceModal={() => setIsFindReplaceOpen(false)}
        findQuery={findQuery}
        onChangeFindQuery={(q) => { setFindQuery(q); setFindMatchCount(null); }}
        replaceQuery={replaceQuery}
        onChangeReplaceQuery={setReplaceQuery}
        findMatchCount={findMatchCount}
        onFindMatches={handleFindMatches}
        onReplaceNext={handleReplaceNext}
        onReplaceAll={handleReplaceAll}
      />
   <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Cột trái: Tập & Chương */}
        <div className={`${isLeftOpen ? 'w-48 sm:w-56 lg:w-1/5 shrink-0' : 'w-0 overflow-hidden p-0 border-0'} transition-all duration-200 bg-slate-900/90 border-r border-slate-800 p-4 overflow-y-auto space-y-4`}>
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2 truncate">
              <span className="text-xs font-bold text-amber-400 truncate">📖 {s.title}</span>
            </div>
            <div className="shrink-0">
              <SeriesPublicToggle seriesId={id as string} isPublic={!!s.isPublic} onUpdate={load} />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Tập & Chương</span>
            <button
              onClick={() => setIsLeftOpen(false)}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded border border-slate-700 transition"
              title="Ẩn cột trái"
            >
              ◀ Thu gọn
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.docx"
            className="hidden"
            onChange={handleFileChange}
          />
          <input
            ref={multiFileInputRef}
            type="file"
            accept=".txt,.docx"
            multiple
            className="hidden"
            onChange={handleMultiFilesChange}
          />

          {/* Cụm 1: Nhập file */}
          <div className="relative" ref={group1Ref}>
            {(() => {
              const totalBooks = s?.books?.length || 0;
              const totalChapters = s?.books?.reduce((acc: number, b: any) => acc + (b.chapters?.length || 0), 0) || 0;
              const isSingleChapterEmpty = totalBooks === 1 && totalChapters === 1 && (!content || !content.trim());
              const showHint = isSingleChapterEmpty && !dismissedImportHint && !isGroup1Open;

              return (
                <>
                  <button
                    onClick={() => {
                      const nextState = !isGroup1Open;
                      setIsGroup1Open(nextState);
                      if (nextState) {
                        setDismissedImportHint(true);
                        setIsGroup2Open(false);
                        setIsRightMenuOpen(false);
                      }
                    }}
                    className={`w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border px-3 py-2 rounded-xl font-medium transition flex items-center justify-between shadow text-xs ${
                      showHint ? 'border-amber-500 ring-2 ring-amber-500/40 animate-pulse' : 'border-slate-700'
                    }`}
                    title="Cụm nhập file (.txt / .docx)"
                  >
                    <span className="flex items-center gap-1.5">📥 Nhập file / Nhiều file</span>
                    <span>▾</span>
                  </button>

                  {showHint && (
                    <div className="absolute left-0 top-full mt-2 w-64 bg-slate-900 border border-amber-500/60 rounded-xl shadow-2xl z-40 p-3 text-xs text-slate-200 space-y-2 animate-fadeIn">
                      <div className="absolute -top-1.5 left-6 w-3 h-3 bg-slate-900 border-t border-l border-amber-500/60 rotate-45"></div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="leading-snug font-medium text-amber-200">
                          ↖ Đã có bản thảo sẵn? Nhập hàng loạt file tại đây
                        </p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDismissedImportHint(true);
                          }}
                          className="text-slate-400 hover:text-white font-bold px-1 text-sm shrink-0"
                          title="Đóng gợi ý"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
            {isGroup1Open && (
              <div className="absolute left-0 mt-2 w-full bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-1.5 space-y-1">
                <button
                  onClick={() => { setIsGroup1Open(false); fileInputRef.current?.click(); }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition flex items-center gap-2"
                >
                  📥 Nhập file vào chương (.txt / .docx)
                </button>
                <button
                  onClick={() => { setIsGroup1Open(false); multiFileInputRef.current?.click(); }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-amber-300 hover:bg-slate-800 hover:text-amber-200 transition flex items-center gap-2"
                >
                  📚 Nhập nhiều file &rarr; Tập & Chương
                </button>
              </div>
            )}
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Tìm nhanh (chương, nhân vật...)"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
            {quickQuery && (
              <button
                onClick={() => setQuickQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold"
                title="Xóa nhanh"
              >
                ×
              </button>
            )}
          </div>

          {quickQuery.trim() ? (
            <div className="space-y-4 pt-1">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-amber-400 uppercase">📜 Codex ({searchResults.codexResults.length})</span>
                {searchResults.codexResults.length === 0 ? (
                  <div className="text-[11px] text-slate-500 italic py-1">Không tìm thấy mục Codex phù hợp.</div>
                ) : (
                  searchResults.codexResults.map((c: any) => (
                    <div
                      key={c.id}
                      onClick={() => {
                        setRightTab('codex');
                        setHighlightCodexId(c.id);
                      }}
                      className="bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl p-2 cursor-pointer transition space-y-1"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] uppercase font-bold bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">{c.category}</span>
                        <span className="text-[10px] text-slate-400 font-bold truncate max-w-[100px]">{c.name}</span>
                      </div>
                      {c.description && <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">{c.description}</p>}
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <span className="text-[11px] font-bold text-amber-400 uppercase">📖 Chương ({searchResults.chapterResults.length})</span>
                {searchResults.chapterResults.length === 0 ? (
                  <div className="text-[11px] text-slate-500 italic py-1">Không tìm thấy chương phù hợp.</div>
                ) : (
                  searchResults.chapterResults.map((res: any) => (
                    <div
                      key={res.chapter.id}
                      onClick={() => selectCh(res.chapter)}
                      className={`bg-slate-950 hover:bg-slate-800 border rounded-xl p-2.5 cursor-pointer transition space-y-1 ${activeCh?.id === res.chapter.id ? 'border-amber-500 bg-amber-500/10' : 'border-slate-800'}`}
                    >
                      <div className="text-[10px] font-bold text-amber-400 truncate">{res.bookTitle} &rsaquo; {res.chapter.title}</div>
                      <p className="text-[11px] text-slate-300 font-serif italic line-clamp-2 leading-relaxed">&ldquo;{res.snippet}&rdquo;</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <form onSubmit={addB} className="flex gap-2">
                <input type="text" placeholder="Thêm tập..." value={bTitle} onChange={e => setBTitle(e.target.value)} className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white" />
                <button type="submit" className="bg-amber-500 text-slate-950 px-3 py-1.5 rounded-xl text-xs font-semibold">+</button>
              </form>

              <div className="space-y-4">
                {s.books.map((b: any) => (
                  <div key={b.id} className="space-y-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-amber-400 truncate">📖 {b.title}</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleAiSummarizeBook(b)}
                          disabled={aiBookLoadingId === b.id}
                          title="AI Gộp tóm tắt tập"
                          className="text-[10px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded font-medium disabled:opacity-50"
                        >
                          {aiBookLoadingId === b.id ? '🤖 Đang gộp...' : '✨ AI Gộp tập'}
                        </button>
                        <button onClick={() => { setEditingBookId(b.id); setBookSummaryText(b.summary || ''); }} className="text-[10px] text-slate-400" title="Sửa tóm tắt tập">📝</button>
                        <button onClick={() => setTargetB(targetB === b.id ? '' : b.id)} className="text-[10px] bg-slate-800 text-slate-300 px-1.5 rounded" title="Thêm chương">+ Chương</button>
                        <button onClick={async () => { if(confirm('Xóa tập?')) { await fetch(`/api/books?id=${b.id}`, {method:'DELETE'}); load(); }}} className="text-[10px] text-red-400" title="Xóa tập">✕</button>
                      </div>
                    </div>

                    {editingBookId === b.id && (
                      <div className="space-y-2 pt-1">
                        <textarea value={bookSummaryText} onChange={e => setBookSummaryText(e.target.value)} placeholder="Tóm tắt tập..." rows={2} className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-xs text-white resize-none" />
                        <div className="flex justify-end gap-2">
                          <button onClick={() => setEditingBookId(null)} className="text-[10px] text-slate-400">Hủy</button>
                          <button onClick={async () => { await fetch('/api/books', {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id:b.id, summary:bookSummaryText})}); setEditingBookId(null); load(); }} className="bg-amber-500 text-slate-950 text-[10px] px-2 py-0.5 rounded font-semibold">Lưu</button>
                        </div>
                      </div>
                    )}
                    {b.summary && editingBookId !== b.id && <p className="text-[11px] text-slate-400 italic line-clamp-2">Tóm tắt: {b.summary}</p>}

                    {targetB === b.id && (
                      <form onSubmit={(e) => addC(b.id, e)} className="flex gap-1 pt-1">
                        <input type="text" placeholder="Tên chương..." value={cTitle} onChange={e => setCTitle(e.target.value)} className="flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white" />
                        <button type="submit" className="bg-amber-500 text-slate-950 px-2 rounded text-xs font-semibold">Thêm</button>
                      </form>
                    )}

                    <div className="pl-2 space-y-1 border-l border-slate-800 mt-2">
                      {b.chapters.map((x: any) => (
                        <div key={x.id} onClick={() => selectCh(x)} className={`group flex justify-between text-xs px-2.5 py-1.5 rounded-lg cursor-pointer ${activeCh?.id === x.id ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'text-slate-300 hover:bg-slate-800'}`}>
                          <span className="truncate flex-1">{x.title}</span>
                          <div className="flex items-center gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                            <ChapterPublicToggle chapterId={x.id} isPublic={!!x.isPublic} onUpdate={load} />
                            <button onClick={async (e) => { e.stopPropagation(); if(confirm('Xóa chương?')) { await fetch(`/api/chapters?id=${x.id}`, {method:'DELETE'}); load(); }}} className="text-red-400 opacity-0 group-hover:opacity-100 px-1 hover:text-red-300">✕</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Cột giữa */}
        <div className="flex-1 min-w-[240px] flex flex-col bg-slate-950 overflow-hidden">
          {activeCh ? (
            <div className="flex-1 flex flex-col h-full">
              <div className="border-b border-slate-800 px-4 lg:px-6 py-3 flex flex-wrap justify-between items-center gap-3 bg-slate-900/40 shrink-0">
                <div className="flex items-center gap-2 flex-1 min-w-[200px] mr-2">
                  {!isLeftOpen && (
                    <button
                      onClick={() => setIsLeftOpen(true)}
                      className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 px-2.5 py-1 rounded-lg border border-slate-700 transition flex items-center gap-1 shrink-0"
                      title="Mở cột trái"
                    >
                      ☰ Mở cột trái
                    </button>
                  )}
                  <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="bg-transparent text-lg font-bold text-white focus:outline-none flex-1 min-w-[140px]" />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {/* Cụm 2: Xử lý văn bản */}
                    <div className="relative" ref={group2Ref}>
                      <button
                        onClick={() => {
                          const nextState = !isGroup2Open;
                          setIsGroup2Open(nextState);
                          if (nextState) { setIsGroup1Open(false); setIsRightMenuOpen(false); }
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow whitespace-nowrap"
                        title="Cụm xử lý văn bản"
                      >
                        ✨ Xử lý văn bản ▾
                      </button>
                      {isGroup2Open && (
                        <div className="absolute left-0 mt-2 min-w-56 whitespace-nowrap bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-2 space-y-2">
                          <button onClick={() => { setIsGroup2Open(false); handleNormalizeContent(); }} className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-amber-300 hover:bg-slate-800 transition flex items-center gap-2">
                            🧹 Chuẩn hóa dấu
                          </button>
                          <button onClick={() => { setIsGroup2Open(false); setIsFindReplaceOpen(true); }} className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-emerald-300 hover:bg-slate-800 transition flex items-center gap-2">
                            🔍 Tìm & thay thế nhanh
                          </button>
                          <button onClick={() => { setIsGroup2Open(false); handleOpenTranslateModal(); }} className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-sky-300 hover:bg-slate-800 transition flex items-center gap-2">
                            🌐 Việt ↔ Anh
                          </button>
                          <div className="pt-1.5 border-t border-slate-800 px-1">
                            <span className="text-[11px] text-slate-400 font-medium block mb-1">Cỡ chữ & Giãn dòng:</span>
                            <div className="grid grid-cols-4 gap-1">
                              {['16px', '18px', '20px', '22px'].map((sz) => (
                                <button
                                  key={sz}
                                  onClick={() => handleUpdateFontSize(sz)}
                                  className={`px-2 py-1 text-[11px] font-bold rounded-lg border transition ${editorFontSize === sz ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'}`}
                                >
                                  {sz}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Cụm 3: AI & Codex */}
                    <div className="relative" ref={rightMenuRef}>
                      <button
                        onClick={() => {
                          const nextState = !isRightMenuOpen;
                          setIsRightMenuOpen(nextState);
                          if (nextState) { setIsGroup1Open(false); setIsGroup2Open(false); }
                        }}
                        className={`border px-3 py-1.5 rounded-xl font-medium transition flex items-center gap-1.5 shadow whitespace-nowrap ${isRightOpen ? 'bg-amber-500/20 text-amber-300 border-amber-500/50' : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'}`}
                        title="Tóm tắt, Viết tiếp, Truyện tranh, Codex"
                      >
                        📖 AI & Codex ▾
                      </button>
                      {isRightMenuOpen && (
                        <div className="absolute left-0 mt-2 min-w-52 whitespace-nowrap bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 p-1.5 space-y-1">
                          <button onClick={() => { setIsRightMenuOpen(false); handleToggleRightTab('summary'); }} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 ${isRightOpen && rightTab === 'summary' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-200 hover:bg-slate-800'}`}>
                            📑 Tóm tắt
                          </button>
                          <button onClick={() => { setIsRightMenuOpen(false); handleToggleRightTab('continue'); }} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 ${isRightOpen && rightTab === 'continue' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-200 hover:bg-slate-800'}`}>
                            ✍️ Viết tiếp
                          </button>
                          <button onClick={() => { setIsRightMenuOpen(false); handleToggleRightTab('comic'); }} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 ${isRightOpen && rightTab === 'comic' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-200 hover:bg-slate-800'}`}>
                            🎨 Truyện tranh
                          </button>
                          <button onClick={() => { setIsRightMenuOpen(false); handleToggleRightTab('codex'); }} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 ${isRightOpen && rightTab === 'codex' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-200 hover:bg-slate-800'}`}>
                            📜 Codex ({s?.codexEntries?.length || 0})
                          </button>
                          <button onClick={() => { setIsRightMenuOpen(false); handleToggleRightTab('plot-threads'); }} className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition flex items-center gap-2 ${isRightOpen && rightTab === 'plot-threads' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-200 hover:bg-slate-800'}`}>
                            🪡 Sổ Nợ Tình Tiết ({plotThreads.filter(t => t.status === 'OPEN').length})
                          </button>
                        </div>
                      )}
                    </div>

                  <span className="text-slate-400">Số từ: <strong className="text-white">{wordCount}</strong></span>
                  <span className={`border px-2.5 py-1 rounded-full font-medium ${
                    saveStatus.includes('Mất mạng') 
                      ? 'bg-amber-950 text-amber-300 border-amber-600 animate-pulse' 
                      : 'bg-emerald-950 text-emerald-400 border-emerald-800'
                  }`}>
                    {saveStatus}
                  </span>
                </div>
              </div>
              <div className="flex-1 p-8 min-h-0 flex flex-col overflow-hidden relative">
                {draftToast && (
                  <div className="absolute top-4 right-8 z-50 bg-amber-600 text-white px-4 py-2 rounded-xl shadow-xl font-medium text-sm flex items-center gap-2 animate-bounce">
                    ⚠️ {draftToast}
                  </div>
                )}
                <textarea
                  ref={editorTextAreaRef}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="Viết nội dung chương..."
                  style={{
                    fontFamily: "var(--font-lora), 'Times New Roman', serif",
                    fontSize: editorFontSize,
                    lineHeight: editorFontSize === '16px' ? '1.7' : editorFontSize === '18px' ? '1.8' : editorFontSize === '20px' ? '1.9' : '2.0',
                  }}
                  className="w-full flex-1 min-h-0 overflow-y-auto bg-transparent text-slate-100 focus:outline-none resize-none tracking-wide"
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">Chọn chương để viết</div>
          )}
        </div>

        {/* Cột phải: drawer/overlay trên màn hình hẹp (< md), cột drawer bên phải trên màn hình rộng (md/lg trở lên) */}
        {isRightOpen && (
          <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setIsRightOpen(false)} />
        )}
        <div className={`
          ${isRightOpen 
            ? 'fixed md:relative inset-y-0 right-0 z-50 w-72 sm:w-80 md:w-60 lg:w-[30%] shadow-2xl md:shadow-none translate-x-0' 
            : 'w-0 overflow-hidden p-0 border-0 translate-x-full md:translate-x-0'} 
          transition-all duration-200 bg-slate-900/95 md:bg-slate-900/60 border-l border-slate-800 flex flex-col overflow-hidden
        `}>
          <div className="flex border-b border-slate-800 bg-slate-950 shrink-0 items-center justify-between px-2">
            <div className="flex flex-1">
              <button onClick={() => setRightTab('summary')} className={`flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${rightTab === 'summary' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900' : 'text-slate-400'}`}>📑 Tóm Tắt</button>
              <button onClick={() => setRightTab('continue')} className={`flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${rightTab === 'continue' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900' : 'text-slate-400'}`}>✍️ Viết tiếp</button>
              <button onClick={() => setRightTab('comic')} className={`flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${rightTab === 'comic' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900' : 'text-slate-400'}`}>🎨 Truyện tranh</button>
              <button onClick={() => setRightTab('codex')} className={`flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${rightTab === 'codex' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900' : 'text-slate-400'}`}>📜 Codex ({s?.codexEntries?.length || 0})</button>
              <button onClick={() => setRightTab('plot-threads')} className={`flex-1 py-3 text-[11px] font-semibold text-center truncate px-1 ${rightTab === 'plot-threads' ? 'text-amber-400 border-b-2 border-amber-500 bg-slate-900' : 'text-slate-400'}`}>🪡 Sổ Nợ</button>
            </div>
            <button
              onClick={() => setIsRightOpen(false)}
              className="text-slate-400 hover:text-white px-2.5 py-1 text-sm font-bold"
              title="Đóng cột phải"
            >
              &times;
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {rightTab === 'summary' ? (
              activeCh ? (
                <div className="space-y-3 bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-white">Tóm Tắt: {activeCh.title}</h3>
                    <button
                      onClick={handleAiSummarizeChapter}
                      disabled={isAiLoading}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 shadow disabled:opacity-50"
                    >
                      {isAiLoading ? '🤖 Đang tóm tắt...' : '✨ AI Tóm tắt chương này'}
                    </button>
                  </div>
                  <textarea ref={summaryScrollRef} value={chapterSummary} onChange={e => setChapterSummary(e.target.value)} rows={6} className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500 resize-none leading-relaxed" />
                  <button onClick={saveSum} disabled={isAiLoading} className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold py-2 rounded-xl text-xs transition disabled:opacity-50">💾 Lưu Tóm Tắt</button>
                </div>
              ) : <div className="text-center py-10 text-slate-500 text-xs">Chưa chọn chương</div>
            ) : rightTab === 'plot-threads' ? (
              activeCh ? (
                <div className="space-y-4 bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">✍️ AI Viết tiếp mạch truyện</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    AI sẽ tự động đọc 800 chữ cuối chương, tóm tắt các tập trước, các chương trước và lọc thông tin Codex để viết tiếp mạch văn liền mạch.
                  </p>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Gợi ý cảnh tiếp theo (tùy chọn)</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Nhân vật A rút kiếm đối đầu với kẻ thù..."
                      value={aiInstruction}
                      onChange={(e) => setAiInstruction(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <button
                    onClick={handleAiContinue}
                    disabled={isAiContinueLoading}
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-xs transition shadow flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isAiContinueLoading ? '🤖 AI đang viết tiếp...' : '✨ Viết tiếp mạch truyện'}
                  </button>

                  {aiContinueResult && (
                    <div className="space-y-3 pt-3 border-t border-slate-800">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-amber-400">📖 Đoạn AI vừa viết:</span>
                        <span className="text-[10px] text-slate-400">{aiContinueResult.split(/\s+/).length} từ</span>
                      </div>
                      <div ref={continueScrollRef} className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-serif leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap">
                        {aiContinueResult}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={handleInsertAiContent}
                          disabled={isAiContinueLoading}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-xl text-xs transition shadow disabled:opacity-50"
                        >
                          📥 Chèn vào bản thảo
                        </button>
                        <button
                          onClick={handleAiContinue}
                          disabled={isAiContinueLoading}
                          className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2 rounded-xl text-xs transition border border-slate-700 disabled:opacity-50"
                        >
                          🔄 Viết lại
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : <div className="text-center py-10 text-slate-500 text-xs">Chưa chọn chương</div>
            ) : rightTab === 'comic' ? (
              activeCh ? (
                <div className="space-y-4 bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">🎨 Chuyển cảnh sang Truyện tranh</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    AI sẽ chuyển đoạn văn đang bôi đen trong khung soạn thảo (hoặc đoạn cuối/toàn bộ chương nếu không bôi đen) thành danh sách phân cảnh truyện tranh chi tiết.
                  </p>
                  <button
                    onClick={handleGenerateComicScript}
                    disabled={isComicLoading}
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-xs transition shadow flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isComicLoading ? '🤖 AI đang tạo phân cảnh...' : '✨ Tạo phân cảnh truyện tranh'}
                  </button>

                  {comicScriptResult && (
                    <div className="space-y-3 pt-3 border-t border-slate-800">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-amber-400">📖 Phân cảnh truyện tranh:</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(comicScriptResult);
                            alert('Đã sao chép kịch bản truyện tranh vào clipboard!');
                          }}
                          disabled={isComicLoading}
                          className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2 py-1 rounded font-medium disabled:opacity-50"
                        >
                          📋 Sao chép
                        </button>
                      </div>
                      <div ref={comicScrollRef} className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-serif leading-relaxed max-h-80 overflow-y-auto whitespace-pre-wrap">
                        {comicScriptResult}
                      </div>
                    </div>
                  )}
                </div>
              ) : <div className="text-center py-10 text-slate-500 text-xs">Chưa chọn chương</div>

            ) : (
              <div className="space-y-4">
                <AnchorAuditBox
  seriesId={s.id}
  chapterId={activeCh?.id}
  chapterMeta={activeCh}
  draftText={activeCh?.content || ''}
  getAiHeaders={buildAiHeaders}
  onMetaSaved={(updated: any) => {
  setActiveCh((prev: any) => (prev ? { ...prev, ...updated } : prev));
}}
/>
                { /* AI Kiểm tra nhất quán chương hiện tại */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold text-white uppercase">🔍 Kiểm tra nhất quán AI</h3>
                    <button
                      onClick={handleRunConsistencyCheck}
                      disabled={isCheckingConsistency}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl transition shadow disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {isCheckingConsistency ? '🤖 Đang kiểm tra...' : '✨ Kiểm tra chương'}
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    AI rà soát nội dung chương hiện tại với dữ liệu Codex để phát hiện mâu thuẫn hoặc gợi ý cập nhật/thêm mới mục bách khoa.
                  </p>

                  {consistencyResult && (
                    <div className="space-y-4 pt-3 border-t border-slate-800">
                      {/* Nhóm 1: Điểm mâu thuẫn */}
                      <div className="space-y-2">
                        <span className="text-[11px] font-bold text-rose-400 flex items-center gap-1">
                          ⚠️ Điểm mâu thuẫn / lệch lạc ({consistencyResult.contradictions.length}):
                        </span>
                        {consistencyResult.contradictions.length === 0 ? (
                          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-emerald-400 font-medium">
                            ✓ Không phát hiện mâu thuẫn nào với dữ liệu Codex.
                          </div>
                        ) : (
                          consistencyResult.contradictions.map((item, idx) => (
                            <div key={idx} className="bg-slate-900 border border-rose-900/50 rounded-xl p-3 space-y-1">
                              <span className="text-xs font-bold text-rose-300">{item.title}</span>
                              <p className="text-xs text-slate-300 font-serif leading-relaxed">{item.description}</p>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Nhóm 2: Gợi ý thêm/cập nhật Codex */}
                      <div className="space-y-2">
                        <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                          💡 Gợi ý mục / cập nhật Codex ({consistencyResult.suggestions.length}):
                        </span>
                        {consistencyResult.suggestions.length === 0 ? (
                          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-400 font-medium">
                            Không có đề xuất mục mới hay cập nhật trạng thái trong chương này.
                          </div>
                        ) : (
                          consistencyResult.suggestions.map((item, idx) => (
                            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
                              <div className="flex justify-between items-center gap-2">
                                <span className="text-[10px] uppercase font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">{item.category || 'CHARACTER'}</span>
                                <button
                                  onClick={() => handleAddConsistencySuggestion(item, idx)}
                                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-lg text-xs transition shadow"
                                >
                                  + Thêm vào Codex
                                </button>
                              </div>
                              <input
                                type="text"
                                value={item.name}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setConsistencyResult((prev) => {
                                    if (!prev) return null;
                                    const nextSug = [...prev.suggestions];
                                    nextSug[idx] = { ...nextSug[idx], name: val };
                                    return { ...prev, suggestions: nextSug };
                                  });
                                }}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white font-bold mb-1"
                              />
                              <textarea
                                value={item.description || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setConsistencyResult((prev) => {
                                    if (!prev) return null;
                                    const nextSug = [...prev.suggestions];
                                    nextSug[idx] = { ...nextSug[idx], description: val };
                                    return { ...prev, suggestions: nextSug };
                                  });
                                }}
                                rows={2}
                                placeholder="Mô tả..."
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-300 resize-none mb-1"
                              />
                              {item.statusNote && (
                                <input
                                  type="text"
                                  value={item.statusNote}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setConsistencyResult((prev) => {
                                      if (!prev) return null;
                                      const nextSug = [...prev.suggestions];
                                      nextSug[idx] = { ...nextSug[idx], statusNote: val };
                                      return { ...prev, suggestions: nextSug };
                                    });
                                  }}
                                  placeholder="Trạng thái..."
                                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-300"
                                />
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* AI Gợi ý Codex từ chương hiện tại */}
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-bold text-white uppercase">✨ Gợi ý từ chương hiện tại</h3>
                    <button
                      onClick={handleExtractCodexSuggestions}
                      disabled={isExtractingCodex}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl transition shadow disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {isExtractingCodex ? '🤖 Đang quét...' : '✨ Gợi ý từ chương'}
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    AI sẽ đọc chương hiện tại và đề xuất các mục nổi bật (nhân vật, sự kiện, địa danh, quy tắc) chưa có trong Codex để bạn duyệt nhanh.
                  </p>

                  {extractedCodexSuggestions.length > 0 && (
                    <div className="space-y-2.5 pt-2 border-t border-slate-800">
                      <span className="text-[11px] font-bold text-amber-400">Danh sách gợi ý ({extractedCodexSuggestions.length}):</span>
                      {extractedCodexSuggestions.map((item, idx) => (
                        <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-2">
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-[10px] uppercase font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">{item.category}</span>
                            <button
                              onClick={() => handleAddExtractedCodexEntry(item, idx)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1 rounded-lg text-xs transition shadow"
                            >
                              + Thêm vào Codex
                            </button>
                          </div>
                          <div>
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => {
                                const val = e.target.value;
                                setExtractedCodexSuggestions((prev) =>
                                  prev.map((el, i) => (i === idx ? { ...el, name: val } : el))
                                );
                              }}
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white font-bold mb-1"
                            />
                            <textarea
                              value={item.description || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setExtractedCodexSuggestions((prev) =>
                                  prev.map((el, i) => (i === idx ? { ...el, description: val } : el))
                                );
                              }}
                              rows={2}
                              placeholder="Mô tả..."
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-300 resize-none mb-1"
                            />
                            {item.pronounsRule && (
                              <input
                                type="text"
                                value={item.pronounsRule}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setExtractedCodexSuggestions((prev) =>
                                    prev.map((el, i) => (i === idx ? { ...el, pronounsRule: val } : el))
                                  );
                                }}
                                placeholder="Quy tắc xưng hô..."
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-300 mb-1"
                              />
                            )}
                            {item.statusNote && (
                              <input
                                type="text"
                                value={item.statusNote}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setExtractedCodexSuggestions((prev) =>
                                    prev.map((el, i) => (i === idx ? { ...el, statusNote: val } : el))
                                  );
                                }}
                                placeholder="Trạng thái..."
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-300"
                              />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <form onSubmit={saveCodex} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <h3 className="text-xs font-bold text-white uppercase flex justify-between">
                    <span>{editingCodexId ? 'Sửa Codex' : 'Thêm Codex'}</span>
                    {editingCodexId && <button type="button" onClick={() => { setEditingCodexId(null); setCName(''); setCAliases(''); setCDesc(''); setCPronouns(''); setCStatus(''); }} className="text-[10px] text-slate-400 underline">Hủy</button>}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <select value={cCat} onChange={e => setCCat(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-2 py-1.5 text-xs text-white">
                      <option value="CHARACTER">Nhân vật</option>
                      <option value="LOCATION">Địa điểm</option>
                      <option value="ITEM">Vật phẩm</option>
                      <option value="RULE">Quy tắc</option>
                    </select>
                    <input type="text" placeholder="Tên *" value={cName} onChange={e => setCName(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-2 py-1.5 text-xs text-white" />
                  </div>
                  <input type="text" placeholder="Bí danh (Aliases)" value={cAliases} onChange={e => setCAliases(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white" />
                  <textarea placeholder="Mô tả..." value={cDesc} onChange={e => setCDesc(e.target.value)} rows={2} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white resize-none" />
                  <input type="text" placeholder="Quy tắc xưng hô (Pronouns Rule)" value={cPronouns} onChange={e => setCPronouns(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white" />
                  <input type="text" placeholder="Trạng thái hiện tại (Status Note)" value={cStatus} onChange={e => setCStatus(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white" />

                  <div className="space-y-1.5 pt-1">
                    <label className="text-[11px] font-semibold text-slate-300">Ảnh đại diện (Avatar, &lt;= 2MB)</label>
                    <div className="flex items-center gap-2">
                      <input
                        ref={codexAvatarInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarUpload}
                      />
                      <button
                        type="button"
                        onClick={() => codexAvatarInputRef.current?.click()}
                        disabled={isUploadingAvatar}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-xl text-xs font-medium transition disabled:opacity-50"
                      >
                        {isUploadingAvatar ? '⏳ Đang tải ảnh...' : '📷 Chọn ảnh đại diện'}
                      </button>
                      {cAvatarUrl && (
                        <div className="flex items-center gap-2">
                          <img src={cAvatarUrl} alt="Avatar preview" className="w-8 h-8 rounded-full object-cover border border-slate-700" />
                          <button type="button" onClick={() => setCAvatarUrl('')} className="text-[10px] text-red-400 hover:underline">Xóa</button>
                        </div>
                      )}
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-amber-500 text-slate-950 font-semibold py-2 rounded-xl text-xs">{editingCodexId ? 'Cập Nhật' : 'Thêm Vào Sổ Tay'}</button>
                </form>

                <div className="space-y-3">
                  {s.codexEntries.map((c: any) => (
                    <div key={c.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">{c.category}</span>
                        <div className="flex gap-2">
                          <button onClick={() => { setEditingCodexId(c.id); setCCat(c.category); setCName(c.name); setCAliases(c.aliases || ''); setCDesc(c.description || ''); setCPronouns(c.pronounsRule || ''); setCStatus(c.statusNote || ''); setCAvatarUrl(c.avatarUrl || ''); }} className="text-[10px] text-slate-400">✏️</button>
                          <button onClick={async () => { if(confirm('Xóa?')) { await fetch(`/api/codex?id=${c.id}`, {method:'DELETE'}); load(); }}} className="text-[10px] text-red-400">🗑️</button>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {c.avatarUrl && (
                          <img src={c.avatarUrl} alt={c.name} className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0 shadow" />
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-bold text-white truncate">{c.name} {c.aliases && <span className="text-amber-400/80 font-normal text-xs">({c.aliases})</span>}</h4>
                        </div>
                      </div>
                      {c.description && <p className="text-xs text-slate-300 line-clamp-3">{c.description}</p>}
                      <div className="text-[11px] text-slate-400 space-y-0.5 pt-1 border-t border-slate-800">
                        {c.pronounsRule && <div>💬 Xưng hô: <span className="text-slate-300">{c.pronounsRule}</span></div>}
                        {c.statusNote && <div>📌 Trạng thái: <span className="text-slate-300">{c.statusNote}</span></div>}
                      </div>
                      {/* Mốc biến cố theo chương (Dòng thời gian tối giản) */}
                      <CodexTimelineBox codexEntryId={c.id} seriesChapters={seriesChaptersList} />

                      {/* 2. Backlinks tự động: "Xuất hiện trong bản thảo (N chương)" */}
                      {(() => {
                        const links = codexBacklinksMap.get(c.id) || [];
                        return (
                          <div className="pt-2 mt-2 border-t border-slate-800/80">
                            <button
                              type="button"
                              onClick={() => setSelectedCodexForBacklinks({ entry: c, links })}
                              className="w-full text-left bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-xl p-2 transition flex items-center justify-between text-xs group"
                            >
                              <span className="font-semibold text-amber-400/90 group-hover:text-amber-300 flex items-center gap-1.5">
                                🔗 Xuất hiện trong bản thảo ({links.length} chương)
                              </span>
                              <span className="text-[10px] text-slate-400 group-hover:underline">Xem tất cả &rarr;</span>
                            </button>
                            {links.length > 0 && (
                              <div className="mt-2 space-y-1.5 max-h-36 overflow-y-auto pr-1">
                                {links.slice(0, 3).map((l, idx) => (
                                  <div
                                    key={idx}
                                    onClick={() => {
                                      selectCh(l.chapter);
                                      setIsRightOpen(false);
                                    }}
                                    className="bg-slate-900 hover:bg-slate-855 border border-slate-800 hover:border-amber-500/30 rounded-lg p-2 text-xs cursor-pointer transition space-y-0.5"
                                    title="Bấm để chuyển tới chương này"
                                  >
                                    <div className="text-[10px] font-bold text-amber-400/90 truncate">
                                      {l.bookTitle} &rsaquo; {l.chapter.title}
                                    </div>
                                    <p className="text-[11px] text-slate-300 italic line-clamp-1">
                                      &ldquo;{l.snippet}&rdquo;
                                    </p>
                                  </div>
                                ))}
                                {links.length > 3 && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCodexForBacklinks({ entry: c, links })}
                                    className="w-full text-center text-[10px] text-slate-400 hover:text-amber-400 py-1"
                                  >
                                    + Xem thêm {links.length - 3} chương khác...
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  ))}
                </div>
      {/* 2 Modals / Dialogs phụ trợ: Chi tiết Backlinks, v.v. */}
      {/* 1. Modal Chi tiết Backlinks của 1 mục Codex */}
      <CodexDetailModal
        selectedCodex={selectedCodexForBacklinks}
        onClose={() => setSelectedCodexForBacklinks(null)}
        onSelectChapter={(ch) => {
          selectCh(ch);
          setIsRightOpen(false);
        }}
      />




              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
