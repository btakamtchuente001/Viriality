
import React, { useState, useRef, useEffect } from 'react';
import { ChannelProfile, ChatMessage, ChatSession } from '../types';
import { chatWithCoach } from '../services/geminiService';
import { Send, Bot, User, ChevronDown, ChevronRight, Loader2, Sparkles, MessageSquare, Plus, Clock, Terminal } from 'lucide-react';

interface Props {
  profile: ChannelProfile;
}

// Typewriter Effect Component
const TypewriterText: React.FC<{ text: string, onComplete?: () => void }> = ({ text, onComplete }) => {
    const [displayedText, setDisplayedText] = useState('');
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (index < text.length) {
            const timeout = setTimeout(() => {
                setDisplayedText(prev => prev + text[index]);
                setIndex(prev => prev + 1);
            }, 10); // Speed of typing
            return () => clearTimeout(timeout);
        } else if (onComplete) {
            onComplete();
        }
    }, [index, text, onComplete]);

    return <MarkdownRenderer content={displayedText} />;
};

const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  const renderContent = (text: string) => {
    let html = text
      .replace(/^### (.*$)/gim, '<h3 class="text-sm font-bold text-white mt-3 mb-1">$1</h3>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-accent-300 font-semibold">$1</strong>')
      .replace(/^- (.*$)/gim, '<li class="ml-4 list-disc text-slate-300 mb-1">$1</li>')
      .replace(/\n/gim, '<br />');
    return { __html: html };
  };
  return <div className="markdown-content text-sm leading-relaxed" dangerouslySetInnerHTML={renderContent(content)} />;
};

const ThinkingAccordion: React.FC<{ steps: string[] }> = ({ steps }) => {
  const [isOpen, setIsOpen] = useState(true);
  if (steps.length === 0) return null;

  return (
    <div className="mb-2 w-full max-w-2xl bg-slate-900/50 border border-slate-800 rounded-lg overflow-hidden">
      <button onClick={() => setIsOpen(!isOpen)} className="flex items-center w-full gap-2 text-[10px] uppercase tracking-wider font-semibold text-slate-500 hover:text-slate-300 p-2 bg-slate-900/80">
        <Loader2 className="w-3 h-3 animate-spin" /> Process {isOpen ? <ChevronDown className="w-3 h-3 ml-auto" /> : <ChevronRight className="w-3 h-3 ml-auto" />}
      </button>
      {isOpen && (
        <div className="p-2 space-y-1">
          {steps.map((step, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs text-slate-400 font-mono animate-in slide-in-from-left-2 fade-in duration-300">
               <span className="w-1.5 h-1.5 rounded-full bg-accent-500"></span> {step}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const AICoach: React.FC<Props> = ({ profile }) => {
  const [sessions, setSessions] = useState<ChatSession[]>([
      { id: '1', title: 'Viral Strategy Plan', date: 'Just now' }
  ]);
  const [activeSession, setActiveSession] = useState('1');
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: `Hi! I'm ready to analyze **${profile.title}**. Ask me about viral growth, revenue, or content strategy.`,
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [thinkingSteps, setThinkingSteps] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, thinkingSteps, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    setThinkingSteps(['Initializing strategy engine...']);

    try {
      const history = messages.map(m => `${m.role}: ${m.text}`);
      const thinkingTimer = setInterval(() => {
        const steps = ["Analyzing trends...", "Checking competitors...", "Optimizing hook..."];
        const random = steps[Math.floor(Math.random() * steps.length)];
        setThinkingSteps(prev => (!prev.includes(random) && prev.length < 4 ? [...prev, random] : prev));
      }, 1000);

      const rawResponse = await chatWithCoach(history, userMsg.text, profile);
      clearInterval(thinkingTimer);

      const thoughtsMatch = rawResponse.match(/<thoughts>([\s\S]*?)<\/thoughts>/);
      const responseMatch = rawResponse.match(/<response>([\s\S]*?)<\/response>/);
      
      let finalThoughts = thinkingSteps;
      if (thoughtsMatch) {
         finalThoughts = thoughtsMatch[1].match(/<step>(.*?)<\/step>/g)?.map(s => s.replace(/<\/?step>/g, '')) || thinkingSteps;
      }
      const finalText = responseMatch ? responseMatch[1].trim() : rawResponse.replace(/<thoughts>[\s\S]*?<\/thoughts>/, '').trim();

      setMessages(prev => [...prev, { role: 'model', text: finalText, timestamp: Date.now(), thoughts: finalThoughts }]);
      setThinkingSteps([]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: "Error connecting to AI.", timestamp: Date.now() }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-[700px] bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      
      {/* Sidebar */}
      <div className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 p-4">
        <button className="flex items-center gap-2 w-full bg-accent-600 hover:bg-accent-500 text-white p-3 rounded-lg transition-colors font-medium text-sm mb-6 shadow-lg shadow-accent-600/20">
            <Plus className="w-4 h-4" /> New Strategy Chat
        </button>

        <div className="flex-1 overflow-y-auto space-y-2">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 px-2">History</div>
            {sessions.map(session => (
                <div key={session.id} className="p-3 rounded-lg bg-slate-800 text-slate-200 text-sm cursor-pointer hover:bg-slate-700 transition-colors border border-slate-700/50">
                    <div className="font-medium truncate">{session.title}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" /> {session.date}
                    </div>
                </div>
            ))}
        </div>

        <div className="mt-auto pt-4 border-t border-slate-800">
            <div className="flex items-center gap-3 px-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
                    <Terminal className="w-4 h-4" />
                </div>
                <div>
                    <div className="text-sm font-bold text-white">V.GPT v2.5</div>
                    <div className="text-[10px] text-slate-500">Connected to Live Data</div>
                </div>
            </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-950/50 backdrop-blur-sm relative">
          
          {/* Header */}
          <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex items-center gap-3 backdrop-blur-md sticky top-0 z-10">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-accent-500/20">
                <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
                <h3 className="font-bold text-white">Viriality Coach</h3>
                <p className="text-[10px] text-accent-400 font-medium uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Active
                </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-md border 
                    ${msg.role === 'model' ? 'bg-slate-900 border-slate-700' : 'bg-brand-600 border-brand-500'}`}>
                    {msg.role === 'model' ? <Sparkles className="w-4 h-4 text-accent-400" /> : <User className="w-4 h-4 text-white" />}
                </div>
                
                <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    {msg.role === 'model' && msg.thoughts && <ThinkingAccordion steps={msg.thoughts} />}
                    <div className={`p-4 rounded-2xl text-sm shadow-md leading-relaxed ${
                        msg.role === 'user' 
                        ? 'bg-brand-600 text-white rounded-tr-sm' 
                        : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-sm'
                    }`}>
                        {msg.role === 'model' && idx === messages.length - 1 && !isTyping ? (
                            <TypewriterText text={msg.text} />
                        ) : (
                            msg.role === 'model' ? <MarkdownRenderer content={msg.text} /> : msg.text
                        )}
                    </div>
                    <span className="text-[10px] text-slate-600 mt-1 px-1">
                        {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                </div>
              </div>
            ))}
            
            {/* Thinking / Typing State */}
            {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center"><Loader2 className="w-4 h-4 animate-spin text-accent-500"/></div>
                  <div className="flex flex-col gap-2">
                     <ThinkingAccordion steps={thinkingSteps} />
                     <div className="p-3 bg-slate-800 border border-slate-700 rounded-2xl rounded-tl-sm w-16 flex items-center justify-center gap-1">
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-0"></span>
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-300"></span>
                     </div>
                  </div>
                </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 bg-slate-900 border-t border-slate-800">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask specific questions about your channel..."
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl pl-4 pr-12 py-4 focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500 transition-all shadow-inner"
                disabled={isTyping}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="absolute right-2 top-2 bottom-2 bg-accent-600 hover:bg-accent-500 text-white w-10 h-10 rounded-lg flex items-center justify-center transition-all disabled:opacity-50 disabled:hover:bg-accent-600 shadow-lg shadow-accent-600/20"
              >
                {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
            <div className="text-center mt-2">
                <p className="text-[10px] text-slate-500">AI can make mistakes. Verify important financial info.</p>
            </div>
          </div>
      </div>
    </div>
  );
};

export default AICoach;
