import React, { useState, useEffect } from 'react';
import { Check, Loader2, Cpu, Wifi, Database, Search } from 'lucide-react';

interface Props {
  status: 'searching' | 'complete';
  onAnimationComplete: () => void;
}

const LoadingScreen: React.FC<Props> = ({ status, onAnimationComplete }) => {
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12); // Estimated 12 seconds for full AI Deep Search
  const [messageIndex, setMessageIndex] = useState(0);

  const messages = [
    "Establishing secure connection to public databases...",
    "Extracting video metadata and engagement metrics...",
    "Running deep-learning revenue prediction models...",
    "Analyzing thumbnail composition and CTR patterns...",
    "Comparing against niche competitors...",
    "Generating viral growth strategy...",
    "Finalizing Viriality report..."
  ];

  // Timer and Progress Logic
  useEffect(() => {
    if (status === 'complete') {
      setProgress(100);
      setTimeLeft(0);
      const timeout = setTimeout(() => {
        onAnimationComplete();
      }, 1500); // Wait 1.5s after success to show the checkmark
      return () => clearTimeout(timeout);
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) return 1; // Stuck at 1s until data arrives
        return prev - 1;
      });
    }, 1000);

    const progressTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return 95; // Stuck at 95% until data arrives
        return prev + (100 / 120); // Smooth increments
      });
    }, 100);

    const messageTimer = setInterval(() => {
        setMessageIndex(prev => (prev + 1) % messages.length);
    }, 2000);

    return () => {
      clearInterval(timer);
      clearInterval(progressTimer);
      clearInterval(messageTimer);
    };
  }, [status, onAnimationComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-4">
      {/* Background Grid Effect */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20 pointer-events-none"></div>

      <div className="relative">
        {/* Outer Rotating Ring */}
        <div className={`absolute -inset-8 border-2 border-dashed border-slate-700 rounded-full w-48 h-48 m-auto animate-[spin_10s_linear_infinite] ${status === 'complete' ? 'border-emerald-500/50' : ''}`}></div>
        
        {/* Middle Rotating Ring (Counter-Clockwise) */}
        <div className={`absolute -inset-4 border border-accent-500/30 rounded-full w-40 h-40 m-auto animate-[spin_4s_linear_infinite_reverse] ${status === 'complete' ? 'border-emerald-500/50' : ''}`}></div>

        {/* Central Container */}
        <div className="relative z-10 w-32 h-32 bg-slate-900 rounded-full flex items-center justify-center border-2 border-slate-700 shadow-[0_0_50px_rgba(139,92,246,0.2)]">
          {status === 'searching' ? (
            <div className="relative">
              <Cpu className="w-12 h-12 text-accent-500 animate-pulse" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-400 rounded-full animate-ping"></div>
            </div>
          ) : (
            <div className="animate-in zoom-in duration-300">
              <div className="bg-emerald-500 rounded-full p-2 shadow-lg shadow-emerald-500/50">
                <Check className="w-10 h-10 text-white stroke-[3]" />
              </div>
            </div>
          )}
        </div>

        {/* Status Icons Floating */}
        {status === 'searching' && (
            <>
                <Wifi className="absolute top-0 -right-12 text-slate-600 w-5 h-5 animate-pulse delay-75" />
                <Database className="absolute bottom-0 -left-12 text-slate-600 w-5 h-5 animate-pulse delay-150" />
                <Search className="absolute -bottom-8 right-0 text-slate-600 w-5 h-5 animate-pulse delay-300" />
            </>
        )}
      </div>

      {/* Text Content */}
      <div className="mt-12 text-center space-y-4 max-w-md relative z-10">
        {status === 'searching' ? (
          <>
            <h2 className="text-2xl font-bold text-white tracking-tight animate-pulse">
              System Audit in Progress
            </h2>
            <div className="h-8 flex items-center justify-center">
                 <p className="text-accent-400 text-sm font-mono tracking-wide animate-in fade-in slide-in-from-bottom-2 key={messageIndex}">
                    {messages[messageIndex]}
                 </p>
            </div>
            
            <div className="flex items-center justify-center gap-2 mt-2">
                 <span className="text-slate-500 text-xs uppercase tracking-widest">Estimated Time:</span>
                 <span className="text-white font-mono font-bold text-lg tabular-nums">00:{timeLeft.toString().padStart(2, '0')}</span>
            </div>

            {/* Progress Bar */}
            <div className="w-64 h-1 bg-slate-800 rounded-full mx-auto mt-6 overflow-hidden">
                <div 
                    className="h-full bg-gradient-to-r from-accent-600 to-cyan-500 transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
          </>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl font-bold text-white mb-2">Analysis Complete</h2>
            <p className="text-emerald-400 text-sm">Report generated successfully.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoadingScreen;