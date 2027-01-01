'use client';
import WorkspaceModals from "@/components/workspace/WorkspaceModals";
import RightSidebarPanel, { type RightTabKey } from '@/components/workspace/RightSidebarPanel';
import { useMemo } from 'react';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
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
export default function SeriesDashboardClient() { return <div>Dashboard</div>; }