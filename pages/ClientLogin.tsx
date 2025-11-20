import React, { useState } from 'react';
import { getEventByCode } from '../services/storage';
import { Camera, ArrowRight, AlertCircle } from 'lucide-react';

interface ClientLoginProps {
  onLogin: (code: string) => void;
}

const ClientLogin: React.FC<ClientLoginProps> = ({ onLogin }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const event = await getEventByCode(code.trim());
    setLoading(false);

    if (event) {
      onLogin(event.accessCode);
    } else {
      setError('Invalid event code. Please check and try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex flex-col items-center justify-center p-6 text-white">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/10 shadow-2xl">
        <div className="flex justify-center mb-6">
            <div className="bg-indigo-600 p-3 rounded-xl shadow-lg shadow-indigo-500/30">
                <Camera size={32} className="text-white" />
            </div>
        </div>
        
        <h1 className="text-2xl font-bold text-center mb-2">Client Gallery Access</h1>
        <p className="text-center text-slate-300 text-sm mb-8">Enter your unique event code to view your photos.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <input 
                    type="text"
                    className="w-full bg-slate-800/50 border border-slate-600 rounded-xl px-4 py-3 text-center text-xl font-mono tracking-widest placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    placeholder="ENTER CODE"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                />
            </div>

            {error && (
                <div className="flex items-center gap-2 text-red-400 text-sm justify-center bg-red-900/20 p-2 rounded-lg">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            <button 
                type="submit"
                disabled={loading || !code}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group"
            >
                {loading ? 'Verifying...' : 'Access Gallery'}
                {!loading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>
        </form>
      </div>
      <p className="mt-8 text-slate-500 text-xs">Powered by StudioSelect</p>
    </div>
  );
};

export default ClientLogin;