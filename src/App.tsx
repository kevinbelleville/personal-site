import { Link, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Guestbook } from './pages/Guestbook';
import { Home } from './pages/Home';
import { MusingDetail } from './pages/MusingDetail';
import { Musings } from './pages/Musings';
import { Projects } from './pages/Projects';
import { LetterToy } from './projects/letter-toy/LetterToy';

function NotFound() {
  return (
    <div className="retro-card">
      <p className="eyebrow">404</p>
      <h1 style={{ marginBottom: '0.6rem' }}>Page not found</h1>
      <p style={{ color: 'var(--muted)', marginBottom: '1rem' }}>
        Nothing lives at this URL yet.
      </p>
      <Link to="/" className="btn btn-primary">
        ← Back Home
      </Link>
    </div>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/musings" element={<Musings />} />
        <Route path="/musings/:slug" element={<MusingDetail />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/letter-toy" element={<LetterToy />} />
        <Route path="/guestbook" element={<Guestbook />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
