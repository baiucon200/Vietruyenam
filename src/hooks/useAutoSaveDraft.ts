import { useEffect, useRef, useCallback, useState } from 'react';
import { saveDraftBackup, loadDraftBackup, clearDraftBackup, shouldRestoreDraft, pruneDraftBackups } from '@/lib/draftBackup';

interface UseAutoSaveDraftParams {
  activeCh: any;
  title: string;
  content: string;
  setTitle: (title: string) => void;
  setContent: (content: string) => void;
  setSaveStatus: (status: string) => void;
  setDraftToast: (toast: string | null) => void;
  setChapterSummary: (summary: string) => void;
  seriesId: string;
  trackStat: (stat: { wordsAdded?: number; aiUsageDelta?: number }) => void;
}

export interface DraftConflictData {
  chapterId: string;
  localDraft: { title: string; content: string; updatedAt: number };
  serverChapter: { title: string; content: string; updatedAt?: string };
}

export function useAutoSaveDraft({
  activeCh,
  title,
  content,
  setTitle,
  setContent,
  setSaveStatus,
  setDraftToast,
  setChapterSummary,
  seriesId,
  trackStat,
}: UseAutoSaveDraftParams) {
  const draftDebounceTimer = useRef<any>(null);
  const timer = useRef<any>(null);
  const toastTimerRef = useRef<any>(null);
  const lastSavedWordCountRef = useRef<number>(0);

  const activeChIdRef = useRef<string | null>(activeCh?.id || null);
  activeChIdRef.current = activeCh?.id || null;

  const saveSeqRef = useRef<number>(0);
  const lastSavedSnapshotRef = useRef<{ id: string; title: string; content: string } | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeChRef = useRef(activeCh);
  activeChRef.current = activeCh;
  const titleRef = useRef(title);
  titleRef.current = title;
  const contentRef = useRef(content);
  contentRef.current = content;

  const [conflictData, setConflictData] = useState<DraftConflictData | null>(null);
  const conflictDataRef = useRef<DraftConflictData | null>(null);
  conflictDataRef.current = conflictData;

  const showDraftToast = useCallback((msg: string, durationMs = 4000) => {
    setDraftToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setDraftToast(null), durationMs);
  }, [setDraftToast]);

  // Prune expired drafts on mount once
  useEffect(() => {
    pruneDraftBackups();
  }, []);

  const persistDraftToLocal = useCallback((chId: string, currentTitle: string, currentContent: string, syncedState: boolean) => {
    if (!chId) return;
    saveDraftBackup({
      chapterId: chId,
      title: currentTitle,
      content: currentContent,
      synced: syncedState,
    });
  }, []);

  const performSaveChapter = useCallback(async (chId: string, chTitle: string, chContent: string) => {
    if (!chId) return;
    if (
      lastSavedSnapshotRef.current &&
      lastSavedSnapshotRef.current.id === chId &&
      lastSavedSnapshotRef.current.title === chTitle &&
      lastSavedSnapshotRef.current.content === chContent
    ) {
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const seq = ++saveSeqRef.current;
    setSaveStatus('Đang lưu...');
    try {
      const res = await fetch('/api/chapters', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: chId, title: chTitle, content: chContent }),
        signal: controller.signal,
      });
      if (activeChIdRef.current !== chId || seq !== saveSeqRef.current) {
        return;
      }
      if (res.ok) {
        lastSavedSnapshotRef.current = { id: chId, title: chTitle, content: chContent };
        setSaveStatus('Đã lưu');
        clearDraftBackup(chId);
        const currentWordCount = chContent.trim() ? chContent.trim().split(/\s+/).length : 0;
        if (currentWordCount > lastSavedWordCountRef.current) {
          const deltaWords = currentWordCount - lastSavedWordCountRef.current;
          trackStat({ wordsAdded: deltaWords });
        }
        lastSavedWordCountRef.current = currentWordCount;
      } else {
        throw new Error('API save failed');
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      if (activeChIdRef.current !== chId || seq !== saveSeqRef.current) {
        return;
      }
      setSaveStatus('Mất mạng • Đã lưu tạm trên máy');
      saveDraftBackup({
        chapterId: chId,
        title: chTitle,
        content: chContent,
        synced: false,
      });
    }
  }, [setSaveStatus, trackStat]);

  // Coordinated Auto-save for local storage (300ms) and server API (1500ms)
  useEffect(() => {
    const currentActiveCh = activeChRef.current;
    if (!currentActiveCh || !currentActiveCh.id) return;
    const chId = currentActiveCh.id;
    if (conflictDataRef.current?.chapterId === chId) return;

    // RULE 1: When activeCh.id changes or before title/content sync completes with the new activeCh,
    // do NOT fire auto-save request if title/content still match the old chapter or differ from activeCh before user input.
    // Specifically, if title/content have not yet been synchronized with currentActiveCh, skip.
    if (title !== currentActiveCh.title && content !== (currentActiveCh.content || '')) {
      // If neither title nor content match currentActiveCh yet, state update from selectCh/load is still pending propagation.
      return;
    }

    if (draftDebounceTimer.current) clearTimeout(draftDebounceTimer.current);
    if (timer.current) clearTimeout(timer.current);

    // RULE 2: Snapshot targetChapterId at the start of typing/editing (when debounce timer starts),
    // and use this snapshot inside setTimeout instead of reading activeChRef.current / activeChIdRef.current lazily.
    const targetChapterId = chId;

    // 300ms local draft backup debounce
    draftDebounceTimer.current = setTimeout(() => {
      if (activeChIdRef.current !== targetChapterId) return;
      persistDraftToLocal(targetChapterId, titleRef.current, contentRef.current, false);
    }, 300);

    // 1500ms server API save debounce
    setSaveStatus('Đang lưu...');
    timer.current = setTimeout(() => {
      if (activeChIdRef.current !== targetChapterId) return;
      performSaveChapter(targetChapterId, titleRef.current, contentRef.current);
    }, 1500);

    return () => {
      if (draftDebounceTimer.current) clearTimeout(draftDebounceTimer.current);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [title, content, activeCh?.id, persistDraftToLocal, performSaveChapter, setSaveStatus]);

  // Cleanup toastTimerRef and debounce timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (timer.current) clearTimeout(timer.current);
      if (draftDebounceTimer.current) clearTimeout(draftDebounceTimer.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  const checkAndRestoreDraft = useCallback((ch: any) => {
    if (!ch || !ch.id) return;
    try {
      const rawDraft = localStorage.getItem(`vietruyenam_draft_${ch.id}`);
      if (!rawDraft) return;

      const draft = JSON.parse(rawDraft);
      if (draft && draft.synced === false) {
        const isDifferent = draft.content !== (ch.content || '') || draft.title !== (ch.title || '');
        if (!isDifferent) return;

        const serverUpdatedAt = ch.updatedAt ? new Date(ch.updatedAt).getTime() : 0;
        const draftUpdatedAt = Number(draft.updatedAt || 0);

        if (serverUpdatedAt > draftUpdatedAt + 2000) {
          setConflictData({
            chapterId: ch.id,
            localDraft: {
              title: draft.title || '',
              content: draft.content || '',
              updatedAt: draftUpdatedAt,
            },
            serverChapter: {
              title: ch.title || '',
              content: ch.content || '',
              updatedAt: ch.updatedAt,
            },
          });
          showDraftToast('Phát hiện xung đột phiên bản giữa máy và Server!', 6000);
          return;
        }

        const restoredTitle = draft.title || ch.title || '';
        const restoredContent = draft.content || ch.content || '';
        setTitle(restoredTitle);
        setContent(restoredContent);
        showDraftToast('Đã khôi phục bản nháp chưa đồng bộ trên máy', 5000);
        performSaveChapter(ch.id, restoredTitle, restoredContent);
      }
    } catch (e) {
      console.error('Error checking local draft:', e);
    }
  }, [setTitle, setContent, showDraftToast, performSaveChapter]);

  const resolveConflict = useCallback((choice: 'local' | 'server') => {
    const currentConflict = conflictDataRef.current;
    const currentChId = activeChIdRef.current;
    if (!currentConflict || !currentChId || currentConflict.chapterId !== currentChId) return;

    if (choice === 'local') {
      const { title: localTitle, content: localContent } = currentConflict.localDraft;
      setTitle(localTitle);
      setContent(localContent);
      setConflictData(null);
      showDraftToast('Đã giữ bản trên máy • Đang đồng bộ lên Server...', 4000);
      performSaveChapter(currentChId, localTitle, localContent);
    } else {
      const { title: serverTitle, content: serverContent } = currentConflict.serverChapter;
      setTitle(serverTitle);
      setContent(serverContent);
      persistDraftToLocal(currentChId, serverTitle, serverContent, true);
      setConflictData(null);
      showDraftToast('Đã tải phiên bản mới nhất từ Server.', 4000);
    }
  }, [setTitle, setContent, showDraftToast, performSaveChapter, persistDraftToLocal]);

  useEffect(() => {
    const handleOnlineEvent = () => {
      const currentActiveCh = activeChRef.current;
      if (!currentActiveCh || !currentActiveCh.id) return;
      if (conflictDataRef.current?.chapterId === currentActiveCh.id) return;
      try {
        const rawDraft = localStorage.getItem(`vietruyenam_draft_${currentActiveCh.id}`);
        if (rawDraft) {
          const draft = JSON.parse(rawDraft);
          if (draft && draft.synced === false) {
            showDraftToast('Mạng đã khôi phục • Đang tự động đồng bộ bản nháp...', 4000);
            performSaveChapter(currentActiveCh.id, draft.title, draft.content);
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
  }, [performSaveChapter, showDraftToast]);

  const selectCh = useCallback((ch: any) => {
    // RULE 3: In selectCh, clear ALL old debounce timers and abort pending network requests BEFORE changing activeCh
    if (draftDebounceTimer.current) clearTimeout(draftDebounceTimer.current);
    if (timer.current) clearTimeout(timer.current);
    if (abortControllerRef.current) abortControllerRef.current.abort();

    const prev = activeChRef.current;
    if (prev && prev.id && prev.id !== ch?.id) {
      saveDraftBackup({
        chapterId: prev.id,
        title: titleRef.current,
        content: contentRef.current,
        synced: false,
      });
    }

    activeChRef.current = ch;
    activeChIdRef.current = ch?.id || null;
    setConflictData(null);
    setTitle(ch.title);
    const chContent = ch.content || '';
    setContent(chContent);
    setChapterSummary(ch.summary || '');
    lastSavedSnapshotRef.current = { id: ch.id, title: ch.title, content: chContent };
    lastSavedWordCountRef.current = chContent.trim() ? chContent.trim().split(/\s+/).length : 0;
    checkAndRestoreDraft(ch);
  }, [setTitle, setContent, setChapterSummary, checkAndRestoreDraft]);

  return {
    selectCh,
    checkAndRestoreDraft,
    performSaveChapter,
    persistDraftToLocal,
    resolveConflict,
    conflictData,
    hasConflict: !!conflictData,
    lastSavedWordCountRef,
    activeChIdRef,
    saveSeqRef,
  };
}