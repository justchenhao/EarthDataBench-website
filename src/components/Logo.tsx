import { Link } from 'react-router-dom';

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="brand" to="/" aria-label="EarthDataBench home" onClick={onClick}>
      <svg className="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M8 28a17 17 0 0 1 3-14" />
          <path d="M16 10a17 17 0 0 1 13-2" />
          <path d="M35 11a17 17 0 0 1 5 11" />
          <path d="M39 29a17 17 0 0 1-8 10" />
          <path d="M24 40a17 17 0 0 1-11-6" />
        </g>
        <circle cx="24" cy="24" r="7" fill="currentColor" />
        <circle cx="24" cy="24" r="2.6" fill="var(--paper)" />
      </svg>
      <span>EarthDataBench</span>
    </Link>
  );
}
