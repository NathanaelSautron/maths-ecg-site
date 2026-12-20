import { HashRouter, Route, Routes } from 'react-router-dom';
import { Shell } from './components/Shell';
import { Home } from './pages/Home';
import { Parcours } from './pages/Parcours';
import { ChapterPage } from './pages/ChapterPage';
import { Ingenierie } from './pages/Ingenierie';
import { Sauvegarde } from './pages/Sauvegarde';
import { Placeholder } from './pages/Placeholder';

export function App() {
  return (
    <HashRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/parcours" element={<Parcours />} />
          <Route path="/chapitre/:id" element={<ChapterPage />} />
          <Route path="/ingenierie" element={<Ingenierie />} />
          <Route path="/sauvegarde" element={<Sauvegarde />} />
          <Route
            path="/flashcards"
            element={<Placeholder titre="Flashcards" phase={2} texte="La révision de toutes les cartes dues, tous chapitres confondus, arrive en phase 2. En attendant, chaque chapitre a son onglet Flashcards." />}
          />
          <Route path="/carnet" element={<Placeholder titre="Carnet d’erreurs" phase={2} texte="Les erreurs que tu classes dans les exercices sont déjà enregistrées ; leur consultation arrive en phase 2." />} />
          <Route path="/concours" element={<Placeholder titre="Mode concours" phase={4} texte="Sujets en temps limité, en phase 4." />} />
          <Route path="/tableau" element={<Placeholder titre="Tableau de bord" phase={2} texte="Temps de travail, taux de réussite et planning recalculé, en phase 2." />} />
          <Route path="*" element={<Placeholder titre="Page introuvable" phase={1} texte="Cette adresse ne correspond à aucune page." />} />
        </Routes>
      </Shell>
    </HashRouter>
  );
}
