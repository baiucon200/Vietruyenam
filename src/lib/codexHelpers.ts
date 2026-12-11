/**
 * Pure helper functions for Codex:
 * 1. removeVietnameseTonesAndLower: removes Vietnamese diacritics and converts to lowercase.
 * 2. getSnippet: generates a snippet around a matched query.
 * 3. getSnippetAroundIndex: generates a snippet around a specific character index.
 * 4. computeCodexBacklinks: pure function computing backlinks across books and chapters.
 * 5. filterCodexSuggestions: filters codex entries based on `[[` autocomplete query.
 */

export function removeVietnameseTonesAndLower(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd');
}

export function getSnippet(text: string, query: string, length = 60): string {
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
}

export function getSnippetAroundIndex(text: string, index: number, matchLength: number, length = 60): string {
  if (!text) return '';
  const start = Math.max(0, index - Math.floor(length / 2));
  const end = Math.min(text.length, index + matchLength + Math.floor(length / 2));
  let snippet = text.slice(start, end);
  if (start > 0) snippet = '...' + snippet;
  if (end < text.length) snippet = snippet + '...';
  return snippet;
}

export interface BacklinkResult {
  bookTitle: string;
  chapter: any;
  snippet: string;
  matchCount: number;
}

export function computeCodexBacklinks(s: any): Map<string, BacklinkResult[]> {
  if (!s || !s.codexEntries) return new Map<string, BacklinkResult[]>();

  const map = new Map<string, BacklinkResult[]>();

  for (const c of s.codexEntries) {
    const results: BacklinkResult[] = [];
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
}

export function filterCodexSuggestions(codexEntries: any[], query: string): any[] {
  if (!codexEntries) return [];
  const q = removeVietnameseTonesAndLower(query);
  return codexEntries.filter((item: any) => {
    const name = removeVietnameseTonesAndLower(item.name || '');
    const cat = removeVietnameseTonesAndLower(item.category || '');
    const aliases = removeVietnameseTonesAndLower(item.aliases || '');
    return name.includes(q) || cat.includes(q) || aliases.includes(q);
  });
}
