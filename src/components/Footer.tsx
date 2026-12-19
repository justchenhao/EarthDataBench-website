import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { iclrUrl, paperUrl } from '../lib/site';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-intro">
          <Logo />
          <p>Benchmarking LLM agents for long-horizon scientific data production.</p>
          <span className="conference-label">Published as a conference paper at ICLR 2027</span>
        </div>
        <div>
          <h2>Explore</h2>
          <Link to="/">Home</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          <Link to="/docs/getting-started">Documentation</Link>
        </div>
        <div>
          <h2>Resources</h2>
          <a href={paperUrl} target="_blank" rel="noreferrer">arXiv <ArrowUpRight size={13} /></a>
          <a href={iclrUrl} target="_blank" rel="noreferrer">ICLR / OpenReview <ArrowUpRight size={13} /></a>
          <Link to="/docs/evaluation">Evaluation protocol</Link>
          <Link to="/docs/reproducibility">Reproducibility</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>Results snapshot: 15 Nov 2026</span>
        <span>40 tasks · 7 Earth-science topics</span>
      </div>
    </footer>
  );
}
