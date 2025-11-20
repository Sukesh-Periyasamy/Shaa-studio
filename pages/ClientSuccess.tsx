import React from 'react';
import { CheckCircle, Home } from 'lucide-react';

interface ClientSuccessProps {
  onGoHome: () => void;
}

const ClientSuccess: React.FC<ClientSuccessProps> = ({ onGoHome }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-white rounded-3xl shadow-xl p-10 text-center border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-green-600 w-12 h-12" />
        </div>
        
        <h1 className="text-3xl font-bold text-slate-900 mb-4">Selection Submitted!</h1>
        
        <p className="text-slate-500 text-lg mb-8">
            Thank you! Your photo selection has been successfully received by the studio. We will now process your high-resolution images.
        </p>

        <div className="bg-gray-50 rounded-xl p-6 mb-8 text-sm text-slate-600">
            <p>You can close this window or return to the homepage.</p>
        </div>

        <button
            onClick={onGoHome}
            className="w-full py-3 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
        >
            <Home size={18} />
            Return to Home
        </button>
      </div>
    </div>
  );
};

export default ClientSuccess;