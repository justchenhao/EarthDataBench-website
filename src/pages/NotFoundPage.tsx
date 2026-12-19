import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';

export function NotFoundPage() {
  return (
    <section className="not-found container-narrow">
      <PageMeta title="Page not found" />
      <span className="eyebrow">404 / OFF THE MAP</span>
      <h1>This coordinate does not exist.</h1>
      <p>The page may have moved. Return to the benchmark overview or continue to the documentation.</p>
      <div className="hero-actions"><Link className="button button-primary" to="/"><ArrowLeft size={16} /> Back home</Link><Link className="button button-secondary" to="/docs/getting-started">Documentation</Link></div>
    </section>
  );
}
