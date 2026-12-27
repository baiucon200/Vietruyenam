import { useEffect, useRef, useCallback } from 'react';
import { pruneExpiredDrafts } from '@/lib/draftBackup';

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

  const activeChRef = useRef(activeCh);
  activeChRef.current = activeCh;
  const titleRef = useRef(title);
  titleRef.current = title;
  const contentRef = useRef(content);
  contentRef.current = content;

  // Prune expired drafts on mount once
  useEffect(() => {
    pruneExpiredDrafts();
  }, []);

  const persistDraftToLocal = useCallback((chId: string, currentTitle: string, currentContent: string, syncedState: boolean) => {
    if (!chId) return;
    try {
      localStorage.setItem(`vietruyenam_draft_${chId}`, JSON.stringify({
        title: currentTitle,
        content: currentContent,
        updatedAt: Date.now(),
        synced: syncedState,
      }));
    } catch (e) {
      console.error('Failed to save draft to localStorage', e);
    }
  }, []);

  const performSaveChapter = useCallback(async (chId: string, chTitle: string, chContent: string) => {
    if (!chId) return;
    const seq = ++saveSeqRef.current;
    setSaveStatus('Đang lưu...');
    try {
      const res = await fetch('/api/chapters', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: chId, title: chTitle, content: chContent }),
      });
      if (activeChIdRef.current !== chId || seq !== saveSeqRef.current) {
        return;
      }
      if (res.ok) {
        setSaveStatus('Đã lưu');
        persistDraftToLocal(chId, chTitle, chContent, true);
        const currentWordCount = chContent.trim() ? chContent.trim().split(/\s+/).length : 0;
        if (currentWordCount > lastSavedWordCountRef.current) {
          const deltaWords = currentWordCount - lastSavedWordCountRef.current;
          trackStat({ wordsAdded: deltaWords });
          lastSavedWordCountRef.current = currentWordCount;
        } else {
          lastSavedWordCountRef.current = currentWordCount;
        }
      } else {
        throw new Error('API save failed');
      }
    } catch (err) {
      if (activeChIdRef.current !== chId || seq !== saveSeqRef.current) {
        return;
      }
      setSaveStatus('Mất mạng • Đã lưu tạm trên máy');
      persistDraftToLocal(chId, chTitle, chContent, false);
    }
  }, [setSaveStatus, persistDraftToLocal, trackStat]);

  useEffect(() => {
    const currentActiveCh = activeChRef.current;
    if (!currentActiveCh || !currentActiveCh.id) return;
    persistDraftToLocal(currentActiveCh.id, titleRef.current, contentRef.current, false);

    if (draftDebounceTimer.current) clearTimeout(draftDebounceTimer.current);
    draftDebounceTimer.current = setTimeout(() => {
      persistDraftToLocal(currentActiveCh.id, titleRef.current, contentRef.current, false);
    }, 300);

    return () => {
      if (draftDebounceTimer.current) clearTimeout(draftDebounceTimer.current);
    };
  }, [title, content, activeCh?.id, persistDraftToLocal]);

  useEffect(() => {
    const currentActiveCh = activeChRef.current;
    if (!currentActiveCh || !currentActiveCh.id) return;
    setSaveStatus('Đang lưu...');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      performSaveChapter(currentActiveCh.id, titleRef.current, contentRef.current);
    }, 1500);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [title, content, performSaveChapter, setSaveStatus]);
  // Cleanup toastTimerRef and debounce timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (timer.current) clearTimeout(timer.current);
      if (draftDebounceTimer.current) clearTimeout(draftDebounceTimer.current);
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
        if (isDifferent) {
          setTitle(draft.title || ch.title || '');
          setContent(draft.content || ch.content || '');
          setDraftToast('Đã khôi phục bản nháp chưa đồng bộ trên máy');
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
          toastTimerRef.current = setTimeout(() => setDraftToast(null), 5000);
          performSaveChapter(ch.id, draft.title || ch.title || '', draft.content || ch.content || '');
        }
      }
    } catch (e) {
      console.error('Error checking local draft:', e);
    }
  }, [setTitle, setContent, setDraftToast, performSaveChapter]);

  useEffect(() => {
    const handleOnlineEvent = () => {
      const currentActiveCh = activeChRef.current;
      if (!currentActiveCh || !currentActiveCh.id) return;
      try {
        const rawDraft = localStorage.getItem(`vietruyenam_draft_${currentActiveCh.id}`);
        if (rawDraft) {
          const draft = JSON.parse(rawDraft);
          if (draft && draft.synced === false) {
            setDraftToast('Mạng đã khôi phục • Đang tự động đồng bộ bản nháp...');
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
            toastTimerRef.current = setTimeout(() => setDraftToast(null), 4000);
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
  }, [performSaveChapter, setDraftToast]);

  const selectCh = useCallback((ch: any) => {
    activeChRef.current = ch;
    activeChIdRef.current = ch?.id || null;
    setTitle(ch.title);
    const chContent = ch.content || '';
    setContent(chContent);
    setChapterSummary(ch.summary || '');
    lastSavedWordCountRef.current = chContent.trim() ? chContent.trim().split(/\s+/).length : 0;
    checkAndRestoreDraft(ch);
  }, [setTitle, setContent, setChapterSummary, checkAndRestoreDraft]);

  return {
    selectCh,
    checkAndRestoreDraft,
    performSaveChapter,
    persistDraftToLocal,
    lastSavedWordCountRef,
    activeChIdRef,
    saveSeqRef,
  };
}
