import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Chargement } from './components/Chargement';
import { Shell } from './components/Shell';
import { Home } from './pages/Home';
import { ProgrammePage } from './pages/ProgrammePage';
import { FormulairePage } from './pages/FormulairePage';
import { ChapterPage } from './pages/ChapterPage';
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
        <Chargement>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/programme" element={<ProgrammePage />} />
            <Route path="/formulaire" element={<FormulairePage />} />
            <Route path="/diagnostic" element={<DiagnosticPage />} />
            <Route path="/chapitre/:id" element={<ChapterPage />} />
            <Route path="/flashcards" element={<FlashcardsPage />} />
            <Route path="/carnet" element={<CarnetPage />} />
            <Route path="/tableau" element={<TableauPage />} />
            <Route path="/sauvegarde" element={<Sauvegarde />} />
            <Route path="/parcours" element={<Navigate to="/programme" replace />} />
            <Route path="/ingenierie" element={<Navigate to="/programme" replace />} />
            <Route path="*" element={<Placeholder titre="Page introuvable" phase={1} texte="Cette adresse ne correspond à aucune page." />} />
          </Routes>
        </Chargement>
      </Shell>
    </HashRouter>
  );
}
