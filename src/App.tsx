import { Link, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { MusingsProvider } from './lib/musingsContext';
import { usePageMeta } from './lib/usePageMeta';
import { Admin } from './pages/Admin';
import { Home } from './pages/Home';
import { MusingDetail } from './pages/MusingDetail';
import { Musings } from './pages/Musings';
import { Projects } from './pages/Projects';
import { LetterToy } from './projects/letter-toy/LetterToy';

function NotFound() {
  usePageMeta('Page not found');

  return (
    <div className="editorial-card message-card">
      <h1 className="section-heading">Page not found</h1>
      <p className="feature-card-desc">Nothing lives at this address.</p>
      <Link to="/" className="btn btn-primary">
        ← Back Home
      </Link>
    </div>
  );
}

export function App() {
  return (
    <MusingsProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/musings" element={<Musings />} />
          <Route path="/musings/:slug" element={<MusingDetail />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/letter-toy" element={<LetterToy />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </MusingsProvider>
  );
}
