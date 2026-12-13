import JSZip from 'jszip';
import type { Chapter, Story } from '@ficbridge/core';
import type { FormattedNode } from '@ficbridge/core';

export interface ImportResult {
  story: Story;
  chapters: Chapter[];
  warnings: string[];
  sourceName: string;
}

const MAX_FILE_BYTES = 100 * 1024 * 1024;
const now = () => new Date().toISOString();
const makeId = () => crypto.randomUUID();

function safeText(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}
function localName(node: Element): string { return node.localName.toLowerCase(); }
function childrenOf(node: Node): Node[] { return Array.from(node.childNodes); }

function parseNodes(parent: ParentNode, warnings: string[]): FormattedNode[] {
  const convert = (node: Node): FormattedNode[] => {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.textContent ?? '';
      return value ? [{ type: 'text', value }] : [];
    }
    if (!(node instanceof Element)) return [];
    const tag = localName(node);
    const nested = (): FormattedNode[] => childrenOf(node).flatMap(convert);
    if (tag === 'script' || tag === 'style' || tag === 'noscript' || tag === 'iframe' || tag === 'object' || tag === 'form') return [];
    if (tag === 'img') {
      warnings.push('Some images were skipped. Image asset import will be added in a later phase.');
      return [];
    }
    if (tag === 'br') return [{ type: 'line-break' }];
    if (tag === 'hr') return [{ type: 'separator' }];
    if (tag === 'p') return [{ type: 'paragraph', children: nested() }];
    if (/^h[1-6]$/.test(tag)) return [{ type: 'heading', level: Number(tag[1]), children: nested() }];
    if (tag === 'blockquote') return [{ type: 'blockquote', children: nested() }];
    if (tag === 'b' || tag === 'strong') return [{ type: 'strong', children: nested() }];
    if (tag === 'i' || tag === 'em' || tag === 'cite') return [{ type: 'emphasis', children: nested() }];
    if (tag === 'u' || tag === 'ins') return [{ type: 'underline', children: nested() }];
    if (tag === 'a') {
      const href = node.getAttribute('href') ?? '';
      try {
        const url = new URL(href, document.baseURI);
        if (['http:', 'https:', 'mailto:'].includes(url.protocol)) return [{ type: 'link', href: url.href, children: nested() }];
      } catch { /* invalid links are kept as plain text */ }
      return nested();
    }
    return nested();
  };
  return Array.from(parent.childNodes).flatMap(convert);
}

function extractHtmlDocument(html: string, sourceName: string, warnings: string[], fallbackTitle?: string): { title: string; author: string; description: string; content: FormattedNode[] } {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const title = safeText(doc.querySelector('title')?.textContent) || safeText(doc.querySelector('h1')?.textContent) || fallbackTitle || sourceName.replace(/\.[^.]+$/, '');
  const author = safeText(doc.querySelector('[rel="author"]')?.textContent || doc.querySelector('.author, .byline, [class*="author"]')?.textContent) || 'Unknown author';
  const description = safeText(doc.querySelector('meta[name="description"]')?.getAttribute('content'));
  const contentRoot = doc.querySelector('article') || doc.querySelector('main') || doc.body;
  const content = parseNodes(contentRoot, warnings);
  return { title, author, description, content: content.length ? content : [{ type: 'paragraph', children: [{ type: 'text', value: doc.body.textContent?.trim() ?? '' }] }] };
}

function makeStory(title: string, authorName: string, description: string, sourceName: string, chapterCount: number, extras: Partial<Story> = {}): Story {
  const timestamp = now();
  return {
    id: makeId(), source: 'generic', title: title || sourceName, authorName: authorName || 'Unknown author',
    description, language: 'und', status: 'unknown', fandoms: [], characters: [], relationships: [], tags: [],
    chapterCount, importedAt: timestamp, updatedAt: timestamp, rightsBasis: 'personal-copy', ...extras,
  };
}

function makeChapter(storyId: string, ordinal: number, title: string, content: FormattedNode[]): Chapter {
  const timestamp = now();
  return { id: makeId(), storyId, ordinal, title, content, importedAt: timestamp };
}

async function parseHtmlFile(file: File, html: string): Promise<ImportResult> {
  const warnings: string[] = [];
  const parsed = extractHtmlDocument(html, file.name, warnings);
  const story = makeStory(parsed.title, parsed.author, parsed.description, file.name, 1);
  return { story, chapters: [makeChapter(story.id, 0, parsed.title, parsed.content)], warnings: [...new Set(warnings)], sourceName: file.name };
}

async function parseTextFile(fileName: string, text: string): Promise<ImportResult> {
  const warnings: string[] = [];
  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
  let title = fileName.replace(/\.[^.]+$/, '');
  let author = 'Unknown author';
  let description = '';
  const metadataEnd = lines.findIndex(line => line.trim() === '');
  const header = metadataEnd >= 0 ? lines.slice(0, metadataEnd) : [];
  for (const line of header) {
    const match = line.match(/^\s*(title|author|description)\s*:\s*(.*)$/i);
    if (!match) continue;
    const key = match[1].toLowerCase();
    if (key === 'title') title = match[2].trim();
    if (key === 'author') author = match[2].trim();
    if (key === 'description') description = match[2].trim();
  }
  const body = metadataEnd >= 0 && header.some(line => /^(title|author|description)\s*:/i.test(line.trim())) ? lines.slice(metadataEnd + 1).join('\n') : text;
  const chapterPattern = /^(chapter\s+(?:\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten)\b.*|prologue\b.*|epilogue\b.*)$/gim;
  const matches = [...body.matchAll(chapterPattern)];
  const sections: Array<{ title: string; text: string }> = [];
  if (matches.length) {
    const first = matches[0].index ?? 0;
    if (body.slice(0, first).trim()) sections.push({ title: 'Opening', text: body.slice(0, first) });
    matches.forEach((match, index) => {
      const start = match.index ?? 0;
      const end = index + 1 < matches.length ? (matches[index + 1].index ?? body.length) : body.length;
      sections.push({ title: safeText(match[0]), text: body.slice(start + match[0].length, end) });
    });
  } else sections.push({ title: 'Chapter 1', text: body });
  const story = makeStory(title, author, description, fileName, sections.length);
  const chapters = sections.map((section, ordinal) => {
    const blocks = section.text.trim().split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
    const content: FormattedNode[] = blocks.map(block => ({ type: 'paragraph', children: block.split('\n').flatMap((line, i) => i ? [{ type: 'line-break' } as FormattedNode, { type: 'text', value: line } as FormattedNode] : [{ type: 'text', value: line } as FormattedNode]) }));
    return makeChapter(story.id, ordinal, section.title, content);
  });
  if (!matches.length) warnings.push('No chapter headings were detected; the text was imported as one chapter.');
  return { story, chapters, warnings, sourceName: fileName };
}

function getXmlText(doc: Document, local: string): string {
  return safeText(Array.from(doc.getElementsByTagName('*')).find(el => el.localName.toLowerCase() === local.toLowerCase())?.textContent);
}
function resolveZipPath(base: string, href: string): string {
  const parts = (base + '/' + href.split('#')[0].split('?')[0]).split('/');
  const result: string[] = [];
  for (const part of parts) { if (!part || part === '.') continue; if (part === '..') result.pop(); else result.push(part); }
  return result.join('/');
}

async function parseEpub(data: ArrayBuffer, sourceName: string): Promise<ImportResult> {
  const zip = await JSZip.loadAsync(data);
  const warnings: string[] = [];
  const containerFile = zip.file('META-INF/container.xml');
  if (!containerFile) throw new Error('This EPUB is missing META-INF/container.xml.');
  const containerDoc = new DOMParser().parseFromString(await containerFile.async('text'), 'application/xml');
  const opfPath = containerDoc.getElementsByTagName('rootfile')[0]?.getAttribute('full-path');
  if (!opfPath) throw new Error('The EPUB package document could not be located.');
  const opfFile = zip.file(opfPath);
  if (!opfFile) throw new Error('The EPUB package document is missing.');
  const opf = new DOMParser().parseFromString(await opfFile.async('text'), 'application/xml');
  if (opf.querySelector('parsererror')) throw new Error('The EPUB metadata XML is invalid.');
  const title = getXmlText(opf, 'title') || sourceName.replace(/\.epub$/i, '');
  const author = getXmlText(opf, 'creator') || 'Unknown author';
  const description = getXmlText(opf, 'description');
  const language = getXmlText(opf, 'language') || 'und';
  const manifest = new Map<string, string>();
  Array.from(opf.getElementsByTagName('*')).filter(el => el.localName.toLowerCase() === 'item').forEach(el => {
    const id = el.getAttribute('id'); const href = el.getAttribute('href');
    if (id && href) manifest.set(id, resolveZipPath(opfPath.split('/').slice(0, -1).join('/'), href));
  });
  const spine = Array.from(opf.getElementsByTagName('*')).filter(el => el.localName.toLowerCase() === 'itemref');
  const story = makeStory(title, author, description, sourceName, spine.length, { language });
  const chapters: Chapter[] = [];
  for (const item of spine) {
    const href = manifest.get(item.getAttribute('idref') ?? '');
    if (!href) continue;
    const chapterFile = zip.file(href);
    if (!chapterFile) { warnings.push('An EPUB chapter resource was missing and was skipped.'); continue; }
    const chapterHtml = await chapterFile.async('text');
    const parsed = extractHtmlDocument(chapterHtml, href, warnings);
    const chapterTitle = parsed.title === href ? `Chapter ${chapters.length + 1}` : parsed.title;
    chapters.push(makeChapter(story.id, chapters.length, chapterTitle, parsed.content));
  }
  if (!chapters.length) throw new Error('No readable chapters were found in this EPUB.');
  story.chapterCount = chapters.length;
  return { story, chapters, warnings: [...new Set(warnings)], sourceName };
}

async function parseZip(file: File): Promise<ImportResult> {
  const zip = await JSZip.loadAsync(file);
  const entries = Object.values(zip.files).filter(entry => !entry.dir && !entry.name.startsWith('__MACOSX/') && !entry.name.split('/').some(part => part.startsWith('.')));
  if (entries.length > 500) throw new Error('This archive contains too many files (maximum 500).');
  const epub = entries.find(entry => /\.epub$/i.test(entry.name));
  if (epub) return parseEpub(await (await epub.async('blob')).arrayBuffer(), epub.name);
  const candidates = entries.filter(entry => /\.(html?|xhtml|txt)$/i.test(entry.name)).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
  if (!candidates.length) throw new Error('No EPUB, HTML, XHTML, or TXT story files were found in this ZIP.');
  const results: ImportResult[] = [];
  for (const entry of candidates) {
    const content = await entry.async('text');
    const fileName = entry.name.split('/').pop() ?? entry.name;
    results.push(/\.txt$/i.test(fileName) ? await parseTextFile(fileName, content) : await parseHtmlFile(new File([content], fileName), content));
  }
  if (results.length === 1) return results[0];
  const first = results[0];
  const chapters = results.flatMap(result => result.chapters).map((chapter, ordinal) => ({ ...chapter, ordinal }));
  const story = { ...first.story, chapterCount: chapters.length };
  return { story, chapters, warnings: [...new Set(results.flatMap(result => result.warnings))], sourceName: file.name };
}

export async function importStoryFile(file: File): Promise<ImportResult> {
  if (file.size > MAX_FILE_BYTES) throw new Error('Files larger than 100 MB are not supported.');
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.epub')) return parseEpub(await file.arrayBuffer(), file.name);
  if (lower.endsWith('.txt')) return parseTextFile(file.name, await file.text());
  if (lower.endsWith('.html') || lower.endsWith('.htm') || lower.endsWith('.xhtml')) return parseHtmlFile(file, await file.text());
  if (lower.endsWith('.zip')) return parseZip(file);
  throw new Error('Unsupported file type. Choose an EPUB, HTML, TXT, or ZIP file.');
}
