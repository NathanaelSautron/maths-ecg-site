import { Component, Suspense, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

/** Affiche un message si un fichier de contenu n'arrive pas (réseau coupé, ou site mis à jour depuis l'ouverture). */
class Garde extends Component<{ children: ReactNode }, { erreur: boolean }> {
  state = { erreur: false };

  static getDerivedStateFromError() {
    return { erreur: true };
  }

  render() {
    if (!this.state.erreur) return this.props.children;
    return (
      <div className="page narrow" role="alert">
        <h1>Page non chargée</h1>
        <p className="muted">Vérifie ta connexion, puis recharge. Si le site vient d’être mis à jour, recharger suffit. Ta progression est conservée.</p>
        <button type="button" className="btn primary" onClick={() => window.location.reload()}>
          Recharger
        </button>
      </div>
    );
  }
}

export function Chargement({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <Garde key={pathname}>
      <Suspense
        fallback={
          <div className="page narrow" role="status">
            <p className="muted">Chargement…</p>
          </div>
        }
      >
        {children}
      </Suspense>
    </Garde>
  );
}
