import type { ReactNode } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useTheme } from './theme';
import { exportEnRetard, useProgress } from '../store/progress';

const NAV: { to: string; label: string; phase?: number }[] = [
  { to: '/', label: 'Aujourd’hui' },
  { to: '/parcours', label: 'Parcours' },
  { to: '/ingenierie', label: 'Ingénierie financière' },
  { to: '/flashcards', label: 'Flashcards', phase: 2 },
  { to: '/carnet', label: 'Carnet d’erreurs', phase: 2 },
  { to: '/concours', label: 'Mode concours', phase: 4 },
  { to: '/tableau', label: 'Tableau de bord', phase: 2 },
  { to: '/sauvegarde', label: 'Sauvegarde' },
];

export function Shell({ children }: { children: ReactNode }) {
  const [theme, toggle] = useTheme();
  const p = useProgress();
  const retard = exportEnRetard(p);
  const themeBtn = (
    <button type="button" className="btn" onClick={toggle} aria-label="Changer de thème">
      {theme === 'light' ? '☾ Mode sombre' : '☀ Mode clair'}
    </button>
  );
  return (
    <div className="shell">
      <aside className="sidebar" aria-label="Navigation principale">
        <div>
          <Link to="/" className="brand">
            <span className="emblem" aria-hidden="true">∑</span>
            <span>
              <span className="brand-title">maths-ecg</span>
              <br />
              <span className="brand-sub">Maths appliquées · fil rouge finance</span>
            </span>
          </Link>
          <nav className="nav">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'}>
                <span>{n.label}</span>
                {n.phase && <span className="soon">phase {n.phase}</span>}
                {n.to === '/sauvegarde' && retard && <span className="soon" style={{ color: 'var(--warning)' }}>export</span>}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="side-foot">{themeBtn}</div>
      </aside>
      <div className="main">
        <header className="topbar">
          <Link to="/" className="brand" style={{ padding: 0, border: 'none' }} aria-label="Accueil">
            <span className="emblem" aria-hidden="true">∑</span>
          </Link>
          <nav aria-label="Navigation mobile">
            {NAV.filter((n) => !n.phase).map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <button type="button" className="btn" onClick={toggle} aria-label="Changer de thème">
            {theme === 'light' ? '☾' : '☀'}
          </button>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
