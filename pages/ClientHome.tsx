import React from 'react';
import { Camera, ArrowRight, ImageIcon } from 'lucide-react';

interface ClientHomeProps {
  onNavigateToCode: () => void;
}

const ClientHome: React.FC<ClientHomeProps> = ({ onNavigateToCode }) => {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col">
      {/* Navbar */}
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <Camera className="text-indigo-500" />
          <span>StudioSelect</span>
        </div>
        <button 
          onClick={onNavigateToCode}
          className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          Client Login
        </button>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute top-1/4 -left-12 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-12 w-80 h-80 bg-pink-600/10 rounded-full blur-3xl"></div>

        <div className="relative z-10 max-w-2xl animate-in fade-in zoom-in duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-medium text-indigo-300 mb-6">
                <ImageIcon size={14} />
                <span>Client Portal</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                Your memories, <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">perfectly selected.</span>
            </h1>
            
            <p className="text-slate-400 text-lg mb-10 max-w-lg mx-auto">
                Welcome to the Photo Selection Portal. Access your private gallery, view your event photos, and select your favorites securely.
            </p>

            <button
                onClick={onNavigateToCode}
                className="group bg-white text-slate-900 hover:bg-indigo-50 px-8 py-4 rounded-full font-bold text-lg transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] flex items-center gap-3 mx-auto"
            >
                Access My Gallery
                <ArrowRight className="group-hover:translate-x-1 transition-transform text-indigo-600" />
            </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-slate-600 text-sm">
        &copy; {new Date().getFullYear()} StudioSelect. All rights reserved.
      </footer>
    </div>
  );
};

export default ClientHome;