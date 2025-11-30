import React, { useState } from 'react';
import ChannelInput from './components/ChannelInput';
import Dashboard from './components/Dashboard';
import LoadingScreen from './components/LoadingScreen';
import { ChannelProfile } from './types';
import { fetchChannelData } from './services/youtubeService';

const App: React.FC = () => {
  const [profile, setProfile] = useState<ChannelProfile | null>(null);
  const [tempProfile, setTempProfile] = useState<ChannelProfile | null>(null);
  
  // State machine: 'idle' -> 'searching' (API call) -> 'complete' (Success animation) -> 'idle' (Show Dashboard)
  const [loadingState, setLoadingState] = useState<'idle' | 'searching' | 'complete'>('idle');

  const handleSearch = async (handle: string) => {
    setLoadingState('searching');
    try {
      const data = await fetchChannelData(handle);
      setTempProfile(data);
      // Once data is ready, switch loading screen to 'complete' state
      setLoadingState('complete');
    } catch (error) {
      console.error("Failed to fetch channel", error);
      alert("Could not load channel data. Please check the handle and try again.");
      setLoadingState('idle');
    }
  };

  const handleAnimationComplete = () => {
    // Animation is done, checkmark shown, now mount the dashboard
    if (tempProfile) {
        setProfile(tempProfile);
        setTempProfile(null);
    }
    setLoadingState('idle');
  };

  const handleReset = () => {
    setProfile(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-accent-500/30">
      
      {loadingState !== 'idle' && (
        <LoadingScreen 
            status={loadingState === 'searching' ? 'searching' : 'complete'} 
            onAnimationComplete={handleAnimationComplete} 
        />
      )}

      {!profile ? (
        // Only show input if we are NOT loading and don't have a profile yet
        loadingState === 'idle' && (
             <ChannelInput onSearch={handleSearch} isLoading={false} />
        )
      ) : (
        // Only show dashboard if we have a profile and are done loading
        loadingState === 'idle' && (
            <Dashboard profile={profile} onReset={handleReset} />
        )
      )}
    </div>
  );
};

export default App;