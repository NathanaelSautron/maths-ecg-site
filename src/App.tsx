import { HashRouter, Route, Routes } from 'react-router-dom';
import { Shell } from './components/Shell';
import { Home } from './pages/Home';
import { Parcours } from './pages/Parcours';
import { ChapterPage } from './pages/ChapterPage';
import { Ingenierie } from './pages/Ingenierie';
import { Sauvegarde } from './pages/Sauvegarde';
import { DiagnosticPage } from './pages/DiagnosticPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { CarnetPage } from './pages/CarnetPage';
import { TableauPage } from './pages/TableauPage';
import { Placeholder } from './pages/Placeholder';

export function App() {
  return (
    <HashRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/diagnostic" element={<DiagnosticPage />} />
          <Route path="/parcours" element={<Parcours />} />
          <Route path="/chapitre/:id" element={<ChapterPage />} />
          <Route path="/ingenierie" element={<Ingenierie />} />
          <Route path="/flashcards" element={<FlashcardsPage />} />
          <Route path="/carnet" element={<CarnetPage />} />
          <Route path="/tableau" element={<TableauPage />} />
          <Route path="/sauvegarde" element={<Sauvegarde />} />
          <Route path="/concours" element={<Placeholder titre="Mode concours" phase={4} texte="Sujets en temps limité, en phase 4." />} />
          <Route path="*" element={<Placeholder titre="Page introuvable" phase={1} texte="Cette adresse ne correspond à aucune page." />} />
        </Routes>
      </Shell>
    </HashRouter>
  );
}
