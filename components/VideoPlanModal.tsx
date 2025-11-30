
import React, { useState, useEffect } from 'react';
import { VideoPlan } from '../types';
import { generateVideoPlan } from '../services/youtubeService';
import { X, Copy, Check, Loader2, Sparkles, Image, Hash, Tag, FileText, Type } from 'lucide-react';

interface Props {
  idea: string;
  channelName: string;
  onClose: () => void;
}

const VideoPlanModal: React.FC<Props> = ({ idea, channelName, onClose }) => {
  const [plan, setPlan] = useState<VideoPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlan = async () => {
        const result = await generateVideoPlan(idea, channelName);
        setPlan(result);
        setIsLoading(false);
    };
    fetchPlan();
  }, [idea, channelName]);

  const copyToClipboard = (text: string, section: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900 sticky top-0 z-10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent-500" />
            Viral Blueprint
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {isLoading ? (
             <div className="flex-1 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="w-12 h-12 text-accent-500 animate-spin" />
                <p className="text-slate-400 animate-pulse">Designing your next viral hit...</p>
             </div>
        ) : !plan ? (
             <div className="p-8 text-center text-slate-400">Failed to generate plan. Please try again.</div>
        ) : (
             <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                
                {/* Title Section */}
                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2">
                            <Type className="w-4 h-4" /> Optimized Title
                        </h3>
                        <button onClick={() => copyToClipboard(plan.optimizedTitle, 'title')} className="text-slate-500 hover:text-white transition-colors">
                            {copiedSection === 'title' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                    </div>
                    <p className="text-xl font-bold text-white leading-tight">{plan.optimizedTitle}</p>
                </div>

                {/* Thumbnail Section */}
                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                    <div className="flex justify-between items-start mb-2">
                         <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2">
                            <Image className="w-4 h-4" /> Thumbnail Concept
                        </h3>
                    </div>
                    <div className="bg-slate-900/50 p-4 rounded border border-dashed border-slate-700 flex items-center gap-4">
                        <div className="w-16 h-9 bg-accent-900/20 border border-accent-500/30 rounded flex items-center justify-center flex-shrink-0">
                            <Image className="w-6 h-6 text-accent-500/50" />
                        </div>
                        <p className="text-sm text-slate-300 italic">{plan.thumbnailConcept}</p>
                    </div>
                </div>

                 {/* Description Section */}
                 <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2">
                            <FileText className="w-4 h-4" /> Description Hook
                        </h3>
                        <button onClick={() => copyToClipboard(plan.description, 'desc')} className="text-slate-500 hover:text-white transition-colors">
                            {copiedSection === 'desc' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                    </div>
                    <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-900 p-3 rounded">{plan.description}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Tags */}
                    <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2">
                                <Tag className="w-4 h-4" /> Tags
                            </h3>
                            <button onClick={() => copyToClipboard(plan.tags.join(','), 'tags')} className="text-slate-500 hover:text-white transition-colors">
                                {copiedSection === 'tags' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {plan.tags.map((tag, i) => (
                                <span key={i} className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded border border-slate-600">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Hashtags */}
                    <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2">
                                <Hash className="w-4 h-4" /> Hashtags
                            </h3>
                            <button onClick={() => copyToClipboard(plan.hashtags.join(' '), 'hash')} className="text-slate-500 hover:text-white transition-colors">
                                {copiedSection === 'hash' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                             {plan.hashtags.map((tag, i) => (
                                <span key={i} className="text-xs text-accent-400 font-bold">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

             </div>
        )}
      </div>
    </div>
  );
};

export default VideoPlanModal;
