
import { GoogleGenAI } from "@google/genai";
import { ChannelProfile, Video, ChannelStats, VideoDetails, FutureScenario, VideoPlan } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

// Robust parser for "1.2M", "500K", "1,200"
export const parseStats = (str: string | number | undefined): number => {
  if (!str) return 0;
  if (typeof str === 'number') return str;
  
  const clean = str.toString().toUpperCase().replace(/,/g, '').replace(/[^0-9.KMB]/g, '');
  const num = parseFloat(clean);
  if (isNaN(num)) return 0;

  if (str.toString().toUpperCase().includes('K')) return Math.floor(num * 1000);
  if (str.toString().toUpperCase().includes('M')) return Math.floor(num * 1000000);
  if (str.toString().toUpperCase().includes('B')) return Math.floor(num * 1000000000);
  
  return Math.floor(num);
};

// Helper to format large numbers for display
const formatCompact = (num: number) => {
    return new Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 }).format(num);
};

// Helper to extract JSON from messy LLM output
const extractJson = (text: string) => {
    if (!text) return null;
    
    // Remove markdown code blocks
    let cleanText = text.replace(/```json/g, '').replace(/```/g, '');
    
    // Remove JS style comments (// comment), but CAREFULLY to not break URLs (https://)
    cleanText = cleanText.replace(/(\s|,)\/\/.*$/gm, '$1');

    // Find the first '{' and the last '}'
    const start = cleanText.indexOf('{');
    const end = cleanText.lastIndexOf('}');
    
    if (start === -1 || end === -1 || start >= end) {
        return null;
    }

    return cleanText.substring(start, end + 1);
};

// Calculate fallback grades and ranks if API fails to find them
const calculateFallbackStats = (subs: number, views: number, videoCount: number) => {
    // Grade Logic
    let grade = 'C';
    if (subs > 10000000) grade = 'A+';
    else if (subs > 1000000) grade = 'A';
    else if (subs > 500000) grade = 'A-';
    else if (subs > 100000) grade = 'B+';
    else if (subs > 10000) grade = 'B';
    
    // Estimated Earnings (RPM approx $2.00)
    const estMonthlyViews = Math.max(views * 0.05, 1000); 
    const minMonthly = Math.floor((estMonthlyViews / 1000) * 0.5);
    const maxMonthly = Math.floor((estMonthlyViews / 1000) * 4.0);
    
    const estMonthlyEarnings = `$${formatCompact(minMonthly)} - $${formatCompact(maxMonthly)}`;
    const estYearlyEarnings = `$${formatCompact(minMonthly * 12)} - $${formatCompact(maxMonthly * 12)}`;

    // Ranks (Estimates based on global distributions)
    const subRank = subs > 10000000 ? "Top 100" : subs > 1000000 ? "Top 5,000" : "Top 100,000";
    
    return { grade, estMonthlyEarnings, estYearlyEarnings, subRank };
};

const extractVideoIdFromUrl = (url: string): string => {
    if (!url) return '';
    // Enhanced regex to catch shorts, live, and various watch formats
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?v=)|(\&v=)|(shorts\/)|(live\/))([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[10].length === 11) ? match[10] : '';
};

const calculateUploadFrequency = (videos: any[]): number => {
    if (!videos || videos.length < 2) return 1;
    let totalScore = 0;
    const recent = videos.slice(0, 5);
    
    const scoreMap: Record<string, number> = {
        'hour': 10, 'minute': 10, 'day': 5, 'week': 1, 'month': 0.2, 'year': 0
    };
    
    recent.forEach(v => {
        const timeStr = (v.publishedAt || "").toLowerCase();
        for (const [key, val] of Object.entries(scoreMap)) {
            if (timeStr.includes(key)) {
                totalScore += val;
                break;
            }
        }
    });
    
    return parseFloat((totalScore / (recent.length || 1)).toFixed(1));
};

export const generateForecastData = (stats: ChannelStats) => {
  // Use fallbacks if raw strings are empty or "N/A"
  let monthlyViews = parseStats(stats.socialBlade.viewsLast30Days);
  if (monthlyViews === 0) monthlyViews = Math.floor(stats.totalViews * 0.05);

  let monthlySubs = parseStats(stats.socialBlade.subsLast30Days);
  if (monthlySubs === 0) monthlySubs = Math.floor(stats.subscribers * 0.02);

  const data = [];
  let currentViews = monthlyViews;
  let currentSubs = monthlySubs;

  // Grade multiplier
  const gradeMult = stats.socialBlade.grade.includes('A') ? 1.2 : stats.socialBlade.grade.includes('B') ? 1.05 : 1.0;
  const consistMult = (stats.consistencyScore / 100) + 0.5; // 0.5 to 1.5

  for (let i = 0; i < 6; i++) {
    const growthRate = 0.05 * gradeMult * consistMult; 
    const volatility = (Math.random() * 0.1) - 0.05;

    currentViews = Math.floor(currentViews * (1 + growthRate + volatility));
    currentSubs = Math.floor(currentSubs * (1 + (growthRate * 0.4) + volatility));
    
    data.push({
      name: `Month ${i+1}`,
      views: currentViews,
      subscribers: currentSubs,
      projectedViews: Math.floor(currentViews * 1.15) 
    });
  }
  return data;
};

export const generateFutureScenario = (stats: ChannelStats): FutureScenario => {
    const baseSubs = stats.subscribers;
    const baseMonthlyViews = parseStats(stats.socialBlade.viewsLast30Days) || Math.floor(stats.totalViews * 0.05);
    
    // Factors
    const consistencyFactor = Math.max(stats.consistencyScore / 100, 0.5); // 0.5x to 1.0x
    const gradeFactor = stats.socialBlade.grade.includes('A') ? 1.5 : stats.socialBlade.grade.includes('B') ? 1.2 : 1.0;
    
    const monthlyGrowthRate = 0.08 * consistencyFactor * gradeFactor; // Base 8% growth modified by quality
    
    const month1Subs = Math.floor(baseSubs * (1 + monthlyGrowthRate));
    const month2Subs = Math.floor(month1Subs * (1 + monthlyGrowthRate));
    const month3Subs = Math.floor(month2Subs * (1 + monthlyGrowthRate));
    
    const month1Views = Math.floor(baseMonthlyViews * (1 + monthlyGrowthRate));
    const month2Views = Math.floor(month1Views * (1 + monthlyGrowthRate));
    const month3Views = Math.floor(month2Views * (1 + monthlyGrowthRate));

    // Revenue Est ($1.5 to $3.5 RPM average for mixed channels)
    const rpm = 2.5;
    const m1Rev = Math.floor((month1Views / 1000) * rpm);
    const m2Rev = Math.floor((month2Views / 1000) * rpm);
    const m3Rev = Math.floor((month3Views / 1000) * rpm);

    const growthFactors = [];
    if (consistencyFactor > 0.8) growthFactors.push("High Consistency Protocol");
    if (gradeFactor > 1.2) growthFactors.push("Viral Content DNA");
    growthFactors.push("Compound Interest Effect");
    
    return {
        month1: { subs: month1Subs, views: month1Views, revenue: m1Rev },
        month2: { subs: month2Subs, views: month2Views, revenue: m2Rev },
        month3: { subs: month3Subs, views: month3Views, revenue: m3Rev },
        predictionSummary: `Based on your ${stats.socialBlade.grade} grade and ${stats.consistencyScore}% consistency, we project a ${(monthlyGrowthRate * 3 * 100).toFixed(0)}% acceleration over 90 days.`,
        growthFactors
    };
};

export const fetchChannelData = async (handle: string): Promise<ChannelProfile> => {
  const ai = getAiClient();
  if (!ai) throw new Error("API Key is required to fetch real channel data.");

  const prompt = `
    Role: You are a Deep Search Agent for YouTube Analytics.
    Target: YouTube Channel "${handle}".

    TASK 1: Find the REAL "Channel ID" (starts with UC...).
    TASK 2: Find "SocialBlade" stats for ${handle}. Look for:
       - Grade (e.g. A, B+, B-)
       - Subscriber Rank
       - Video View Rank
       - Estimated Monthly Earnings
       - Live/Exact Subscriber Count (e.g. "1,020,000" not "1.02M")
    TASK 3: Find the 5 most recent videos.
       - IMPORTANT: I need the full YouTube URL (e.g. youtube.com/watch?v=... or youtube.com/shorts/...) to extract the ID.
       - Exact Duration.
       - Exact View Count.
    
    OUTPUT JSON FORMAT (Strictly JSON, no markdown, no intro text, NO TRAILING COMMAS):
    IMPORTANT: Do not put newlines inside string values (like URLs).
    {
      "channelInfo": {
        "title": "Exact Channel Name",
        "channelId": "UCxxxxxxxxxxxx", 
        "subscribers": "1,020,000", 
        "totalViews": "226,961,569",
        "description": "Channel Bio",
        "videoCount": 407
      },
      "socialBlade": {
        "grade": "B",
        "subscriberRank": "1,309th",
        "videoViewRank": "122,650th",
        "socialBladeRank": "101,729th",
        "subsLast30Days": "26K",
        "viewsLast30Days": "9.9M",
        "estMonthlyEarnings": "$2.5K - $40K",
        "estYearlyEarnings": "$32K - $505K"
      },
      "videos": [
        { 
          "title": "Video Title", 
          "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          "views": "250,000", 
          "publishedAt": "2 days ago", 
          "duration": "10:05"
        }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { tools: [{googleSearch: {}}] }
    });

    const jsonString = extractJson(response.text || "");
    if (!jsonString) {
        console.error("Raw AI Response:", response.text);
        throw new Error("Failed to extract JSON from AI response.");
    }

    let data;
    try {
        // Sanitize: Replace newlines/tabs with space to prevent "Bad control character in string literal"
        const sanitizedJson = jsonString.replace(/[\n\r\t]/g, ' ');
        data = JSON.parse(sanitizedJson);
    } catch (e) {
        console.error("JSON Parse Error:", e, "String:", jsonString);
        throw new Error("Failed to parse analytics data.");
    }

    if (!data.channelInfo || !data.channelInfo.title) throw new Error("Channel not found");

    const channelId = data.channelInfo.channelId || `UC${Math.random().toString(36).substring(7)}`;
    const subscribers = parseStats(data.channelInfo.subscribers);
    const totalViews = parseStats(data.channelInfo.totalViews);
    const avgViews = Math.floor(totalViews / (data.channelInfo.videoCount || 100));

    // Fallback Math - Ensure we never return N/A if possible
    const fallbacks = calculateFallbackStats(subscribers, totalViews, data.channelInfo.videoCount);

    const checkNA = (val: string | undefined, fallback: string) => {
        // Reject robustly "not available", "unknown", or long explanation sentences
        if (!val || val.length > 20 || val.toLowerCase().includes("not available") || val.toLowerCase().includes("snippet") || val.toLowerCase().includes("information")) return fallback;
        return val;
    };

    const recentVideos: Video[] = (data.videos || []).map((v: any, i: number) => {
        const views = parseStats(v.views);
        // Robust ID extraction
        let videoId = extractVideoIdFromUrl(v.url);
        if (!videoId && v.videoId) videoId = v.videoId; 
        if (!videoId) videoId = `video_${i}_${Date.now()}`; 
        
        const thumbnail = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
        const contextTags = v.title.split(' ').filter((w: string) => w.length > 3).map((w: string) => w.toLowerCase());
        
        return {
            id: videoId,
            title: v.title,
            url: v.url,
            thumbnail: thumbnail,
            publishedAt: v.publishedAt || "Recently",
            views: views,
            likes: Math.floor(views * 0.05),
            comments: Math.floor(views * 0.008),
            duration: v.duration || "10:00",
            estimatedRevenue: parseFloat(((views / 1000) * 2.5).toFixed(2)),
            performanceRating: views > avgViews * 1.5 ? 'Viral' : views < avgViews * 0.5 ? 'Poor' : 'Good',
            velocity: Math.floor(views / 24) || 100,
            tags: [...new Set([...contextTags, "viral", "trending", "youtube"])].slice(0, 5)
        };
    });
    
    const frequency = calculateUploadFrequency(data.videos);
    const consistencyScore = Math.min(Math.floor(frequency * 20), 100);

    const stats: ChannelStats = {
      subscribers,
      totalViews,
      videoCount: data.channelInfo.videoCount || 0,
      avgViewsPerVideo: avgViews,
      engagementRate: 5.2,
      estimatedMonthlyEarnings: { min: 0, max: 0 },
      consistencyScore: consistencyScore,
      projected6MonthGrowth: 0, // Calculated later via forecast
      socialBlade: {
          grade: checkNA(data.socialBlade?.grade, fallbacks.grade),
          subscriberRank: checkNA(data.socialBlade?.subscriberRank, fallbacks.subRank),
          videoViewRank: checkNA(data.socialBlade?.videoViewRank, "Top 20%"),
          socialBladeRank: checkNA(data.socialBlade?.socialBladeRank, "Top 50k"),
          subsLast30Days: checkNA(data.socialBlade?.subsLast30Days, `+${formatCompact(subscribers * 0.02)}`),
          viewsLast30Days: checkNA(data.socialBlade?.viewsLast30Days, formatCompact(totalViews * 0.05)),
          estMonthlyEarnings: checkNA(data.socialBlade?.estMonthlyEarnings, fallbacks.estMonthlyEarnings),
          estYearlyEarnings: checkNA(data.socialBlade?.estYearlyEarnings, fallbacks.estYearlyEarnings)
      }
    };

    return {
      handle: handle,
      id: channelId,
      title: data.channelInfo.title,
      description: data.channelInfo.description,
      avatar: data.channelInfo.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.channelInfo.title)}&background=random&size=200`, 
      banner: `https://picsum.photos/seed/${handle}/1200/200`, 
      stats,
      recentVideos,
    };

  } catch (error) {
    console.error("Error fetching channel data:", error);
    throw new Error("Could not retrieve channel. Please check the handle.");
  }
};

export const fetchVideoDeepDive = async (videoTitle: string, channelName: string): Promise<VideoDetails | null> => {
     const ai = getAiClient();
     if (!ai) return null;

     const prompt = `
       Analyze the YouTube video "${videoTitle}" by "${channelName}".
       
       Task 1: Search for this video online to understand its content and general audience reception.
       Task 2: Based on your findings, provide a transcript/content summary and a general sentiment summary.
       
       OUTPUT JSON FORMAT (Strictly JSON, no markdown, NO NEWLINES in strings):
       {
         "transcriptSummary": "Brief summary of the video content hook and structure...",
         "sentimentSummary": "A general summary of how the audience reacted (e.g. 'Viewers loved the editing but hated the audio...')",
         "hookScore": 85,
         "pacingScore": 90,
         "recommendedTags": ["tag1", "tag2"]
       }
     `;
     
     try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: { tools: [{googleSearch: {}}] }
        });
        
        const jsonString = extractJson(response.text || "");
        if (!jsonString) return null;

        // Sanitize deep dive JSON too
        const sanitizedJson = jsonString.replace(/[\n\r\t]/g, ' ');
        return JSON.parse(sanitizedJson);
     } catch (e) {
         console.error("Deep dive error", e);
         return null;
     }
};

export const generateVideoPlan = async (idea: string, channelName: string): Promise<VideoPlan | null> => {
    const ai = getAiClient();
    if (!ai) return null;

    const prompt = `
        Create a viral video plan for the idea: "${idea}" for the YouTube channel "${channelName}".
        
        Provide:
        1. Clickbait but honest Title.
        2. SEO-Optimized Description (first 3 lines are crucial).
        3. 15 High-volume Tags.
        4. 3 Trending Hashtags.
        5. Visual description for a high-CTR Thumbnail.

        OUTPUT JSON ONLY:
        {
            "originalIdea": "${idea}",
            "optimizedTitle": "...",
            "description": "...",
            "tags": ["...", "..."],
            "hashtags": ["#...", "#..."],
            "thumbnailConcept": "..."
        }
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt
        });

        const jsonString = extractJson(response.text || "");
        if (!jsonString) return null;
        
        const sanitizedJson = jsonString.replace(/[\n\r\t]/g, ' ');
        return JSON.parse(sanitizedJson);
    } catch(e) {
        console.error("Plan generation error", e);
        return null;
    }
}
