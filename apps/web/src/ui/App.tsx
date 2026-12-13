import { useEffect, useState } from 'react';
import { BookOpen, CloudOff, FileUp, Library, ShieldCheck, CheckCircle2, AlertCircle, LoaderCircle, X, BookMarked } from 'lucide-react';
import { listStories, saveImport } from '@ficbridge/core';
import type { Story } from '@ficbridge/core';
import { importStoryFile, type ImportResult } from '../importing/file-importer';

export function App() {
  const [stories, setStories] = useState<Story[]>([]);
  const [pending, setPending] = useState<ImportResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function refreshLibrary() {
    try { setStories(await listStories()); }
    catch { setError('Your browser storage could not be opened. Try a current version of Safari or another modern browser.'); }
  }
  useEffect(() => { void refreshLibrary(); }, []);

  async function handleFile(file?: File) {
    if (!file) return;
    setBusy(true); setError(''); setMessage('Reading your file…'); setPending(null);
    try {
      const result = await importStoryFile(file);
      setPending(result);
      setMessage('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The file could not be imported.');
      setMessage('');
    } finally { setBusy(false); }
  }

  async function confirmImport() {
    if (!pending) return;
    setBusy(true); setError('');
    try {
      await saveImport({ formatVersion: 1, story: pending.story, chapters: pending.chapters });
      setMessage(`“${pending.story.title}” was added to your library.`);
      setPending(null);
      await refreshLibrary();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The story could not be saved.');
    } finally { setBusy(false); }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="FicBridge home"><span className="brand-mark"><BookOpen size={21} /></span> FicBridge</a>
        <span className="local-pill"><span /> Local library</span>
      </header>
      <section className="hero" id="top">
        <div className="eyebrow"><Library size={14} /> YOUR STORIES, YOUR LIBRARY</div>
        <h1>Every story.<br /><em>One quiet place.</em></h1>
        <p className="intro">Bring together stories you have permission to keep, preserve their formatting, and prepare them for the reader you love.</p>
        <div className="actions">
          <label className={`primary upload-button ${busy ? 'disabled' : ''}`}>
            {busy ? <LoaderCircle className="spin" size={17} /> : <FileUp size={17} />}
            {busy ? 'Processing…' : 'Choose a story'}
            <input type="file" accept=".epub,.html,.htm,.xhtml,.txt,.zip,application/epub+zip,text/html,text/plain,application/zip" disabled={busy} onChange={event => { void handleFile(event.target.files?.[0]); event.currentTarget.value = ''; }} />
          </label>
          <span className="helper">EPUB · HTML · TXT · ZIP · up to 100 MB</span>
        </div>
        {message && <p className="notice success"><CheckCircle2 size={16} />{message}</p>}
        {error && <p className="notice failure"><AlertCircle size={16} />{error}</p>}
      </section>

      {pending && <section className="preview panel">
        <div className="panel-heading"><div><div className="eyebrow">IMPORT PREVIEW</div><h2>{pending.story.title}</h2></div><button className="icon-button" aria-label="Cancel import" onClick={() => setPending(null)}><X size={18}/></button></div>
        <div className="preview-meta"><span>By {pending.story.authorName}</span><span>{pending.chapters.length} {pending.chapters.length === 1 ? 'chapter' : 'chapters'}</span><span>{pending.sourceName}</span></div>
        {pending.story.description && <p className="description">{pending.story.description}</p>}
        <ol className="chapter-list">{pending.chapters.slice(0,8).map(chapter => <li key={chapter.id}>{chapter.title || `Chapter ${chapter.ordinal + 1}`}</li>)}</ol>
        {pending.chapters.length > 8 && <p className="helper">And {pending.chapters.length - 8} more chapters…</p>}
        {pending.warnings.map((warning,index) => <p className="notice warning" key={index}><AlertCircle size={15}/>{warning}</p>)}
        <div className="preview-actions"><button className="save-button" disabled={busy} onClick={() => void confirmImport()}>{busy ? 'Saving…' : 'Add to my library'}</button><button className="cancel-button" onClick={() => setPending(null)}>Cancel</button></div>
        <p className="fine-print">Only import files you own or are authorized to keep. This file is processed in your browser.</p>
      </section>}

      <section className="library-section">
        <div className="section-heading"><div><div className="eyebrow"><BookMarked size={14}/> YOUR COLLECTION</div><h2>My library <span>{stories.length}</span></h2></div></div>
        {stories.length ? <div className="story-grid">{stories.map(story => <article className="story-card" key={story.id}><div className="book-icon"><BookOpen size={22}/></div><div className="story-info"><h3>{story.title}</h3><p>{story.authorName}</p><span>{story.chapterCount} {story.chapterCount === 1 ? 'chapter' : 'chapters'}</span></div></article>)}</div> : <div className="empty-state"><Library size={25}/><h3>Your library is waiting</h3><p>Choose an EPUB, HTML, TXT, or ZIP file to add your first story.</p></div>}
      </section>

      <section className="feature-grid" aria-label="FicBridge principles">
        <article className="feature"><ShieldCheck /><h2>Formatting first</h2><p>Preserve paragraphs, emphasis, notes, links, headings, and intentional breaks where supported.</p></article>
        <article className="feature"><CloudOff /><h2>Local by default</h2><p>Your library is stored in this browser on this device. No FicBridge account or cloud upload.</p></article>
        <article className="feature"><BookOpen /><h2>Two destinations</h2><p>EPUB for ebook readers and CBZ volumes for a Paperback-compatible Komga library.</p></article>
      </section>
      <footer><span>FicBridge 0.2.0 · Phase 2 import</span><span>Files stay in this browser.</span></footer>
    </main>
  );
}
