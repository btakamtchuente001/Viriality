
import React, { useState, useEffect } from 'react';
import { ChannelProfile, Tab, AIStrategy, Currency, CURRENCY_RATES, CURRENCY_SYMBOLS, Recommendation } from '../types';
import { generateForecastData, parseStats } from '../services/youtubeService';
import { analyzeChannelWithGemini } from '../services/geminiService';
import MetricCard from './MetricCard';
import DetailedCharts from './DetailedCharts';
import VideoAnalysis from './VideoAnalysis';
import FuturizeTab from './FuturizeTab';
import AICoach from './AICoach';
import VideoPlanModal from './VideoPlanModal';
import { LayoutDashboard, Video as VideoIcon, TrendingUp, MessageSquare, ArrowLeft, Trophy, AlertTriangle, Lightbulb, ExternalLink, ListChecks, DollarSign, Globe, Sparkles } from 'lucide-react';

interface Props {
  profile: ChannelProfile;
  onReset: () => void;
}

const Dashboard: React.FC<Props> = ({ profile, onReset }) => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  const [aiStrategy, setAiStrategy] = useState<AIStrategy | null>(null);
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [currency, setCurrency] = useState<Currency>('USD');
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [selectedIdea, setSelectedIdea] = useState<string | null>(null);

  useEffect(() => {
    setForecastData(generateForecastData(profile.stats));
    analyzeChannelWithGemini(profile).then((strategy) => {
        setAiStrategy(strategy);
        if (strategy?.recommendations) {
            setRecommendations(strategy.recommendations);
        }
    }).catch(console.error);
  }, [profile]);

  const tabs = [
    { id: Tab.DASHBOARD, label: 'Overview', icon: LayoutDashboard },
    { id: Tab.VIDEOS, label: 'Video Audit', icon: VideoIcon },
    { id: Tab.FUTURIZE, label: 'Futurize', icon: TrendingUp },
    { id: Tab.RECOMMENDATIONS, label: 'Action Plan', icon: ListChecks },
    { id: Tab.COACH, label: 'AI Coach', icon: MessageSquare },
  ];

  // Currency Converter Utility
  const convertMoney = (valStr: string | undefined) => {
      if (!valStr || valStr === 'N/A') return 'N/A';
      // Parse ranges like "$2.5K - $40K"
      const rate = CURRENCY_RATES[currency];
      const symbol = CURRENCY_SYMBOLS[currency];
      
      return valStr.replace(/\$([\d\.]+[KMB]?)/g, (match, p1) => {
          let num = parseFloat(p1.replace(/[KMB]/g, ''));
          if (p1.includes('K')) num *= 1000;
          if (p1.includes('M')) num *= 1000000;
          if (p1.includes('B')) num *= 1000000000;
          
          const converted = num * rate;
          const formatted = new Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 }).format(converted);
          return `${symbol}${formatted}`;
      });
  };

  const uploadFreqText = profile.stats.consistencyScore > 70 ? "Consistent" : "Irregular";
  const freqValue = uploadFreqText === "Consistent" ? "~3-4 / week" : "~1 / week";

  const handleRecommendationToggle = (index: number) => {
      const newRecs = [...recommendations];
      if (newRecs[index].status === 'Completed') {
          newRecs[index].status = 'Pending';
      } else {
          newRecs[index].status = 'Completed';
      }
      setRecommendations(newRecs);
  };

  return (
    <div className="min-h-screen pb-12 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <button onClick={onReset} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
               <ArrowLeft className="w-5 h-5" />
             </button>
             <div className="flex items-center gap-3">
               <img src={profile.avatar} alt={profile.handle} className="w-10 h-10 rounded-full border border-slate-700 bg-slate-800 object-cover" />
               <div>
                 <h1 className="text-white font-bold leading-tight flex items-center gap-2">
                    {profile.title}
                    <a 
                        href={`https://www.youtube.com/channel/${profile.id}`} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        onClick={(e) => e.stopPropagation()}
                        className="text-slate-500 hover:text-red-500 transition-colors"
                    >
                        <ExternalLink className="w-3 h-3" />
                    </a>
                 </h1>
                 <p className="text-slate-400 text-xs">{profile.stats.subscribers.toLocaleString()} subscribers</p>
               </div>
             </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Currency Toggle */}
            <div className="hidden md:flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                {(['USD', 'EUR', 'GBP', 'JPY'] as Currency[]).map((c) => (
                    <button 
                        key={c} 
                        onClick={() => setCurrency(c)}
                        className={`px-2 py-1 text-xs font-bold rounded ${currency === c ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        {c}
                    </button>
                ))}
            </div>

            <div className="hidden md:flex items-center gap-1 bg-slate-800/50 p-1 rounded-xl border border-slate-700">
                {tabs.map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                </button>
                ))}
            </div>
          </div>
        </div>
      </header>
      
      {/* SocialBlade Style Strip */}
      <div className="bg-slate-900 border-b border-slate-800 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4 py-6 min-w-[800px]">
            <div className="flex flex-col md:flex-row gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                {/* Grade Badge */}
                <div className="flex items-center gap-4 pr-6 min-w-[200px]">
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-3xl font-black text-white shadow-lg 
                        ${profile.stats.socialBlade.grade.includes('A') ? 'bg-gradient-to-br from-emerald-400 to-green-600 shadow-emerald-500/20' : 
                          profile.stats.socialBlade.grade.includes('B') ? 'bg-gradient-to-br from-yellow-400 to-orange-500 shadow-orange-500/20' :
                          'bg-slate-700'}`}>
                        {profile.stats.socialBlade.grade}
                    </div>
                    <div>
                        <div className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Grade</div>
                        <div className="text-white font-bold">
                            {profile.stats.socialBlade.grade.includes('A') ? "Excellent" : 
                             profile.stats.socialBlade.grade.includes('B') ? "Good" : "Average"}
                        </div>
                    </div>
                </div>

                {/* Ranks Grid */}
                <div className="grid grid-cols-4 gap-6 px-6 flex-1 text-center md:text-left">
                    <div>
                        <div className="text-2xl font-bold text-white">{profile.stats.socialBlade.subscriberRank}</div>
                        <div className="text-xs text-slate-500 uppercase tracking-wide">Sub Rank</div>
                        <div className="h-1 w-full bg-slate-800 mt-2 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 w-[70%] rounded-full"></div></div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-white">{profile.stats.socialBlade.videoViewRank}</div>
                        <div className="text-xs text-slate-500 uppercase tracking-wide">View Rank</div>
                        <div className="h-1 w-full bg-slate-800 mt-2 rounded-full overflow-hidden"><div className="h-full bg-blue-500 w-[60%] rounded-full"></div></div>
                    </div>
                    <div>
                        <div className="text-2xl font-bold text-white flex items-center gap-1 justify-center md:justify-start text-emerald-400">
                            {profile.stats.socialBlade.subsLast30Days} <TrendingUp className="w-3 h-3" />
                        </div>
                        <div className="text-xs text-slate-500 uppercase tracking-wide">Subs (30d)</div>
                    </div>
                    <div>
                         <div className="text-2xl font-bold text-white flex items-center gap-1 justify-center md:justify-start text-emerald-400">
                             {profile.stats.socialBlade.viewsLast30Days} <TrendingUp className="w-3 h-3" />
                         </div>
                        <div className="text-xs text-slate-500 uppercase tracking-wide">Views (30d)</div>
                    </div>
                </div>
            </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8 flex-1">
        {activeTab === Tab.DASHBOARD && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Top Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard 
                title="Money Made (Est.)" 
                value={convertMoney(profile.stats.socialBlade.estMonthlyEarnings)} 
                color="green"
                subValue={`Yearly: ${convertMoney(profile.stats.socialBlade.estYearlyEarnings)}`}
              />
              <MetricCard 
                title="Avg Views / Video" 
                value={profile.stats.avgViewsPerVideo.toLocaleString()} 
                color="accent"
                trend="up"
                trendValue="+5.2%"
              />
              <MetricCard 
                title="Fan Interaction" 
                value={`${profile.stats.engagementRate}%`} 
                color="orange"
                tooltip="(Likes + Comments) / Views"
              />
               <MetricCard 
                title="Upload Frequency" 
                value={freqValue} 
                color="brand"
                subValue={uploadFreqText}
              />
            </div>

            {/* AI Audit Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <DetailedCharts data={forecastData} currency={currency} currencySymbol={CURRENCY_SYMBOLS[currency]} />
                
                {/* AI Strategy Cards */}
                <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-6">
                   <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                     <Lightbulb className="w-5 h-5 text-yellow-400" />
                     AI Strategy Audit
                   </h2>
                   
                   {!aiStrategy ? (
                     <div className="flex items-center justify-center h-40 text-slate-500 animate-pulse">
                       Generating AI Insights...
                     </div>
                   ) : (
                     <div className="grid md:grid-cols-3 gap-4">
                       <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl relative">
                         <div className="absolute top-2 right-2 text-emerald-500"><TrendingUp className="w-4 h-4"/></div>
                         <h3 className="font-semibold text-emerald-400 mb-2 flex items-center gap-2">Strengths</h3>
                         <ul className="text-sm text-slate-300 space-y-1 list-disc pl-4">
                           {aiStrategy.audit.strengths.slice(0,3).map((s, i) => <li key={i}>{s}</li>)}
                         </ul>
                       </div>
                       
                       <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl relative">
                         <div className="absolute top-2 right-2 text-red-500"><AlertTriangle className="w-4 h-4"/></div>
                         <h3 className="font-semibold text-red-400 mb-2 flex items-center gap-2">Weaknesses</h3>
                         <ul className="text-sm text-slate-300 space-y-1 list-disc pl-4">
                           {aiStrategy.audit.weaknesses.slice(0,3).map((s, i) => <li key={i}>{s}</li>)}
                         </ul>
                       </div>

                       <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl relative">
                         <div className="absolute top-2 right-2 text-blue-500"><Trophy className="w-4 h-4"/></div>
                         <h3 className="font-semibold text-blue-400 mb-2 flex items-center gap-2">Opportunities</h3>
                         <ul className="text-sm text-slate-300 space-y-1 list-disc pl-4">
                           {aiStrategy.audit.opportunities.slice(0,3).map((s, i) => <li key={i}>{s}</li>)}
                         </ul>
                       </div>
                     </div>
                   )}
                </div>
              </div>

              {/* Sidebar: Next Ideas */}
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-6 relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-accent-600/20 blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none"></div>
                   <h3 className="text-lg font-bold text-white mb-4">Viral Ideas Generator</h3>
                   {!aiStrategy ? (
                      <div className="space-y-2">
                        <div className="h-8 bg-slate-700/50 rounded animate-pulse"></div>
                        <div className="h-8 bg-slate-700/50 rounded animate-pulse"></div>
                        <div className="h-8 bg-slate-700/50 rounded animate-pulse"></div>
                      </div>
                   ) : (
                     <ul className="space-y-3 relative z-10">
                       {aiStrategy.nextVideoIdeas.map((idea, i) => (
                         <li 
                            key={i} 
                            onClick={() => setSelectedIdea(idea)}
                            className="flex gap-3 items-start p-3 bg-slate-800/80 rounded-lg border border-slate-700/50 hover:border-accent-500/50 hover:bg-slate-800 transition-all cursor-pointer group"
                         >
                           <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent-500/20 text-accent-400 flex items-center justify-center text-xs font-bold group-hover:bg-accent-500 group-hover:text-white transition-colors">{i+1}</span>
                           <span className="text-sm text-slate-200 group-hover:text-white flex-1">{idea}</span>
                           <Sparkles className="w-4 h-4 text-slate-600 group-hover:text-accent-400 opacity-0 group-hover:opacity-100 transition-all" />
                         </li>
                       ))}
                     </ul>
                   )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === Tab.VIDEOS && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold text-white mb-6">Deep Dive Video Audit</h2>
            <VideoAnalysis 
                videos={profile.recentVideos} 
                channelTitle={profile.title}
                currency={currency} 
                currencySymbol={CURRENCY_SYMBOLS[currency]} 
                currencyRate={CURRENCY_RATES[currency]} 
            />
          </div>
        )}

        {activeTab === Tab.FUTURIZE && (
           <FuturizeTab profile={profile} currency={currency} currencySymbol={CURRENCY_SYMBOLS[currency]} currencyRate={CURRENCY_RATES[currency]} />
        )}

        {activeTab === Tab.RECOMMENDATIONS && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h2 className="text-2xl font-bold text-white mb-6">Prioritized Action Plan</h2>
                <div className="space-y-4">
                    {recommendations.length === 0 ? (
                         <div className="text-center text-slate-500 py-20">Analyzing data points...</div>
                    ) : (
                        recommendations.map((rec, i) => (
                            <div key={i} className={`bg-slate-800/40 border p-5 rounded-xl flex flex-col md:flex-row gap-5 items-start transition-all duration-300 ${rec.status === 'Completed' ? 'border-emerald-500/30 bg-emerald-900/10' : 'border-slate-700/50'}`}>
                                <div className={`flex-shrink-0 px-3 py-1 rounded text-xs font-bold uppercase tracking-wide 
                                    ${rec.priority === 'High' ? 'bg-red-500/20 text-red-400' : rec.priority === 'Medium' ? 'bg-orange-500/20 text-orange-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                                    {rec.priority} Priority
                                </div>
                                <div className="flex-1">
                                    <h3 className={`text-lg font-bold text-white mb-1 ${rec.status === 'Completed' ? 'line-through text-slate-500' : ''}`}>{rec.title}</h3>
                                    <p className={`text-slate-400 text-sm mb-3 ${rec.status === 'Completed' ? 'text-slate-600' : ''}`}>{rec.description}</p>
                                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-accent-400 bg-accent-900/30 px-2 py-1 rounded">
                                        <TrendingUp className="w-3 h-3" /> Impact: {rec.impact}
                                    </div>
                                </div>
                                <button 
                                    onClick={() => handleRecommendationToggle(i)}
                                    className={`self-center text-xs px-4 py-2 rounded-lg transition-colors flex items-center gap-2
                                    ${rec.status === 'Completed' ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}
                                >
                                    {rec.status === 'Completed' ? 'Completed' : 'Mark Done'}
                                </button>
                            </div>
                        ))
                    )}
                </div>
             </div>
        )}

        {activeTab === Tab.COACH && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
            <AICoach profile={profile} />
          </div>
        )}
      </main>

      {/* Modals */}
      {selectedIdea && (
          <VideoPlanModal 
             idea={selectedIdea} 
             channelName={profile.title} 
             onClose={() => setSelectedIdea(null)} 
          />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900 mt-auto py-8">
         <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 gap-4">
             <div>
                 <p>&copy; 2024 VirialityGPT. AI-Powered Analytics.</p>
                 <p className="mt-1">Data is estimated based on public information.</p>
             </div>
             <div className="flex gap-6">
                 <a href="#" className="hover:text-white">Terms of Service</a>
                 <a href="#" className="hover:text-white">Privacy Policy</a>
                 <a href="#" className="hover:text-white">Disclaimer</a>
             </div>
         </div>
      </footer>
    </div>
  );
};

export default Dashboard;
