import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminCustomers from './pages/AdminCustomers';
import AdminEvents from './pages/AdminEvents';
import AdminEventDetail from './pages/AdminEventDetail';
import AdminProfile from './pages/AdminProfile';
import AdminSettings from './pages/AdminSettings';
import ClientHome from './pages/ClientHome';
import ClientLogin from './pages/ClientLogin';
import ClientGallery from './pages/ClientGallery';
import ClientSuccess from './pages/ClientSuccess';
import { isAuthenticated, logoutAdmin } from './services/storage';

// Manual Routing Logic
const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>('client-home');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [clientCode, setClientCode] = useState<string | null>(null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  useEffect(() => {
      setIsAdminLoggedIn(isAuthenticated());
  }, []);

  // Basic Hash listener for browser navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        if (hash === 'client-home' || hash === '') {
            setCurrentPath('client-home');
        } else if (hash === 'client-login') {
            setCurrentPath('client-login');
        } else if (hash.startsWith('/client/')) {
            const code = hash.split('/')[2];
            if(code) {
                setClientCode(code);
                setCurrentPath('client-gallery');
            }
        } else if (hash === 'admin') {
            setCurrentPath(isAuthenticated() ? 'dashboard' : 'admin-login');
        }
      }
    };
    
    window.addEventListener('hashchange', handleHashChange);
    if(!window.location.hash) window.location.hash = 'client-home';
    
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);
  
  const navigateTo = (path: string) => {
    setCurrentPath(path);
    // Just keeping URLs clean for demo
    if (path === 'client-home') window.location.hash = 'client-home';
  };

  const handleAdminLogout = () => {
      logoutAdmin();
      setIsAdminLoggedIn(false);
      navigateTo('client-home');
  };

  const handleAdminLoginSuccess = () => {
      setIsAdminLoggedIn(true);
      navigateTo('dashboard');
  };

  // --- RENDER LOGIC ---

  // 1. Client Flow (Public)
  if (currentPath === 'client-home') return <ClientHome onNavigateToCode={() => navigateTo('client-login')} />;
  if (currentPath === 'client-login') return <ClientLogin onLogin={(code) => { setClientCode(code); navigateTo('client-gallery'); }} />;
  if (currentPath === 'client-gallery' && clientCode) return <ClientGallery accessCode={clientCode} onLogout={() => { setClientCode(null); navigateTo('client-home'); }} onSuccess={() => navigateTo('client-success')} />;
  if (currentPath === 'client-success') return <ClientSuccess onGoHome={() => navigateTo('client-home')} />;

  // 2. Admin Authentication
  if (currentPath === 'admin-login') return <AdminLogin onLoginSuccess={handleAdminLoginSuccess} />;

  // 3. Admin Portal (Protected)
  if (isAdminLoggedIn) {
    let content;
    
    switch (currentPath) {
        case 'dashboard':
            content = <AdminDashboard />;
            break;
        case 'customers':
            content = <AdminCustomers />;
            break;
        case 'events':
            content = <AdminEvents onSelectEvent={(id) => { setSelectedEventId(id); navigateTo('event-detail'); }} />;
            break;
        case 'event-detail':
            if (selectedEventId) {
                content = <AdminEventDetail eventId={selectedEventId} onBack={() => navigateTo('events')} />;
            } else {
                content = <div>Error: No event selected</div>;
            }
            break;
        case 'profile':
            content = <AdminProfile />;
            break;
        case 'settings':
            content = <AdminSettings />;
            break;
        default:
            // Fallback to dashboard if logged in
            content = <AdminDashboard />;
    }

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans text-slate-900">
            <Sidebar activePage={currentPath === 'event-detail' ? 'events' : currentPath} onNavigate={navigateTo} onLogout={handleAdminLogout} />
            <main className="flex-1 w-full">
                {content}
            </main>
        </div>
    );
  }

  // Fallback
  return <ClientHome onNavigateToCode={() => navigateTo('client-login')} />;
};

export default App;
