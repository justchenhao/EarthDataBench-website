import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, FileText } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { PageMeta } from '../components/PageMeta';
import { paperUrl } from '../lib/site';
import { NotFoundPage } from './NotFoundPage';

const order = ['getting-started', 'tasks', 'evaluation', 'reproducibility', 'faq'];
const labels: Record<string, string> = {
  'getting-started': 'Getting started',
  tasks: 'Tasks & data',
  evaluation: 'Evaluation',
  reproducibility: 'Reproducibility',
  faq: 'FAQ',
};

const files = import.meta.glob('../content/docs/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

interface DocumentContent {
  slug: string;
  title: string;
  description: string;
  body: string;
  html: string;
}

const slugify = (value: string) => value.toLowerCase().replace(/[`*]/g, '').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');

function parseDocument(slug: string, raw: string): DocumentContent {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n/);
  const frontmatter = match?.[1] ?? '';
  const body = match ? raw.slice(match[0].length) : raw;
  const title = frontmatter.match(/^title:\s*(.+)$/m)?.[1]?.trim() ?? labels[slug];
  const description = frontmatter.match(/^description:\s*(.+)$/m)?.[1]?.trim() ?? '';
  const html = DOMPurify.sanitize(marked.parse(body, { gfm: true, async: false }));
  return { slug, title, description, body, html };
}

const documents = Object.fromEntries(Object.entries(files).map(([file, raw]) => {
  const slug = file.split('/').pop()!.replace(/\.md$/, '');
  return [slug, parseDocument(slug, raw)];
})) as Record<string, DocumentContent>;

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  const textarea = document.createElement('textarea');
  textarea.value = text;
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

export function DocsPage() {
  const { slug = 'getting-started' } = useParams();
  const document = documents[slug];
  const articleRef = useRef<HTMLElement>(null);
  const [headings, setHeadings] = useState<{ id: string; text: string; level: number }[]>([]);
  const location = useLocation();
  const navigate = useNavigate();

  const index = order.indexOf(slug);
  const previous = index > 0 ? documents[order[index - 1]] : null;
  const next = index >= 0 && index < order.length - 1 ? documents[order[index + 1]] : null;

  useEffect(() => {
    const article = articleRef.current;
    if (!article || !document) return;
    const cleanup: (() => void)[] = [];
    const found = Array.from(article.querySelectorAll<HTMLHeadingElement>('h2, h3')).map((heading) => {
      const id = slugify(heading.textContent ?? '');
      heading.id = id;
      return { id, text: heading.textContent ?? '', level: Number(heading.tagName.slice(1)) };
    });
    setHeadings(found);

    article.querySelectorAll<HTMLAnchorElement>('a[href^="http"]').forEach((anchor) => {
      anchor.target = '_blank';
      anchor.rel = 'noreferrer';
    });
    article.querySelectorAll<HTMLTableElement>('table').forEach((table) => {
      table.tabIndex = 0;
      table.setAttribute('aria-label', 'Scrollable data table');
    });

    article.querySelectorAll<HTMLPreElement>('pre').forEach((pre) => {
      const button = window.document.createElement('button');
      button.type = 'button';
      button.className = 'code-copy';
      button.setAttribute('aria-label', 'Copy code');
      button.innerHTML = '<span>Copy</span>';
      const onCopy = async () => {
        await copyText(pre.querySelector('code')?.textContent ?? pre.textContent ?? '');
        button.innerHTML = '<span>Copied</span>';
        button.classList.add('copied');
        const timeout = window.setTimeout(() => { button.innerHTML = '<span>Copy</span>'; button.classList.remove('copied'); }, 1800);
        cleanup.push(() => window.clearTimeout(timeout));
      };
      button.addEventListener('click', onCopy);
      pre.appendChild(button);
      cleanup.push(() => { button.removeEventListener('click', onCopy); button.remove(); });
    });
    return () => cleanup.forEach((fn) => fn());
  }, [document]);

  const paperLink = useMemo(() => <a href={paperUrl} target="_blank" rel="noreferrer">Read the ICLR 2027 paper <ArrowRight size={13} /></a>, []);

  if (!document) return <NotFoundPage />;

  return (
    <>
      <PageMeta title={document.title} description={document.description} />
      <div className="docs-layout container-wide">
        <aside className="docs-sidebar" aria-label="Documentation navigation">
          <div className="docs-sidebar-title"><FileText size={17} /><span>Documentation</span></div>
          <p>EarthDataBench evaluation framework</p>
          <nav>
            <span className="docs-nav-label">USING THE BENCHMARK</span>
            {order.map((item) => <NavLink key={item} to={`/docs/${item}`} className={({ isActive }) => isActive ? 'active' : ''}>{labels[item]}</NavLink>)}
          </nav>
          <div className="docs-sidebar-paper">{paperLink}</div>
        </aside>

        <div className="docs-mobile-select">
          <label htmlFor="docs-section">Documentation section</label>
          <select id="docs-section" value={slug} onChange={(event) => navigate(`/docs/${event.target.value}`)}>{order.map((item) => <option value={item} key={item}>{labels[item]}</option>)}</select>
        </div>

        <article ref={articleRef} className="docs-article" key={location.pathname}>
          <div className="docs-breadcrumb">DOCS <span>/</span> {labels[slug]}</div>
          <div dangerouslySetInnerHTML={{ __html: document.html }} />
          <nav className="docs-pagination" aria-label="Documentation pages">
            {previous ? <Link to={`/docs/${previous.slug}`}><ArrowLeft size={15} /><span>Previous<strong>{previous.title}</strong></span></Link> : <span />}
            {next && <Link to={`/docs/${next.slug}`}><span>Next<strong>{next.title}</strong></span><ArrowRight size={15} /></Link>}
          </nav>
        </article>

        <aside className="docs-toc" aria-label="On this page">
          <span>ON THIS PAGE</span>
          {headings.map((heading) => <Link key={heading.id} className={heading.level === 3 ? 'toc-nested' : ''} to={{ pathname: location.pathname, hash: `#${heading.id}` }}>{heading.text}</Link>)}
          <div className="toc-help"><span>Need the scientific details?</span>{paperLink}</div>
        </aside>
      </div>
    </>
  );
}
