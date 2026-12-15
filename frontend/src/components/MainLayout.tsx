import React from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(() =>
    window.matchMedia('(min-width: 1024px)').matches,
  );

  React.useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const syncSidebar = (event: MediaQueryListEvent) => setIsSidebarOpen(event.matches);
    media.addEventListener('change', syncSidebar);
    return () => media.removeEventListener('change', syncSidebar);
  }, []);

  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
  }, [location.pathname]);

  const toggleSidebar = () => setIsSidebarOpen((open) => !open);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
        event.preventDefault();
        toggleSidebar();
      }
      if (event.key === 'Escape' && window.innerWidth < 1024) setIsSidebarOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="workspace-shell">
      <div
        className={`sidebar-scrim ${isSidebarOpen ? 'is-visible' : ''}`}
        onClick={() => setIsSidebarOpen(false)}
        aria-hidden="true"
      />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className={`workspace-main-column ${isSidebarOpen ? '' : 'is-expanded'}`}>
        <TopNav isSidebarOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
        <main className="workspace-content">
          <div className="mx-auto w-full">{children}</div>
        </main>
        <footer className="workspace-footer">
          <span>SECUREVAULT · PRIVATE FILE WORKSPACE</span>
          <span>AES-256-GCM · PBKDF2-SHA256</span>
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;
