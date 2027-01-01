'use client';
import WorkspaceModals from "@/components/workspace/WorkspaceModals";
import RightSidebarPanel, { type RightTabKey } from '@/components/workspace/RightSidebarPanel';
import { useMemo } from 'react';

import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import mammoth from 'mammoth';
import { loadResumePoint, saveResumePoint, loadCollapsedBookIds, saveCollapsedBookIds, saveLastActiveSeriesId } from '@/lib/editorPrefs';
import { normalizeVietnameseText } from '@/lib/vietnamese-clean';
import { SeriesPublicToggle, ChapterPublicToggle } from '@/components/workspace/PublicToggles';
import { removeVietnameseTonesAndLower, getSnippet, getSnippetAroundIndex, computeCodexBacklinks, filterCodexSuggestions } from '@/lib/codexHelpers';
import CodexDetailModal from '@/components/workspace/CodexDetailModal';
import CodexTimelineBox from '@/components/workspace/CodexTimelineBox';
import AnchorAuditBox from '@/components/workspace/AnchorAuditBox';
import ConsistencyCheckPanel from '@/components/workspace/ConsistencyCheckPanel';
import { buildAiHeaders } from '@/lib/aiClient';
import { useAutoSaveDraft } from '@/hooks/useAutoSaveDraft';
import LeftSidebarPanel from '@/components/workspace/LeftSidebarPanel';
import CenterEditorPanel from '@/components/workspace/CenterEditorPanel';
import ClientHeader from '@/components/ClientHeader';

export default function Workspace() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const [s, setS] = useState<any>(null);
  const [activeCh, setActiveCh] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [chapterSummary, setChapterSummary] = useState('');
  const [saveStatus, setSaveStatus] = useState<string>('Đã lưu');
  const isOfflineSave = saveStatus.includes('Mất mạng');
  
  const [isLeftOpen, setIsLeftOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1024 : true));
  const [isRightOpen, setIsRightOpen] = useState(false);
  const [collapsedBookIds, setCollapsedBookIds] = useState<Record<string, boolean>>(() => {
    if (id) {
      return loadCollapsedBookIds(String(id)) || {};
    }
    return {};
  });

  useEffect(() => {
    if (!id || !s || !s.books) return;
    const seriesId = String(id);
    const saved = loadCollapsedBookIds(seriesId) || {};
    const nextCollapsed: Record<string, boolean> = { ...saved };

    for (const b of s.books) {
      if (nextCollapsed[b.id] === undefined) {
        if (activeCh) {
          const hasActive = b.chapters?.some((ch: any) => ch.id === activeCh.id);
          nextCollapsed[b.id] = !hasActive;
        } else {
          const idx = s.books.indexOf(b);
          nextCollapsed[b.id] = idx !== 0;
        }
      }
    }
    setCollapsedBookIds(nextCollapsed);
  }, [s, activeCh, id]);

  const handleToggleBookCollapse = (bookId: string) => {
    setCollapsedBookIds((prev) => {
      const next = {
        ...prev,
        [bookId]: !prev[bookId],
      };
      if (id) {
        saveCollapsedBookIds(String(id), next);
      }
      return next;
    });
  };

  useEffect(() => {
    if (activeCh && id) {
      const sId = String(id);
      saveResumePoint({
        seriesId: sId,
        bookId: activeCh.bookId,
        chapterId: activeCh.id,
      });
      saveLastActiveSeriesId(sId);
    }
  }, [activeCh, id]);

  // 4 dropdown groups state for center toolbar & click outside handler
  const [isGroup1Open, setIsGroup1Open] = useState(false);
  const [isGroup2Open, setIsGroup2Open] = useState(false);
  const [isFontSizeMenuOpen, setIsFontSizeMenuOpen] = useState(false);
  const [isAiMenuOpen, setIsAiMenuOpen] = useState(false);
  const [isStoryToolsMenuOpen, setIsStoryToolsMenuOpen] = useState(false);

  const group1Ref = useRef<HTMLDivElement | null>(null);
  const group2Ref = useRef<HTMLDivElement | null>(null);
  const fontSizeMenuRef = useRef<HTMLDivElement | null>(null);
  const aiMenuRef = useRef<HTMLDivElement | null>(null);
  const storyToolsMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (group1Ref.current && !group1Ref.current.contains(event.target as Node)) {
        setIsGroup1Open(false);
      }
      if (group2Ref.current && !group2Ref.current.contains(event.target as Node)) {
        setIsGroup2Open(false);
      }
      if (fontSizeMenuRef.current && !fontSizeMenuRef.current.contains(event.target as Node)) {
        setIsFontSizeMenuOpen(false);
      }
      if (aiMenuRef.current && !aiMenuRef.current.contains(event.target as Node)) {
        setIsAiMenuOpen(false);
      }
      if (storyToolsMenuRef.current && !storyToolsMenuRef.current.contains(event.target as Node)) {
        setIsStoryToolsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    const handleToggleLeftEvent = () => setIsLeftOpen((prev) => !prev);
    window.addEventListener('vietruyenam_toggle_left', handleToggleLeftEvent);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('vietruyenam_toggle_left', handleToggleLeftEvent);
    };
  }, []);

  const handleToggleRightTab = (tab: RightTabKey) => {
    if (isRightOpen && rightTab === tab) {
      setIsRightOpen(false);
    } else {
      setRightTab(tab);
      setIsRightOpen(true);
    }
  };
  
  const [rightTab, setRightTab] = useState<RightTabKey>('summary');
  const [anchorEvents, setAnchorEvents] = useState<any[]>([]);
  const [aiRateWarning, setAiRateWarning] = useState<boolean>(false);
  const [aiQuotaError, setAiQuotaError] = useState<string | null>(null);
  const onClearAiQuotaError = () => setAiQuotaError(null);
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
  // Toast notification state for PRO upgrade & general notices
  const [proToastData, setProToastData] = useState<{ message: string; upgradeUrl: string } | null>(null);
  const proToastTimerRef = useRef<any>(null);

  useEffect(() => {
    const handleProToastEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ message: string; upgradeUrl: string }>;
      if (customEvent.detail) {
        setProToastData(customEvent.detail);
        if (proToastTimerRef.current) clearTimeout(proToastTimerRef.current);
        proToastTimerRef.current = setTimeout(() => setProToastData(null), 6000);
      }
    };
    window.addEventListener('vietruyenam_toast', handleProToastEvent as EventListener);
    return () => {
      window.removeEventListener('vietruyenam_toast', handleProToastEvent as EventListener);
      if (proToastTimerRef.current) clearTimeout(proToastTimerRef.current);
    };
  }, []);
  // AI key missing banner / toast state
  const [aiKeyToast, setAiKeyToast] = useState<string | null>(null);
  const aiKeyToastTimerRef = useRef<any>(null);
  const showAiKeyToast = (msg: string) => {
    setAiKeyToast(msg);
    if (aiKeyToastTimerRef.current) clearTimeout(aiKeyToastTimerRef.current);
    aiKeyToastTimerRef.current = setTimeout(() => setAiKeyToast(null), 5000);
  };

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
const [isEditingSeriesTitle, setIsEditingSeriesTitle] = useState(false);
const [seriesTitleDraft, setSeriesTitleDraft] = useState('');
const [isSavingSeriesTitle, setIsSavingSeriesTitle] = useState(false);

const handleStartRenameSeries = () => {
  setSeriesTitleDraft(s?.title || '');
  setIsEditingSeriesTitle(true);
};

const handleSaveSeriesTitle = async () => {
  const nextTitle = seriesTitleDraft.trim();
  if (!nextTitle || nextTitle === s?.title) {
    setIsEditingSeriesTitle(false);
    return;
  }

  setIsSavingSeriesTitle(true);
  try {
    const res = await fetch(`/api/series/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: nextTitle }),
    });
    if (!res.ok) {
      setIsEditingSeriesTitle(false);
      return;
    }
    setS((prev: any) => (prev ? { ...prev, title: nextTitle } : prev));
    setIsEditingSeriesTitle(false);
  } catch (err) {
    console.error('Failed to rename series:', err);
  } finally {
    setIsSavingSeriesTitle(false);
  }
};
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
        setPlotThreads(prev => [created, ...prev]);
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
        setPlotThreads(prev => prev.map(t => t.id === threadId ? updated : t));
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
        setPlotThreads(prev => prev.filter(t => t.id !== threadId));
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

  const buildAiHeaders = () => {
    const config = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('vietruyenam_ai_config') || '{}') : {};
    const legacyKey = typeof window !== 'undefined' ? localStorage.getItem('vietruyenam_gemini_key') || '' : '';
    const provider = (config.provider || 'gemini').trim().toLowerCase();
    const apiKeyVal = (provider === 'openai' ? config.openaiKey : (config.geminiKey || legacyKey)).trim() || apiKey.trim();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-ai-provider': provider,
    };

    if (provider === 'openai') {
      headers['x-ai-key'] = apiKeyVal;
      headers['x-ai-base-url'] = (config.openaiBaseUrl || 'https://api.openai.com/v1').trim();
      headers['x-ai-model'] = (config.openaiModel || '').trim();
    } else {
      headers['x-ai-key'] = apiKeyVal;
      headers['x-gemini-key'] = apiKeyVal;
    }
    return headers;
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

  const activeChIdRef = useRef<string | null>(activeCh?.id ?? null);
  activeChIdRef.current = activeCh?.id ?? null;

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
    const headers = buildAiHeaders();
    if (!headers['x-ai-key'] && !apiKey.trim()) {
      showAiKeyToast('Chưa cấu hình AI API Key. Vui lòng nhập API Key ở phần Cài đặt AI.');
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
        headers,
        body: JSON.stringify({
          text: translateSourceText,
          direction: translateDirection,
          glossaryNames,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        setAiQuotaError(data?.message || 'Bạn đã vượt quá hạn mức gọi AI hoặc chạm giới hạn tốc độ (429).');
        return;
      }
      if (!res.ok) {
        alert(data.error || 'Lỗi khi gọi AI dịch thuật.');
        return;
      }

      if (data?.rateLimitWarning) {
        setAiRateWarning(true);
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
    
    const targetBookId = searchParams.get('book');
    const targetChapterId = searchParams.get('chapter');
    let selectedCh: any = null;

    if (data.books && data.books.length > 0) {
      if (targetChapterId) {
        for (const b of data.books) {
          const found = b.chapters?.find((ch: any) => ch.id === targetChapterId);
          if (found) {
            selectedCh = found;
            break;
          }
        }
      }

      if (!selectedCh && targetBookId) {
        const targetBook = data.books.find((b: any) => b.id === targetBookId);
        if (targetBook && targetBook.chapters && targetBook.chapters.length > 0) {
          selectedCh = targetBook.chapters[0];
        }
      }

      if (!selectedCh && !activeCh) {
        const firstBookWithChapter = data.books.find((b: any) => b.chapters && b.chapters.length > 0);
        if (firstBookWithChapter && firstBookWithChapter.chapters[0]) {
          selectedCh = firstBookWithChapter.chapters[0];
        }
      }

      if (selectedCh) {
        setActiveCh(selectedCh);
        setTitle(selectedCh.title);
        setContent(selectedCh.content || '');
        setChapterSummary(selectedCh.summary || '');
      }
    }

    if (id) {
      try {
        const anchorRes = await fetch(`/api/series/${id}/anchor-events`);
        if (anchorRes.ok) {
          const anchorData = await anchorRes.json();
          setAnchorEvents(Array.isArray(anchorData) ? anchorData : []);
        } else {
          setAnchorEvents([]);
        }
      } catch (err) {
        console.error('Failed to fetch anchor events:', err);
        setAnchorEvents([]);
      }
    }
  };

  useEffect(() => {
    if (!s || !s.books) return;
    const targetBookId = searchParams.get('book');
    const targetChapterId = searchParams.get('chapter');

    if (targetChapterId) {
      for (const b of s.books) {
        const found = b.chapters?.find((ch: any) => ch.id === targetChapterId);
        if (found && (!activeCh || activeCh.id !== found.id)) {
          setActiveCh(found);
          setTitle(found.title);
          setContent(found.content || '');
          setChapterSummary(found.summary || '');
          break;
        }
      }
    } else if (targetBookId && !activeCh) {
      const targetBook = s.books.find((b: any) => b.id === targetBookId);
      if (targetBook && targetBook.chapters && targetBook.chapters.length > 0) {
        const firstCh = targetBook.chapters[0];
        setActiveCh(firstCh);
        setTitle(firstCh.title);
        setContent(firstCh.content || '');
        setChapterSummary(firstCh.summary || '');
      }
    }
  }, [s, searchParams]);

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

 const { selectCh, hasConflict, conflictData, resolveConflict } = useAutoSaveDraft({
    activeCh,
    title,
    content,
    setTitle,
    setContent,
    setSaveStatus,
    setDraftToast: (msg: string | null) => {
      if (msg) {
        window.dispatchEvent(new CustomEvent('vietruyenam_toast', { detail: { message: msg } }));
      }
    },
    setChapterSummary,
    seriesId: String(id ?? s?.id ?? ''),
    trackStat,
  });

  const aiAbortControllerRef = useRef<AbortController | null>(null);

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
    const targetChId = activeCh.id;
    const headers = buildAiHeaders();
    if (!headers['x-ai-key'] && !apiKey.trim()) {
      showAiKeyToast('Chưa cấu hình AI API Key. Vui lòng nhập API Key ở phần Cài đặt AI.');
      setIsAiModalOpen(true);
      return;
    }
    if (!content.trim() || content.trim().length < 10) {
      alert('Nội dung chương quá ngắn để tóm tắt.');
      return;
    }

    if (aiAbortControllerRef.current) {
      aiAbortControllerRef.current.abort();
    }
    const controller = new AbortController();
    aiAbortControllerRef.current = controller;

    setIsAiLoading(true);
    setChapterSummary('');
    try {
      const codexNames = s?.codexEntries ? s.codexEntries.map((c: any) => c.name) : [];
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          mode: 'chapter',
          text: content,
          codexNames,
        }),
        signal: controller.signal,
      });

      if (controller.signal.aborted || activeChIdRef.current !== targetChId) return;

      if (res.status === 429) {
        const data = await res.json().catch(() => ({}));
        setAiQuotaError(data?.message || 'Bạn đã vượt quá hạn mức gọi AI hoặc chạm giới hạn tốc độ (429).');
        setIsAiLoading(false);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || 'Lỗi khi gọi AI tóm tắt chương.');
        setIsAiLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = '';
      let accumulated = '';

      const consumeSseLine = (rawLine: string) => {
        if (controller.signal.aborted || activeChIdRef.current !== targetChId) return;
        const line = rawLine.trim();
        if (!line) return;
        if (line.startsWith('data:')) {
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') return;
          try {
            const parsed = JSON.parse(payload);
            if (typeof parsed?.text === 'string') {
              accumulated += parsed.text;
            }
          } catch {
            // Bỏ qua chunk JSON chưa đủ dòng
          }
          return;
        }
        accumulated += rawLine + '\n';
      };

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done || controller.signal.aborted || activeChIdRef.current !== targetChId) break;
          sseBuffer += decoder.decode(value, { stream: true });
          const lines = sseBuffer.split('\n');
          sseBuffer = lines.pop() ?? '';
          for (const line of lines) {
            consumeSseLine(line);
          }
          if (controller.signal.aborted || activeChIdRef.current !== targetChId) return;
          setChapterSummary(accumulated);
          if (summaryScrollRef.current) {
            summaryScrollRef.current.scrollTop = summaryScrollRef.current.scrollHeight;
          }
        }
      }

      if (controller.signal.aborted || activeChIdRef.current !== targetChId) return;

      if (sseBuffer.trim()) {
        consumeSseLine(sseBuffer);
      }

      const finalSummary = accumulated.trim();
      if (controller.signal.aborted || activeChIdRef.current !== targetChId) return;

      setChapterSummary(finalSummary);
      await fetch('/api/chapters', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: targetChId, summary: finalSummary }),
      });
      if (controller.signal.aborted || activeChIdRef.current !== targetChId) return;
      load();
      trackStat({ aiUsageDelta: 1 });
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      console.error(err);
      alert('Lỗi kết nối khi gọi AI tóm tắt.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAiSummarizeBook = async (book: any) => {
    const headers = buildAiHeaders();
    if (!headers['x-ai-key'] && !apiKey.trim()) {
      showAiKeyToast('Chưa cấu hình AI API Key. Vui lòng nhập API Key ở phần Cài đặt AI.');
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
        headers,
        body: JSON.stringify({
          mode: 'book',
          text: combinedSummaries,
          codexNames: [],
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        setAiQuotaError(data?.message || 'Bạn đã vượt quá hạn mức gọi AI hoặc chạm giới hạn tốc độ (429).');
        setAiBookLoadingId(null);
        return;
      }
      if (!res.ok) {
        alert(data.error || 'Lỗi khi gọi AI gộp tóm tắt tập.');
        setAiBookLoadingId(null);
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
    const headers = buildAiHeaders();
    if (!headers['x-ai-key'] && !apiKey.trim()) {
      showAiKeyToast('Chưa cấu hình AI API Key. Vui lòng nhập API Key ở phần Cài đặt AI.');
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
        headers,
        body: JSON.stringify({
          recentText,
          instruction,
          previousBookSummaries,
          recentChapterSummaries,
          relevantCodex,
        }),
      });

      if (res.status === 429) {
        const data = await res.json().catch(() => ({}));
        setAiQuotaError(data?.message || 'Bạn đã vượt quá hạn mức gọi AI hoặc chạm giới hạn tốc độ (429).');
        setIsAiContinueLoading(false);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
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
    const headers = buildAiHeaders();
    if (!headers['x-ai-key'] && !apiKey.trim()) {
      showAiKeyToast('Chưa cấu hình AI API Key. Vui lòng nhập API Key ở phần Cài đặt AI.');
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
        headers,
        body: JSON.stringify({
          sceneText,
          codexSummary,
        }),
      });

      if (res.status === 429) {
        const data = await res.json().catch(() => ({}));
        setAiQuotaError(data?.message || 'Bạn đã vượt quá hạn mức gọi AI hoặc chạm giới hạn tốc độ (429).');
        setIsComicLoading(false);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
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

  const books = s?.books || [];
  const totalBooks = books.length;
  const totalChapters = books.reduce(
    (acc: number, b: any) => acc + (b.chapters?.length || 0),
    0
  );
  const isSingleChapterEmpty =
    totalBooks === 1 && totalChapters === 1 && (!content || !content.trim());
  const showImportHint = isSingleChapterEmpty && !dismissedImportHint && !isGroup1Open;
  const [workspaceHeaderHidden, setWorkspaceHeaderHidden] = useState(false);

  useEffect(() => {
    const onHeaderVis = (e: Event) => {
      const custom = e as CustomEvent<{ hidden?: boolean }>;
      if (typeof custom.detail?.hidden === 'boolean') {
        setWorkspaceHeaderHidden(custom.detail.hidden);
      }
    };
    window.addEventListener('vietruyenam_header_visibility', onHeaderVis);
    return () => window.removeEventListener('vietruyenam_header_visibility', onHeaderVis);
  }, []);

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900 font-sans min-w-0">
      <div
        className={`grid transition-[grid-template-rows] duration-200 ease-out shrink-0 ${
          workspaceHeaderHidden ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'
        }`}
      >
        <div className="overflow-hidden">
          <ClientHeader
            user={s?.user}
            onToggleLeftSidebar={() => setIsLeftOpen((v) => !v)}
            seriesTitle={s?.title}
            chapterTitle={activeCh ? title : undefined}
            onChangeChapterTitle={activeCh ? setTitle : undefined}
          />
        </div>
      </div>
      {/* AI Settings Modal */}
      
      <WorkspaceModals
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
    <div className="flex-1 min-h-0 flex relative overflow-hidden">
        <LeftSidebarPanel
          seriesId={String(id ?? s?.id ?? '')}
          series={s}
          activeChapter={activeCh}
          content={content}
          isLeftOpen={isLeftOpen}
          onCollapseLeft={() => setIsLeftOpen(false)}
          collapsedBookIds={collapsedBookIds}
          onToggleBookCollapse={handleToggleBookCollapse}
          onReloadSeries={load}
          quickQuery={quickQuery}
          onChangeQuickQuery={setQuickQuery}
          searchResults={searchResults}
          onSelectRightTab={setRightTab}
          onHighlightCodex={setHighlightCodexId}
          saveStatus={saveStatus}
          isOfflineSave={isOfflineSave}
          mobileToolbarActions={
            <div className="flex flex-col gap-1.5 py-1">
              <button
                type="button"
                onClick={() => {
                  if (fileInputRef.current) fileInputRef.current.click();
                }}
                className="w-full text-left bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 px-2.5 py-1.5 rounded-xl text-xs font-medium transition"
              >
                📥 Nhập file / Nhiều file
              </button>
              <button
                type="button"
                onClick={handleNormalizeContent}
                className="w-full text-left bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-800 px-2.5 py-1.5 rounded-xl text-xs font-medium transition"
              >
                ✨ Xử lý văn bản
              </button>
              <button
                type="button"
                onClick={() => setIsFontSizeMenuOpen((v) => !v)}
                className="w-full text-left bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 px-2.5 py-1.5 rounded-xl text-xs font-medium transition"
              >
                Aa Cỡ chữ ({editorFontSize})
              </button>
              <button
                type="button"
                onClick={() => handleToggleRightTab('continue')}
                className="w-full text-left bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-800 px-2.5 py-1.5 rounded-xl text-xs font-medium transition"
              >
                ⚡ Tác vụ AI
              </button>
              <button
                type="button"
                onClick={() => handleToggleRightTab('codex')}
                className="w-full text-left bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-800 px-2.5 py-1.5 rounded-xl text-xs font-medium transition"
              >
                📜 Dữ liệu truyện ({s?.codexEntries?.length || 0})
              </button>
            </div>
          }
          onSelectChapter={selectCh}
          bookTitle={bTitle}
          onChangeBookTitle={setBTitle}
          onAddBook={addB}
          aiBookLoadingId={aiBookLoadingId}
          onAiSummarizeBook={handleAiSummarizeBook}
          editingBookId={editingBookId}
          onStartEditBookSummary={(b) => {
            setEditingBookId(b.id);
            setBookSummaryText(b.summary || '');
          }}
          onCancelEditBookSummary={() => setEditingBookId(null)}
          bookSummaryText={bookSummaryText}
          onChangeBookSummaryText={setBookSummaryText}
          onSaveBookSummary={async (bookId, summary) => {
            await fetch('/api/books', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: bookId, summary }),
            });
            setEditingBookId(null);
            await load();
          }}
          onDeleteBook={async (bookId) => {
            if (confirm('Xóa tập?')) {
              await fetch(`/api/books?id=${bookId}`, { method: 'DELETE' });
              await load();
            }
          }}
          targetBookId={targetB}
          onToggleTargetBook={(bookId) => setTargetB(targetB === bookId ? '' : bookId)}
          chapterTitle={cTitle}
          onChangeChapterTitle={setCTitle}
          onAddChapter={addC}
          onDeleteChapter={async (chapterId) => {
            if (confirm('Xóa chương?')) {
              await fetch(`/api/chapters?id=${chapterId}`, { method: 'DELETE' });
              await load();
            }
          }}
        />
        
        {aiKeyToast && (
          <div className="absolute top-16 right-8 z-50 bg-amber-600 text-white px-4 py-2.5 rounded-xl shadow-xl font-medium text-sm flex items-center gap-2 animate-bounce">
            ⚠️ {aiKeyToast}
          </div>
        )}

        {proToastData && (
          <div className="absolute top-16 right-8 z-50 bg-amber-600 border border-amber-500 text-white px-5 py-3 rounded-xl shadow-2xl font-medium text-sm flex items-center gap-3 animate-bounce">
            <span>⚠️ {proToastData.message}</span>
            <Link
              href={proToastData.upgradeUrl}
              className="bg-white text-amber-950 px-3 py-1 rounded-lg font-bold text-xs hover:bg-amber-100 transition shadow"
            >
              Nâng cấp ngay &rarr;
            </Link>
            <button
              onClick={() => setProToastData(null)}
              className="text-amber-200 hover:text-white font-bold px-1 text-base ml-1"
            >
              ×
            </button>
          </div>
        )}


        <CenterEditorPanel
          activeChapter={activeCh}
          seriesTitle={s?.title}
          onToggleLeft={() => setIsLeftOpen((v) => !v)}
          title={title}
          onChangeTitle={setTitle}
          content={content}
          onChangeContent={setContent}
          editorTextAreaRef={editorTextAreaRef}
          wordCount={wordCount}
          saveStatus={saveStatus}
          draftToast={null}
          fileInputRef={fileInputRef}
          multiFileInputRef={multiFileInputRef}
          group1Ref={group1Ref}
          isGroup1Open={isGroup1Open}
          onToggleGroup1={(nextState) => {
            setIsGroup1Open(nextState);
            if (nextState) {
              setDismissedImportHint(true);
              setIsGroup2Open(false);
              setIsFontSizeMenuOpen(false);
              setIsAiMenuOpen(false);
              setIsStoryToolsMenuOpen(false);
            }
          }}
          onCloseGroup1={() => setIsGroup1Open(false)}
          showImportHint={showImportHint}
          onDismissImportHint={() => setDismissedImportHint(true)}
          onFileChange={handleFileChange}
          onMultiFilesChange={handleMultiFilesChange}
          group2Ref={group2Ref}
          isGroup2Open={isGroup2Open}
          onToggleGroup2={(nextState) => {
            setIsGroup2Open(nextState);
            if (nextState) {
              setIsGroup1Open(false);
              setIsFontSizeMenuOpen(false);
              setIsAiMenuOpen(false);
              setIsStoryToolsMenuOpen(false);
            }
          }}
          onCloseGroup2={() => setIsGroup2Open(false)}
          onNormalizeContent={handleNormalizeContent}
          onOpenFindReplace={() => setIsFindReplaceOpen(true)}
          onOpenTranslateModal={handleOpenTranslateModal}
          fontSizeMenuRef={fontSizeMenuRef}
          isFontSizeMenuOpen={isFontSizeMenuOpen}
          onToggleFontSizeMenu={(nextState) => {
            setIsFontSizeMenuOpen(nextState);
            if (nextState) {
              setIsGroup1Open(false);
              setIsGroup2Open(false);
              setIsAiMenuOpen(false);
              setIsStoryToolsMenuOpen(false);
            }
          }}
          onCloseFontSizeMenu={() => setIsFontSizeMenuOpen(false)}
          editorFontSize={editorFontSize}
          onUpdateFontSize={handleUpdateFontSize}
          aiMenuRef={aiMenuRef}
          isAiMenuOpen={isAiMenuOpen}
          onToggleAiMenu={(nextState) => {
            setIsAiMenuOpen(nextState);
            if (nextState) {
              setIsGroup1Open(false);
              setIsGroup2Open(false);
              setIsFontSizeMenuOpen(false);
              setIsStoryToolsMenuOpen(false);
            }
          }}
          onCloseAiMenu={() => setIsAiMenuOpen(false)}
          storyToolsMenuRef={storyToolsMenuRef}
          isStoryToolsMenuOpen={isStoryToolsMenuOpen}
          onToggleStoryToolsMenu={(nextState) => {
            setIsStoryToolsMenuOpen(nextState);
            if (nextState) {
              setIsGroup1Open(false);
              setIsGroup2Open(false);
              setIsFontSizeMenuOpen(false);
              setIsAiMenuOpen(false);
            }
          }}
          onCloseStoryToolsMenu={() => setIsStoryToolsMenuOpen(false)}
          isRightOpen={isRightOpen}
          rightTab={rightTab}
          onToggleRightTab={handleToggleRightTab}
          codexCount={s?.codexEntries?.length || 0}
          openPlotThreadsCount={plotThreads.filter((t: any) => t.status === 'OPEN').length}
        />
{hasConflict && conflictData && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,520px)] rounded-xl border border-amber-500/40 bg-slate-900/95 p-4 text-slate-100 shadow-2xl backdrop-blur">
          <p className="text-sm font-semibold text-amber-400">
            Phát hiện xung đột bản nháp
          </p>
          <p className="mt-1 text-xs text-slate-300">
            Bản trên server mới hơn bản nháp lưu tạm trên máy
            {conflictData.serverChapter?.updatedAt
              ? ` (${new Date(conflictData.serverChapter.updatedAt).toLocaleString('vi-VN')})`
              : ''}.
            Bạn muốn giữ bản nào?
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => resolveConflict('server')}
              className="flex-1 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
            >
              Lấy bản Server
            </button>
            <button
              type="button"
              onClick={() => resolveConflict('local')}
              className="flex-1 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              Giữ bản trên máy
            </button>
          </div>
        </div>
      )}
        <RightSidebarPanel
  seriesId={String(id ?? s?.id ?? '')}
  series={s}
  activeChapter={activeCh}
  content={content}
  isRightOpen={isRightOpen}
  onCloseRight={() => setIsRightOpen(false)}
  rightTab={rightTab}
  onChangeRightTab={setRightTab}
  aiRateWarning={aiRateWarning}
  aiQuotaError={aiQuotaError}
  onClearAiQuotaError={onClearAiQuotaError}
  chapterSummary={chapterSummary}
  onChangeChapterSummary={setChapterSummary}
  isAiLoading={isAiLoading}
  onAiSummarizeChapter={handleAiSummarizeChapter}
  onSaveSummary={saveSum}
  summaryScrollRef={summaryScrollRef}
  aiInstruction={aiInstruction}
  onChangeAiInstruction={setAiInstruction}
  aiContinueResult={aiContinueResult}
  isAiContinueLoading={isAiContinueLoading}
  onAiContinue={handleAiContinue}
  onInsertAiContent={handleInsertAiContent}
  continueScrollRef={continueScrollRef}
  comicScriptResult={comicScriptResult}
  isComicLoading={isComicLoading}
  onGenerateComicScript={handleGenerateComicScript}
  comicScrollRef={comicScrollRef}
  apiKey={apiKey}
  getAiHeaders={buildAiHeaders}
  onOpenAiModal={() => setIsAiModalOpen(true)}
  onChapterMetaSaved={(updated: any) => {
    setActiveCh((prev: any) => (prev ? { ...prev, ...updated } : prev));
  }}
  onTrackStat={trackStat}
  onReloadSeries={load}
  editingCodexId={editingCodexId}
  onCancelEditCodex={() => {
    setEditingCodexId(null);
    setCName('');
    setCAliases('');
    setCDesc('');
    setCPronouns('');
    setCStatus('');
  }}
  cCat={cCat}
  onChangeCCat={setCCat}
  cName={cName}
  onChangeCName={setCName}
  cAliases={cAliases}
  onChangeCAliases={setCAliases}
  cDesc={cDesc}
  onChangeCDesc={setCDesc}
  cPronouns={cPronouns}
  onChangeCPronouns={setCPronouns}
  cStatus={cStatus}
  onChangeCStatus={setCStatus}
  cAvatarUrl={cAvatarUrl}
  onChangeCAvatarUrl={setCAvatarUrl}
  isUploadingAvatar={isUploadingAvatar}
  codexAvatarInputRef={codexAvatarInputRef}
  onAvatarUpload={handleAvatarUpload}
  onSaveCodex={saveCodex}
  onEditCodex={(c: any) => {
    setEditingCodexId(c.id);
    setCCat(c.category);
    setCName(c.name);
    setCAliases(c.aliases || '');
    setCDesc(c.description || '');
    setCPronouns(c.pronounsRule || '');
    setCStatus(c.statusNote || '');
    setCAvatarUrl(c.avatarUrl || '');
  }}
  onDeleteCodex={async (codexId: string) => {
    if (confirm('Xóa?')) {
      await fetch(`/api/codex?id=${codexId}`, { method: 'DELETE' });
      load();
    }
  }}
  seriesChaptersList={seriesChaptersList}
  codexBacklinksMap={codexBacklinksMap}
  onOpenCodexBacklinks={setSelectedCodexForBacklinks}
  onSelectChapter={selectCh}
  anchorEvents={anchorEvents}
/>

<CodexDetailModal
  selectedCodex={selectedCodexForBacklinks}
  onClose={() => setSelectedCodexForBacklinks(null)}
  onSelectChapter={(ch) => {
    selectCh(ch);
    setIsRightOpen(false);
  }}
/>
      </div>
    </div>
  );
}
