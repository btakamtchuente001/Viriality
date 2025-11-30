
import React, { useState, useEffect } from 'react';
import { Video, VideoDetails } from '../types';
import { fetchVideoDeepDive } from '../services/youtubeService';
import { X, MessageSquare, Tag, FileText, Loader2, AlertCircle } from 'lucide-react';

interface Props {
  video: Video;
  channelTitle: string;
  onClose: () => void;
}

const VideoDetailModal: React.FC<Props> = ({ video, channelTitle, onClose }) => {
  const [details, setDetails] = useState<VideoDetails | null>(video.details || null);
  const [isLoading, setIsLoading] = useState(!video.details);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (details) return;

    let isMounted = true;
    setIsLoading(true);

    const loadData = async () => {
        try {
            const data = await fetchVideoDeepDive(video.title, channelTitle);
            if (isMounted) {
                if (data) {
                    setDetails(data);
                } else {
                    setError(true);
                }
                setIsLoading(false);
            }
        } catch (e) {
            console.error(e);
            if (isMounted) {
                setError(true);
                setIsLoading(false);
            }
        }
    };

    loadData();

    return () => { isMounted = false; };
  }, [video, channelTitle]);

  if (!video) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-5xl h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900 sticky top-0 z-10">
          <div>
              <h2 className="text-xl font-bold text-white line-clamp-1">{video.title}</h2>
              <div className="flex gap-4 text-xs text-slate-400 mt-1">
                  <span>{video.views.toLocaleString()} Views</span>
                  <span>{video.likes.toLocaleString()} Likes</span>
                  <span>{video.publishedAt}</span>
              </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {/* Loading State */}
        {isLoading && (
            <div className="flex-1 flex flex-col items-center justify-center space-y-4">
                <div className="relative">
                    <div className="absolute inset-0 bg-accent-500 blur-xl opacity-20 animate-pulse"></div>
                    <Loader2 className="w-12 h-12 text-accent-500 animate-spin relative z-10" />
                </div>
                <p className="text-slate-400 animate-pulse">Running Deep Dive Analysis...</p>
                <div className="flex gap-2 text-xs text-slate-500">
                    <span className="bg-slate-800 px-2 py-1 rounded border border-slate-700">Searching Web</span>
                    <span className="bg-slate-800 px-2 py-1 rounded border border-slate-700">Analyzing Transcript</span>
                    <span className="bg-slate-800 px-2 py-1 rounded border border-slate-700">Checking SEO</span>
                </div>
            </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
            <div className="flex-1 flex flex-col items-center justify-center space-y-4 text-center p-8">
                <AlertCircle className="w-12 h-12 text-red-500" />
                <h3 className="text-lg font-bold text-white">Analysis Failed</h3>
                <p className="text-slate-400 max-w-md">We couldn't retrieve the deep dive data for this video. This might be due to privacy settings or connection issues.</p>
                <button onClick={onClose} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors">
                    Close
                </button>
            </div>
        )}

        {/* Content */}
        {!isLoading && details && (
            <div className="flex-1 overflow-y-auto p-6 space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                
                {/* Top Section: Player & Transcript Analysis */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <div className="relative rounded-xl overflow-hidden border border-slate-700 shadow-lg aspect-video">
                            <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex items-end p-4">
                                <span className="bg-accent-600 text-white text-xs font-bold px-2 py-1 rounded shadow-lg">
                                    {video.performanceRating} Performance
                                </span>
                            </div>
                        </div>
                        
                        <div className="mt-4 grid grid-cols-2 gap-4">
                            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                                <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Intro Hook Score</div>
                                <div className="text-3xl font-bold text-emerald-400">{details.hookScore}/100</div>
                            </div>
                            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                                <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Pacing Score</div>
                                <div className="text-3xl font-bold text-brand-400">{details.pacingScore}/100</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-800/30 p-6 rounded-xl border border-slate-700/50 flex flex-col">
                        <h3 className="flex items-center gap-2 text-lg font-bold text-white mb-4">
                            <FileText className="w-5 h-5 text-accent-500" />
                            AI Content Transcript Analysis
                        </h3>
                        <p className="text-slate-300 leading-relaxed text-sm flex-1">
                            {details.transcriptSummary}
                        </p>
                        
                        <div className="mt-6 pt-6 border-t border-slate-700/50">
                            <h4 className="flex items-center gap-2 text-sm font-bold text-white mb-3">
                                <Tag className="w-4 h-4 text-brand-500" />
                                Viral SEO Tags Recommender
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {details.recommendedTags.map((tag, i) => (
                                    <span key={i} className="px-3 py-1 bg-brand-900/30 text-brand-300 border border-brand-500/30 rounded-full text-xs hover:bg-brand-500 hover:text-white cursor-pointer transition-colors select-all">
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sentiment Section */}
                <div className="bg-slate-800/20 p-6 rounded-xl border border-slate-700/50">
                    <h3 className="flex items-center gap-2 text-lg font-bold text-white mb-4">
                        <MessageSquare className="w-5 h-5 text-orange-500" />
                        Audience Sentiment Summary
                    </h3>
                    
                    <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700 text-slate-300 text-sm leading-relaxed">
                        {details.sentimentSummary}
                    </div>
                    <div className="mt-2 text-xs text-slate-500 italic">
                        * Based on public sentiment analysis. Actual YouTube comments are private and cannot be scraped directly.
                    </div>
                </div>

            </div>
        )}
      </div>
    </div>
  );
};

export default VideoDetailModal;
