import { BookOpen, CloudOff, FileUp, Library, ShieldCheck } from 'lucide-react';

export function App() {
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
          <button className="primary" disabled><FileUp size={17} /> Import a story <span className="soon">Coming in Phase 2</span></button>
          <span className="helper">Import pipeline is being built.</span>
        </div>
      </section>
      <section className="feature-grid" aria-label="FicBridge principles">
        <article className="feature"><ShieldCheck /><h2>Formatting first</h2><p>Keep paragraphs, emphasis, notes, links, and intentional breaks in the source document.</p></article>
        <article className="feature"><CloudOff /><h2>Local by default</h2><p>Your library is stored in this browser on this device. No FicBridge account or cloud upload.</p></article>
        <article className="feature"><BookOpen /><h2>Two destinations</h2><p>EPUB for ebook readers and CBZ volumes for a Paperback-compatible Komga library.</p></article>
      </section>
      <footer><span>FicBridge 0.1.0 · Phase 1 foundation</span><span>Nothing is uploaded to a server.</span></footer>
    </main>
  );
}
