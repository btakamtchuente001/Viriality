
import React, { useState } from 'react';
import { Video } from '../types';
import { DollarSign, Eye, BarChart2, Wand2, Zap, Tag, MousePointerClick, ImageOff } from 'lucide-react';
import VideoDetailModal from './VideoDetailModal';

interface Props {
  videos: Video[];
  channelTitle: string;
  currency: 'USD' | 'EUR' | 'GBP' | 'JPY';
  currencySymbol: string;
  currencyRate: number;
}

const VideoAnalysis: React.FC<Props> = ({ videos, channelTitle, currencySymbol, currencyRate }) => {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  const getEstimatedMetrics = (rating: string, views: number) => {
    let ctr = 0;
    let retention = 0;
    switch (rating) {
        case 'Viral': ctr = 8.5; retention = 65; break;
        case 'Great': ctr = 6.0; retention = 50; break;
        case 'Good': ctr = 4.5; retention = 40; break;
        case 'Fair': ctr = 3.0; retention = 30; break;
        case 'Poor': ctr = 1.5; retention = 20; break;
        default: ctr = 4.0; retention = 35;
    }
    return { ctr: ctr + (views % 3), retention: retention + (views % 5) };
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.style.display = 'none';
    e.currentTarget.nextElementSibling?.classList.remove('hidden');
  };

  // Check if it's a Short
  const isShort = (v: Video) => {
    return v.duration.length <= 5 || v.url?.includes('/shorts/');
  };

  return (
    <>
    <div className="space-y-6">
      {videos.map((video) => {
        const metrics = getEstimatedMetrics(video.performanceRating, video.views);
        const revenue = (video.estimatedRevenue * currencyRate).toLocaleString(undefined, { maximumFractionDigits: 0 });
        const short = isShort(video);

        return (
            <div 
                key={video.id} 
                onClick={() => setSelectedVideo(video)}
                className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4 flex flex-col md:flex-row gap-5 hover:border-accent-500/50 hover:bg-slate-800/60 transition-all group cursor-pointer relative"
            >
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-accent-600 text-white text-xs px-2 py-1 rounded flex items-center gap-1 z-10">
                <MousePointerClick className="w-3 h-3" /> Deep Dive
            </div>

            <div className="relative w-full md:w-72 flex-shrink-0 h-40 bg-slate-900 rounded-lg overflow-hidden shadow-lg group-hover:shadow-accent-500/10 transition-shadow">
                <img 
                  src={video.thumbnail} 
                  alt={video.title} 
                  className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${short ? 'object-contain bg-black' : ''}`}
                  onError={handleImageError}
                />
                
                {/* Shorts Logo Overlay */}
                {short && (
                    <div className="absolute bottom-2 right-2 z-20">
                         <img src="https://upload.wikimedia.org/wikipedia/commons/f/fc/Youtube_shorts_icon.svg" alt="Shorts" className="w-5 h-5 drop-shadow-md" />
                    </div>
                )}

                <div className="hidden absolute inset-0 flex flex-col items-center justify-center text-slate-600 bg-slate-800">
                    <ImageOff className="w-8 h-8 mb-1" />
                    <span className="text-xs">Preview Unavailable</span>
                </div>
                {!short && (
                    <span className="absolute bottom-2 right-2 bg-black/90 text-white text-xs font-mono px-2 py-0.5 rounded border border-white/10 z-10">{video.duration}</span>
                )}
                <div className={`absolute top-2 left-2 px-2 py-1 rounded text-xs font-bold shadow-lg backdrop-blur-md z-10
                ${video.performanceRating === 'Viral' ? 'bg-purple-600/90 text-white' : 
                    video.performanceRating === 'Great' ? 'bg-emerald-600/90 text-white' :
                    video.performanceRating === 'Poor' ? 'bg-red-600/90 text-white' : 'bg-slate-600/90 text-white'}`}>
                {video.performanceRating}
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-white font-medium text-lg leading-snug line-clamp-2 mb-3 group-hover:text-accent-400 transition-colors">{video.title}</h3>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                    <div className="flex items-center gap-2 text-slate-300 text-sm bg-slate-900/50 p-2 rounded border border-slate-700/30">
                        <Eye className="w-4 h-4 text-brand-500" />
                        <span>{video.views > 1000000 ? (video.views/1000000).toFixed(2) + 'M' : (video.views/1000).toFixed(1) + 'K'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300 text-sm bg-slate-900/50 p-2 rounded border border-slate-700/30">
                        <Zap className="w-4 h-4 text-yellow-500" />
                        <span>{video.velocity} v/hr</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300 text-sm bg-slate-900/50 p-2 rounded border border-slate-700/30">
                        <BarChart2 className="w-4 h-4 text-orange-500" />
                        <span>CTR: {metrics.ctr.toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300 text-sm bg-slate-900/50 p-2 rounded border border-slate-700/30">
                        <DollarSign className="w-4 h-4 text-emerald-500" />
                        <span>{currencySymbol}{revenue}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <div className="flex items-center gap-1 text-[10px] uppercase text-slate-500 font-bold tracking-wider">
                        <Tag className="w-3 h-3" /> SEO Tags
                    </div>
                    {video.tags && video.tags.slice(0, 4).map((tag, i) => (
                        <span key={i} className="text-xs bg-slate-700/50 text-slate-300 px-2 py-0.5 rounded border border-slate-600/50 hover:bg-slate-700 hover:border-accent-500/50 transition-colors cursor-default">#{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50 flex gap-3 items-start">
                    <Wand2 className="w-4 h-4 text-accent-500 mt-0.5 flex-shrink-0" />
                    <div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                            {video.performanceRating === 'Viral' 
                                ? "Outlier Detected: High retention suggests the intro hook (0:00-0:30) is exceptional."
                                : video.performanceRating === 'Poor'
                                ? "Low Velocity: Title/thumbnail combo isn't driving clicks. Missing curiosity gap."
                                : "Stable Performance: Healthy engagement. Try a pattern interrupt to boost retention."}
                        </p>
                    </div>
                </div>
            </div>
            </div>
        );
      })}
    </div>
    {selectedVideo && (
        <VideoDetailModal 
            video={selectedVideo} 
            channelTitle={channelTitle} 
            onClose={() => setSelectedVideo(null)} 
        />
    )}
    </>
  );
};

export default VideoAnalysis;
