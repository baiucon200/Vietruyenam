'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';

interface ChapterData {
  id: string;
  title: string;
  content: string | null;
  summary: string | null;
  orderIndex: number;
  updatedAt: string;
  bookId: string;
  bookTitle: string;
  seriesId: string;
  seriesTitle: string;
}

interface SeriesBook {
  id: string;
  title: string;
  summary: string | null;
  orderIndex: number;
  chapters: {
    id: string;
    title: string;
    summary: string | null;
    orderIndex: number;
    updatedAt: string;
  }[];
}

interface SeriesData {
  id: string;
  title: string;
  description: string | null;
  authorName: string;
  books: SeriesBook[];
}

export default function PublicReadPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const chapterIdFromQuery = searchParams.get('chapter');

  const routeId = params?.id as string;

  const [chapter, setChapter] = useState<ChapterData | null>(null);
  const [series, setSeries] = useState<SeriesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load chapter and series data
  useEffect(() => {
    const loadData = async () => {
      if (!routeId) return;
      setLoading(true);
      setError('');
      try {
        // If routeId looks like a chapter or we have a query parameter or let's check:
        // Requirement 1 states: public story overview page is at e.g. /story/[id] or similar, but wait!
        // Let's check what route the user requested:
        // 1. Tạo trang tổng quan công khai cho bộ truyện (ví dụ `/story/[id]` hoặc route tương ứng nếu chưa có)
        // 2. Trên thanh điều hướng của trang đọc công khai (`src/app/read/[id]/page.tsx`), đảm bảo tên bộ truyện có link trỏ về trang tổng quan công khai của bộ truyện đó.
        // Wait, what is `src/app/read/[id]/page.tsx`? `[id]` in `/read/[id]` is typically the Chapter ID or Series ID? Let's check how `/read/[id]` is linked in `PublicToggles.tsx`: `href={`/read/${seriesId}`}` or chapter id? Wait, let's check `PublicToggles.tsx`.
      } catch (err: any) {
        setError(err.message || 'Lỗi tải dữ liệu');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [routeId, chapterIdFromQuery]);

  return <div>Loading...</div>;
}

