import type { ReactNode } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useTheme } from './theme';
import { exportEnRetard, useProgress } from '../store/progress';
import { chapitres } from '../data';
import { carnetDuJour, toutesLesCartes } from '../lib/session';

const NAV: { to: string; label: string }[] = [
  { to: '/', label: 'Accueil' },
  { to: '/programme', label: 'Programme' },
  { to: '/formulaire', label: 'Formulaire' },
  { to: '/diagnostic', label: 'Diagnostic' },
  { to: '/flashcards', label: 'Flashcards' },
  { to: '/carnet', label: 'Carnet d’erreurs' },
  { to: '/tableau', label: 'Tableau de bord' },
  { to: '/sauvegarde', label: 'Sauvegarde' },
];

export function Shell({ children }: { children: ReactNode }) {
  const [theme, toggle] = useTheme();
  const p = useProgress();
  const retard = exportEnRetard(p);
  const cartesDues = toutesLesCartes(p, chapitres).filter((c) => c.estDue).length;
  const carnetDus = carnetDuJour(p).length;

  const badge = (to: string) => {
    if (to === '/flashcards' && cartesDues > 0) return <span className="soon">{cartesDues}</span>;
    if (to === '/carnet' && carnetDus > 0) return <span className="soon" style={{ color: 'var(--warning)' }}>{carnetDus}</span>;
    if (to === '/diagnostic' && !p.diagnostic) return <span className="soon">conseillé</span>;
    if (to === '/sauvegarde' && retard) return <span className="soon" style={{ color: 'var(--warning)' }}>export</span>;
    return null;
  };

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
              <span className="brand-sub">Maths approfondies · finance de marché</span>
            </span>
          </Link>
          <nav className="nav">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'}>
                <span>{n.label}</span>
                {badge(n.to)}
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
            {NAV.map((n) => (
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
