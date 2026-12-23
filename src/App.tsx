import { Component, createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Home } from './pages/Home';
import { Play } from './pages/Play';
import { Online } from './pages/Online';
import { Review } from './pages/Review';
import { Analysis } from './pages/Analysis';
import { Puzzles } from './pages/Puzzles';
import { Learn } from './pages/Learn';
import { Openings } from './pages/Openings';
import { Archive } from './pages/Archive';
import { Stats } from './pages/Stats';
import { SettingsPage } from './pages/Settings';
import { BrilliantFx } from './components/BrilliantFx';
import { loadActive } from './online/active';
import { Icon, type IconName } from './components/Icon';
import { useProfile, currentStreak } from './lib/storage';

export type Route =
  | { page: 'home' }
  | { page: 'play'; botId?: string }
  | { page: 'online' }
  | { page: 'review'; gameId: string }
  | { page: 'analysis'; fen?: string; pgn?: string; gameId?: string; ply?: number }
  | { page: 'puzzles'; mode?: 'rated' | 'rush' | 'theme' | 'mistakes'; theme?: string; puzzleId?: string }
  | { page: 'learn'; stageId?: string; lessonId?: string }
  | { page: 'openings'; name?: string }
  | { page: 'archive' }
  | { page: 'stats' }
  | { page: 'settings' };

const NavCtx = createContext<(r: Route) => void>(() => {});
export const useNav = () => useContext(NavCtx);

const NAV: { page: Route['page']; label: string; icon: IconName }[] = [
  { page: 'home', label: 'Home', icon: 'home' },
  { page: 'play', label: 'Gioca', icon: 'play' },
  { page: 'online', label: 'Online', icon: 'globe' },
  { page: 'puzzles', label: 'Puzzle', icon: 'puzzle' },
  { page: 'learn', label: 'Percorso', icon: 'learn' },
  { page: 'openings', label: 'Aperture', icon: 'book' },
  { page: 'analysis', label: 'Analisi', icon: 'analysis' },
  { page: 'archive', label: 'Partite', icon: 'archive' },
  { page: 'stats', label: 'Statistiche', icon: 'stats' },
];

/** Un errore in una pagina non deve svuotare tutta la finestra: il menu resta e si può andare altrove. */
class PageGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="page">
        <div className="empty-state">Questa pagina ha avuto un problema. Scegline un'altra dal menu, oppure riaprila.</div>
      </div>
    );
  }
}

export default function App() {
  // partita online lasciata a metà (app chiusa): si riapre direttamente lì per rientrare
  const [route, setRoute] = useState<Route>(() => (loadActive() ? { page: 'online' } : { page: 'home' }));
  const [key, setKey] = useState(0);
  const profile = useProfile();
  const nav = (r: Route) => {
    setRoute(r);
    setKey((k) => k + 1);
  };
  useEffect(() => {
    const block = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('input,textarea')) e.preventDefault();
    };
    window.addEventListener('contextmenu', block);
    return () => window.removeEventListener('contextmenu', block);
  }, []);

  return (
    <NavCtx.Provider value={nav}>
      <div className="app">
        <aside className="sidebar">
          <div className="logo" onClick={() => nav({ page: 'home' })}>
            <span className="logo-mark">♞</span>
            <span>Moli<b>Chess</b></span>
          </div>
          <nav>
            {NAV.map((n) => (
              <button key={n.page} className={'nav-item' + (route.page === n.page || (route.page === 'review' && n.page === 'archive') ? ' active' : '')} onClick={() => nav({ page: n.page } as Route)}>
                <Icon name={n.icon} />
                <span>{n.label}</span>
              </button>
            ))}
          </nav>
          <div className="sidebar-foot">
            <div className="side-stat"><span className="muted">Rating</span><b>{profile.rating}</b></div>
            <div className="side-stat"><span className="muted">Online</span><b>{profile.onlineRating ?? 800}</b></div>
            <div className="side-stat"><span className="muted">Puzzle</span><b>{profile.puzzleRating}</b></div>
            <div className="side-stat"><span className="muted">Serie</span><b>{currentStreak(profile.streakDays)} gg</b></div>
            <button className={'nav-item' + (route.page === 'settings' ? ' active' : '')} onClick={() => nav({ page: 'settings' })}>
              <Icon name="settings" />
              <span>Impostazioni</span>
            </button>
          </div>
        </aside>
        <main className="main" key={key}>
          <PageGuard>
            {route.page === 'home' && <Home />}
            {route.page === 'play' && <Play botId={route.botId} />}
            {route.page === 'online' && <Online />}
            {route.page === 'review' && <Review gameId={route.gameId} />}
            {route.page === 'analysis' && <Analysis fen={route.fen} pgn={route.pgn} gameId={route.gameId} ply={route.ply} />}
            {route.page === 'puzzles' && <Puzzles mode={route.mode} theme={route.theme} puzzleId={route.puzzleId} />}
            {route.page === 'learn' && <Learn stageId={route.stageId} lessonId={route.lessonId} />}
            {route.page === 'openings' && <Openings name={route.name} />}
            {route.page === 'archive' && <Archive />}
            {route.page === 'stats' && <Stats />}
            {route.page === 'settings' && <SettingsPage />}
          </PageGuard>
        </main>
        <BrilliantFx />
      </div>
    </NavCtx.Provider>
  );
}
