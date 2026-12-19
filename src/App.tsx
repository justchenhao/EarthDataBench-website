import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DocsPage } from './pages/DocsPage';
import { HomePage } from './pages/HomePage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="leaderboard" element={<LeaderboardPage />} />
        <Route path="docs" element={<Navigate to="/docs/getting-started" replace />} />
        <Route path="docs/:slug" element={<DocsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
