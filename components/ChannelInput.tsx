import React, { useState } from 'react';
import { Search, Youtube } from 'lucide-react';

interface Props {
  onSearch: (handle: string) => void;
  isLoading: boolean;
}

const ChannelInput: React.FC<Props> = ({ onSearch, isLoading }) => {
  const [handle, setHandle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (handle.trim()) {
      onSearch(handle);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="bg-gradient-to-r from-accent-500 to-brand-500 p-4 rounded-full mb-8 shadow-[0_0_40px_rgba(139,92,246,0.3)] animate-pulse">
        <Youtube className="w-12 h-12 text-white" />
      </div>
      <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
        VirialityGPT
      </h1>
      <p className="text-slate-400 text-lg mb-8 max-w-xl">
        The AI-powered coach that audits your channel, predicts your earnings, and plans your next viral hit.
      </p>

      <form onSubmit={handleSubmit} className="w-full max-w-lg relative">
        <input
          type="text"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder="Enter YouTube Handle (e.g. @MrBeast)"
          className="w-full bg-slate-800/50 border border-slate-700 text-white pl-12 pr-4 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-all shadow-lg backdrop-blur-sm"
          disabled={isLoading}
        />
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
        <button
          type="submit"
          disabled={isLoading || !handle}
          className="absolute right-2 top-2 bottom-2 bg-accent-600 hover:bg-accent-500 text-white px-6 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Audit
        </button>
      </form>

      <p className="mt-6 text-xs text-slate-500">
        Analyzing public data. No login required.
      </p>
    </div>
  );
};

export default ChannelInput;