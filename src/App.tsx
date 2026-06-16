/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Sparkles, 
  Moon, 
  Compass, 
  BookOpen, 
  Book,
  Tag, 
  Trash2, 
  Plus, 
  Search, 
  Flame, 
  Calendar, 
  ChevronRight, 
  ChevronLeft,
  Volume2, 
  VolumeX, 
  Info, 
  Share2, 
  Download, 
  Upload,
  RefreshCw,
  Clock,
  Eye,
  Settings,
  HelpCircle,
  Menu,
  X
} from 'lucide-react';

// Interfaces
interface Memory {
  id: string;
  date: string;         // ISO string
  formattedDate: string; // e.g. "June 16, 2026"
  text: string;
  headline: string;
  tags: string[];
  x: number;            // percentage coordinate 0-100 on sky canvas
  y: number;            // percentage coordinate 0-100 on sky canvas
  magnitude: number;    // star size/brightness (1-5)
  energyLevel: number;  // 0-100 orbital level
}

// Initial default memories for stargazer if localStorage is empty
const PRELOADED_MEMORIES: Memory[] = [
  {
    id: "mem-1",
    date: "2026-06-15T22:14:00.000Z",
    formattedDate: "June 15, 2026 • 22:14",
    text: "The silence at the edge of the crater felt like home. I spent hours watching the rings of Saturn drift over the cold horizon, realizing how tiny our worries are when cast against the canvas of infinity.",
    headline: "The silence at the edge of the crater felt like home...",
    tags: ["Melancholy", "Discovery", "Solitude"],
    x: 35,
    y: 40,
    magnitude: 4,
    energyLevel: 65,
  },
  {
    id: "mem-2",
    date: "2026-06-14T23:45:00.000Z",
    formattedDate: "June 14, 2026 • 23:45",
    text: "Under the triple cosmic alignment, my thoughts formed a perfect grid of stardust. A sense of peace came over me as the faint stellar winds died down and the dark sky turned a deep shade of velvet violet.",
    headline: "Under the triple cosmic alignment...",
    tags: ["Peace", "Wonder", "Serenity"],
    x: 68,
    y: 25,
    magnitude: 5,
    energyLevel: 80,
  },
  {
    id: "mem-3",
    date: "2026-06-12T21:05:00.000Z",
    formattedDate: "June 12, 2026 • 21:05",
    text: "Today, my mind charted a chaotic path through the dark nebulas of my own ambition. Some stars are born of pure entropy. I need to accept that chaos is just order we cannot comprehend yet.",
    headline: "Today, my mind charted a chaotic path...",
    tags: ["Entropy", "Wonder"],
    x: 52,
    y: 65,
    magnitude: 3,
    energyLevel: 45,
  }
];

const REFLECTION_PROMPTS = [
  "What part of your inner universe felt most vast today?",
  "If your day was a constellation, which stars would shine the brightest?",
  "What silent thought did you leave behind in the cosmic dark tonight?",
  "Which orbit did your mind map out today (elliptical, unstable, or perfectly centered)?",
  "Under which cosmic alignment did you find a fragment of peace?",
  "If your current feeling was a star quality, would it be a hypergiant or a quiet dwarf?",
  "What star dust did you gather today that was worth keeping?",
  "Looking out at the abyss, what was the magnitude of your quietest victory?"
];

const AVAILABLE_TAGS = [
  { name: "Discovery", color: "bg-blue-500/20 text-blue-300 border-blue-500/30 glow-blue" },
  { name: "Wonder", color: "bg-amber-500/20 text-amber-300 border-amber-500/30 glow-amber" },
  { name: "Melancholy", color: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30 glow-indigo" },
  { name: "Peace", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30 glow-emerald" },
  { name: "Solitude", color: "bg-pink-500/20 text-pink-300 border-pink-500/30 glow-pink" },
  { name: "Entropy", color: "bg-red-500/20 text-red-300 border-red-500/30 glow-red" },
  { name: "Serenity", color: "bg-teal-500/20 text-teal-300 border-teal-500/30 glow-teal" },
  { name: "Resonance", color: "bg-purple-500/20 text-purple-300 border-purple-500/30 glow-purple" }
];

// Synth Class to create procedural ambient space chimes and drone
class CosmosSynthesizer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  public init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.06, this.ctx.currentTime); // Safe, quiet default
      this.masterGain.connect(this.ctx.destination);
    } catch {
      // Ignored
    }
  }

  public playChime(frequency: number, duration: number = 2.0) {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    try {
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const delay = this.ctx.createDelay();
      const delayGain = this.ctx.createGain();

      // Configure oscillators (sine + triangle for elegant digital chime)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(frequency * 1.5, this.ctx.currentTime); // Perfect fifth harmony

      // Cosmic envelope (sharp attack, slow starry exponential fade)
      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.4, this.ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      // Delay lines for orbital echoing
      delay.delayTime.setValueAtTime(0.35, this.ctx.currentTime);
      delayGain.gain.setValueAtTime(0.3, this.ctx.currentTime);

      // Connections
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.masterGain);

      // Feed delay loop back
      gain.connect(delay);
      delay.connect(delayGain);
      delayGain.connect(delay);
      delayGain.connect(this.masterGain);

      osc.start();
      osc2.start();

      osc.stop(this.ctx.currentTime + duration + 0.5);
      osc2.stop(this.ctx.currentTime + duration + 0.5);
    } catch {
      // Audio failed gracefully
    }
  }

  public playDeepDrone() {
    this.init();
    if (!this.ctx || !this.masterGain) return;

    try {
      const osc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(55, this.ctx.currentTime); // Extra low A

      // Low pass filter to make it warm, soft nebula hum
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(150, this.ctx.currentTime);

      subGain.gain.setValueAtTime(0, this.ctx.currentTime);
      subGain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 1.5);
      subGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 6.0);

      osc.connect(filter);
      filter.connect(subGain);
      subGain.connect(this.masterGain);

      osc.start();
      osc.stop(this.ctx.currentTime + 6.5);
    } catch {
      // Ignored
    }
  }
}

// Global synth instance
const synth = new CosmosSynthesizer();

export default function App() {
  // Navigation & Screens state
  const [activeTab, setActiveTab] = useState<'atmosphere' | 'archive' | 'harmony' | 'canvas' | 'settings'>('atmosphere');

  // Generate random background stars once
  const bgStars = useMemo(() => {
    return Array.from({ length: 80 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1, // 1px to 3px
      delay: Math.random() * 4, // 0 to 4s delay
      duration: Math.random() * 3 + 2, // 2 to 5s twinkle duration
    }));
  }, []);

  // Memories storage
  const [memories, setMemories] = useState<Memory[]>(() => {
    const saved = localStorage.getItem('nakastra_memories');
    if (saved) {
      try { return JSON.parse(saved); } catch { return PRELOADED_MEMORIES; }
    }
    return PRELOADED_MEMORIES;
  });

  // Highlight/Details view of selected memory
  const [selectedMemoryId, setSelectedMemoryId] = useState<string | null>(PRELOADED_MEMORIES[0]?.id || null);

  // Stargazing orbital consecutive night streak
  const [streakCount, setStreakCount] = useState<number>(() => {
    const saved = localStorage.getItem('nakastra_streak');
    return saved ? parseInt(saved, 10) : 12;
  });

  // Dynamic system/local time state
  const [currentTime, setCurrentTime] = useState<string>('');

  // Audio system state (default on by default)
  const [audioEnabled, setAudioEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('nakastra_audio');
    return saved !== 'false';
  });

  const [newTitle, setNewTitle] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [activeMobileView, setActiveMobileView] = useState<'list' | 'reader'>('list');
  const [isBookOpen, setIsBookOpen] = useState<boolean>(false);

  // Toggle book icon open/closed state periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setIsBookOpen(prev => !prev);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Current Daily Reflection prompt state
  const [currentPromptIdx, setCurrentPromptIdx] = useState<number>(0);

  // New Memory creation form states
  const [newText, setNewText] = useState<string>('');
  const [newTags, setNewTags] = useState<string[]>(['Discovery']);
  const [customCoordinate, setCustomCoordinate] = useState<{ x: number, y: number }>({ x: 50, y: 50 });
  const [coordinateMode, setCoordinateMode] = useState<'click' | 'random'>('click');
  const [newMagnitude, setNewMagnitude] = useState<number>(3);
  const [newEnergyLevel, setNewEnergyLevel] = useState<number>(60);
  const [submittingAlert, setSubmittingAlert] = useState<string | null>(null);

  // Search & Filters in Archive / Harmony view
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedFilterTag, setSelectedFilterTag] = useState<string>('All');

  // Interactive constellation starry canvas mouse location
  const [canvasFeedback, setCanvasFeedback] = useState<{ x: number, y: number, hover: boolean }>({ x: 0, y: 0, hover: false });

  // References
  const textRef = useRef<HTMLTextAreaElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('nakastra_memories', JSON.stringify(memories));
  }, [memories]);

  useEffect(() => {
    localStorage.setItem('nakastra_streak', streakCount.toString());
  }, [streakCount]);

  useEffect(() => {
    localStorage.setItem('nakastra_audio', audioEnabled.toString());
  }, [audioEnabled]);

  // Real-time local clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = { 
        month: 'long', 
        day: 'numeric', 
        year: 'numeric',
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit',
        hour12: false
      };
      // Format to match October 24, 2023 • Local Time 22:14 style
      setCurrentTime(now.toLocaleString('en-US', options).replace(',', ' • Local Time'));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Soft hum when audio is toggled
  useEffect(() => {
    if (audioEnabled) {
      synth.init();
    }
  }, [audioEnabled]);

  // Handle playing chimes safely based on tag
  const playMoodChime = (tagsSelected: string[]) => {
    if (!audioEnabled) return;
    const primary = tagsSelected[0] || "Wonder";
    let freq = 440; // Default Peace
    switch(primary) {
      case "Wonder": freq = 880.00; break;
      case "Discovery": freq = 587.33; break;
      case "Melancholy": freq = 293.66; break;
      case "Peace": freq = 440.00; break;
      case "Solitude": freq = 220.00; break;
      case "Entropy": freq = 329.63; break;
      case "Serenity": freq = 659.25; break;
      case "Resonance": freq = 783.99; break;
    }
    synth.playChime(freq);
  };

  // Rotate Prompt
  const rotatePrompt = () => {
    const nextIdx = (currentPromptIdx + 1) % REFLECTION_PROMPTS.length;
    setCurrentPromptIdx(nextIdx);
    if (audioEnabled) {
      synth.playChime(329.63, 1.2); // Soft subtle synth cue
    }
  };

  // Tag click handler
  const toggleTag = (tagName: string) => {
    if (newTags.includes(tagName)) {
      if (newTags.length > 1) {
        setNewTags(newTags.filter(t => t !== tagName));
      }
    } else {
      if (newTags.length < 3) {
        setNewTags([...newTags, tagName]);
      }
    }
    if (audioEnabled) {
      synth.playChime(523.25, 0.5); // high register tick
    }
  };

  // Sky Canvas click: map real screen location to custom coordinate percentage
  const handleSkyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasContainerRef.current) return;
    const rect = canvasContainerRef.current.getBoundingClientRect();
    const xPct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const yPct = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    
    // Bounds check
    const x = Math.min(Math.max(xPct, 5), 95);
    const y = Math.min(Math.max(yPct, 5), 95);
    
    setCustomCoordinate({ x, y });
    setCoordinateMode('click');
    
    if (audioEnabled) {
      // Tone pitch based on placement height
      const freq = 400 + (100 - y) * 5;
      synth.playChime(freq, 1.0);
    }
  };

  // Mouse move feedback on Sky
  const handleSkyMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasContainerRef.current) return;
    const rect = canvasContainerRef.current.getBoundingClientRect();
    const xPct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const yPct = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    
    setCanvasFeedback({
      x: xPct,
      y: yPct,
      hover: true
    });
  };

  // Submit a brand new stargazed memory
  const submitMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) {
      alert("Please scribe some cosmic thoughts before sending them to the heavens.");
      return;
    }

    // Determine final coordinate
    let finalX = customCoordinate.x;
    let finalY = customCoordinate.y;
    if (coordinateMode === 'random') {
      finalX = Math.floor(Math.random() * 80) + 10;
      finalY = Math.floor(Math.random() * 80) + 10;
    }

    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false
    };
    const formatted = now.toLocaleDateString('en-US', options) + " • " + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

    // Extract headline - use newTitle if set, otherwise extract first 5-6 words
    const cleanText = newText.trim();
    const cleanTitle = newTitle.trim();
    let headline = cleanTitle;
    if (!cleanTitle) {
      headline = cleanText.split(/\s+/).slice(0, 5).join(" ");
      if (cleanText.split(/\s+/).length > 5) {
        headline += "...";
      }
    }

    const newMemory: Memory = {
      id: `mem-${Date.now()}`,
      date: now.toISOString(),
      formattedDate: formatted,
      text: cleanText,
      headline: headline,
      tags: [...newTags],
      x: finalX,
      y: finalY,
      magnitude: newMagnitude,
      energyLevel: newEnergyLevel
    };

    setMemories([newMemory, ...memories]);
    setSelectedMemoryId(newMemory.id);
    setStreakCount(prev => prev + 1);
    
    // Clear inputs & trigger immersive flash success
    setNewText('');
    setNewTitle('');
    setSubmittingAlert("Memory successfully inscribed to the heavens! New star materialized.");
    setTimeout(() => setSubmittingAlert(null), 4000);

    // Audio confirmation with nice chime scale
    if (audioEnabled) {
      synth.playChime(523.25, 0.8);
      setTimeout(() => synth.playChime(659.25, 0.8), 100);
      setTimeout(() => synth.playChime(783.99, 1.2), 200);
      setTimeout(() => synth.playDeepDrone(), 350);
    }
  };

  // Delete a memory safely
  const deleteMemory = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (confirm("Are you sure you want to extinguish this star? It will vanish from your celestial timeline forever.")) {
      const remaining = memories.filter(m => m.id !== id);
      setMemories(remaining);
      if (selectedMemoryId === id) {
        setSelectedMemoryId(remaining[0]?.id || null);
      }
      if (audioEnabled) {
        synth.playChime(150, 1.5); // Deep minor rumble
      }
    }
  };

  // Find memory currently selected
  const activeMemoryItem = useMemo(() => {
    return memories.find(m => m.id === selectedMemoryId) || null;
  }, [memories, selectedMemoryId]);

  // Filtered Memories for Archive view
  const filteredMemories = useMemo(() => {
    return memories.filter(m => {
      const matchesSearch = m.text.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            m.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesTag = selectedFilterTag === 'All' || m.tags.includes(selectedFilterTag);
      return matchesSearch && matchesTag;
    });
  }, [memories, searchTerm, selectedFilterTag]);

  // Compute mood harmony statistics
  const moodStats = useMemo(() => {
    const counts: { [key: string]: number } = {};
    AVAILABLE_TAGS.forEach(tag => counts[tag.name] = 0);
    
    let total = 0;
    memories.forEach(m => {
      m.tags.forEach(t => {
        if (counts[t] !== undefined) {
          counts[t]++;
          total++;
        }
      });
    });

    return Object.keys(counts).map(name => ({
      name,
      count: counts[name],
      percentage: total > 0 ? Math.round((counts[name] / total) * 100) : 0,
      color: AVAILABLE_TAGS.find(t => t.name === name)?.color || ''
    })).sort((a, b) => b.count - a.count);
  }, [memories]);

  // Average cosmic energy level calculation
  const avgEnergyLevel = useMemo(() => {
    if (memories.length === 0) return 0;
    const sum = memories.reduce((acc, curr) => acc + curr.energyLevel, 0);
    return Math.round(sum / memories.length);
  }, [memories]);

  // Export Journal Data to file
  const exportJournal = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ memories, streakCount }));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href",     dataStr);
    downloadAnchor.setAttribute("download", `nakastra-space-journal-${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import Journal Data
  const importJournal = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.memories && Array.isArray(parsed.memories)) {
            setMemories(parsed.memories);
            if (parsed.streakCount) {
              setStreakCount(parsed.streakCount);
            }
            alert(`Celestial vault merged successfully! ${parsed.memories.length} stars restored.`);
          } else {
            alert("Invalid stellar coordinate map file format.");
          }
        } catch {
          alert("Failed to alignment scan the file. Please ensure it is valid JSON.");
        }
      };
    }
  };

  // Clear all data
  const resetStellarVault = () => {
    if (confirm("CRITICAL PROTOCOL: Resetting the celestial vault will purge all recorded memories and reset your orbit streak. This action is final and cannot be undone by cosmic forces. Proceed?")) {
      setMemories([]);
      setSelectedMemoryId(null);
      setStreakCount(0);
      alert("Celestial vault returned to dark vacuum.");
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#020204] text-[#E0E0E0] font-sans flex flex-col relative overflow-hidden">
      
      {/* Decorative Cosmic Nebulae Background Layer */}
      <div className="absolute inset-0 pointer-events-none z-0 opacity-40">
        <div className="absolute top-[-20%] left-[-15%] w-[70vw] h-[70vh] rounded-full bg-blue-950/20 blur-[140px] mix-blend-screen animate-float"></div>
        <div className="absolute bottom-[-15%] right-[-10%] w-[60vw] h-[60vh] rounded-full bg-indigo-900/10 blur-[120px] mix-blend-screen animate-pulse"></div>
        <div className="absolute top-[30%] right-[5%] w-[40vw] h-[40vh] rounded-full bg-amber-900/5 blur-[90px] mix-blend-screen"></div>
        {/* Subtle dynamic grid overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#020204_100%)] opacity-80"></div>
      </div>

      {/* Twinkling Background Stars */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        {bgStars.map((star) => (
          <div
            key={star.id}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
            className="absolute bg-white rounded-full animate-twinkle opacity-30"
          ></div>
        ))}
      </div>

      {/* Navigation Header */}
      <nav className="relative z-20 flex flex-col lg:flex-row items-center justify-between px-6 sm:px-12 py-6 border-b border-white/5 backdrop-blur-md bg-[#020204]/40 gap-4 w-full">
        {/* Logo and Mobile controls */}
        <div className="flex items-center justify-between w-full lg:w-auto gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center relative group overflow-hidden bg-white/5">
              <div className="w-2 h-2 bg-blue-400 rounded-full group-hover:scale-150 transition-transform shadow-[0_0_8px_#60a5fa]"></div>
              <div className="absolute inset-0 border border-t-white/40 border-b-transparent rounded-full animate-spin-slow pointer-events-none"></div>
            </div>
            <div>
              <span className="tracking-[0.3em] uppercase text-sm font-bold font-mono text-white block">Nakastra</span>
              <span className="text-[9px] uppercase tracking-wider text-blue-400 opacity-85 font-mono">Aether Records</span>
            </div>
          </div>

          {/* Quick Controls for Mobile / Tablet */}
          <div className="flex items-center gap-3 lg:hidden">
            {/* Quick Stats Block */}
            <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 px-3 py-1.5 rounded-full text-xs">
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500/30" />
              <span className="font-mono font-bold text-white">{streakCount} Orb</span>
            </div>
            
            {/* Hamburger button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 border border-white/10 rounded-full bg-white/[0.02] text-white/80 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer"
              title="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Tab Selection - Desktop */}
        <div className="hidden lg:flex flex-wrap justify-center gap-1 bg-white/[0.02] border border-white/10 p-1 rounded-full text-xs font-semibold tracking-wider font-mono">
          <button 
            id="tab-atmosphere"
            onClick={() => { setActiveTab('atmosphere'); if(audioEnabled) synth.playChime(392, 0.5); }}
            className={`px-4 py-2 rounded-full transition-all duration-300 cursor-pointer ${activeTab === 'atmosphere' ? 'bg-white text-black font-bold shadow-lg' : 'text-white/60 hover:text-white hover:bg-white/[0.05]'}`}
          >
            Atmosphere
          </button>
          <button 
            id="tab-canvas"
            onClick={() => { setActiveTab('canvas'); if(audioEnabled) synth.playChime(440, 0.5); }}
            className={`px-4 py-2 rounded-full transition-all duration-300 cursor-pointer ${activeTab === 'canvas' ? 'bg-white text-black font-bold shadow-lg' : 'text-white/60 hover:text-white hover:bg-white/[0.05]'}`}
          >
            Interactive Sky
          </button>
          <button 
            id="tab-archive"
            onClick={() => { setActiveTab('archive'); if(audioEnabled) synth.playChime(523.25, 0.5); }}
            className={`px-4 py-2 rounded-full transition-all duration-300 cursor-pointer ${activeTab === 'archive' ? 'bg-white text-black font-bold shadow-lg' : 'text-white/60 hover:text-white hover:bg-white/[0.05]'}`}
          >
            Vault Archive
          </button>
          <button 
            id="tab-harmony"
            onClick={() => { setActiveTab('harmony'); if(audioEnabled) synth.playChime(587.33, 0.5); }}
            className={`px-4 py-2 rounded-full transition-all duration-300 cursor-pointer ${activeTab === 'harmony' ? 'bg-white text-black font-bold shadow-lg' : 'text-white/60 hover:text-white hover:bg-white/[0.05]'}`}
          >
            Cosmic Alignment
          </button>
          <button 
            id="tab-settings"
            onClick={() => { setActiveTab('settings'); if(audioEnabled) synth.playChime(659.25, 0.5); }}
            className={`px-4 py-2 rounded-full transition-all duration-300 cursor-pointer ${activeTab === 'settings' ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white hover:bg-white/[0.05]'}`}
          >
            Settings
          </button>
        </div>

        {/* Global Controls - Desktop */}
        <div className="hidden lg:flex items-center gap-4 text-xs font-mono">
          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all cursor-pointer ${audioEnabled ? 'border-blue-400/30 bg-blue-500/10 text-blue-300' : 'border-white/10 text-white/40 hover:text-white/80 hover:border-white/20'}`}
            title={audioEnabled ? "Disable Aether Audio Synthesizer" : "Enable Aether Audio Synthesizer"}
          >
            {audioEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                <span>AETHER ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>AETHER OFF</span>
              </>
            )}
          </button>

          <span className="text-white/40 border-l border-white/10 pl-4 py-1 select-none">
            {currentTime.split('•')[0] || "October 24, 2026"}
          </span>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden relative z-30 w-full border-b border-white/5 bg-[#020204]/90 backdrop-blur-md px-6 py-4 flex flex-col gap-3 font-mono text-xs">
          <button 
            onClick={() => { setActiveTab('atmosphere'); setIsMobileMenuOpen(false); if(audioEnabled) synth.playChime(392, 0.5); }}
            className={`w-full text-left py-2 px-4 rounded-lg transition-all ${activeTab === 'atmosphere' ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white bg-white/[0.02]'}`}
          >
            Atmosphere
          </button>
          <button 
            onClick={() => { setActiveTab('canvas'); setIsMobileMenuOpen(false); if(audioEnabled) synth.playChime(440, 0.5); }}
            className={`w-full text-left py-2 px-4 rounded-lg transition-all ${activeTab === 'canvas' ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white bg-white/[0.02]'}`}
          >
            Interactive Sky
          </button>
          <button 
            onClick={() => { setActiveTab('archive'); setIsMobileMenuOpen(false); if(audioEnabled) synth.playChime(523.25, 0.5); }}
            className={`w-full text-left py-2 px-4 rounded-lg transition-all ${activeTab === 'archive' ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white bg-white/[0.02]'}`}
          >
            Vault Archive
          </button>
          <button 
            onClick={() => { setActiveTab('harmony'); setIsMobileMenuOpen(false); if(audioEnabled) synth.playChime(587.33, 0.5); }}
            className={`w-full text-left py-2 px-4 rounded-lg transition-all ${activeTab === 'harmony' ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white bg-white/[0.02]'}`}
          >
            Cosmic Alignment
          </button>
          <button 
            onClick={() => { setActiveTab('settings'); setIsMobileMenuOpen(false); if(audioEnabled) synth.playChime(659.25, 0.5); }}
            className={`w-full text-left py-2 px-4 rounded-lg transition-all ${activeTab === 'settings' ? 'bg-white text-black font-bold' : 'text-white/60 hover:text-white bg-white/[0.02]'}`}
          >
            Settings
          </button>

          <div className="border-t border-white/5 pt-2 mt-1 flex items-center justify-between">
            <button
              onClick={() => setAudioEnabled(!audioEnabled)}
              className={`flex items-center gap-2 px-3 py-2 rounded-full border transition-all text-[10px] cursor-pointer ${audioEnabled ? 'border-blue-400/30 bg-blue-500/10 text-blue-300' : 'border-white/10 text-white/40'}`}
            >
              {audioEnabled ? <Volume2 className="w-3.5 h-3.5 animate-pulse" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{audioEnabled ? "AETHER ON" : "AETHER OFF"}</span>
            </button>
            <span className="text-white/30 text-[10px]">{currentTime.split('•')[0]}</span>
          </div>
        </div>
      )}

      {/* Floating Success Indicator / Heaven Event Log */}
      {submittingAlert && (
        <div className="absolute top-28 left-1/2 -translate-x-1/2 z-50 bg-[#070b19] border border-blue-500/40 text-blue-200 text-xs py-3 px-6 rounded-full shadow-[0_0_20px_rgba(59,130,246,0.25)] flex items-center gap-2 font-mono tracking-wide animate-fade-in">
          <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
          <span>{submittingAlert}</span>
        </div>
      )}

      {/* Main Core View Area */}
      <main className="relative z-10 flex-1 flex flex-col px-4 sm:px-12 py-8 overflow-y-auto overflow-x-hidden w-full gap-8">
        
        {/* ==================== TAB 1: THE PORTAL / ATHMOSPHERE HOMEPAGE ==================== */}
        {activeTab === 'atmosphere' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
            {/* Left: Greeting, Wiseman Reflective Prompt, form entry */}
            <section className="col-span-1 lg:col-span-7 flex flex-col justify-center pr-0 lg:pr-6">
              <header className="mb-8 relative">
                <div className="inline-flex items-center gap-2 mb-3 bg-blue-500/5 border border-blue-500/10 px-3.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping"></span>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-blue-400 font-mono font-bold">
                    {currentTime || "October 24, 2026 • Local Time 22:14"}
                  </span>
                </div>
                <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-white leading-none">
                  Welcome back,<br/><span className="galaxy-text">Stargazer.</span>
                </h1>
              </header>

              <div className="max-w-xl">
                {/* Wisdom card prompt with rotate option */}
                <div className="pl-6 border-l-2 border-blue-500/40 py-1 mb-8 relative group bg-white/[0.01] hover:bg-white/[0.02] pr-12 rounded-r-lg transition-all">
                  <p className="text-[9px] uppercase tracking-[0.3em] text-blue-400/60 mb-2 font-mono font-bold">Daily Stargaze Reflection</p>
                  <h3 className="text-lg sm:text-xl font-light leading-relaxed italic text-white/90">
                    &quot;{REFLECTION_PROMPTS[currentPromptIdx]}&quot;
                  </h3>
                  <button 
                    onClick={rotatePrompt}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-white/10 hover:text-white text-white/40 transition-all cursor-pointer"
                    title="Cycle Cosmic Reflection Prompt"
                  >
                    <RefreshCw className="w-3.5 h-3.5 transform hover:rotate-180 transition-transform duration-500" />
                  </button>
                </div>

                {/* Celestial Inscribe Form container with absolute premium flair */}
                <form onSubmit={submitMemory} className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-md relative overflow-hidden shadow-2xl">
                  {/* Glowing background hint inside form */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-500/10 to-transparent rounded-bl-3xl pointer-events-none"></div>
                  
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs uppercase tracking-widest text-white/60 font-mono font-bold flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-blue-400" />
                      Inscribe New Celestial Memory
                    </span>
                    <span className="text-[10px] font-mono text-white/30">RA/DEC Coordinate System</span>
                  </div>

                  {/* Title Input */}
                  <div className="mb-4">
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Optional: Enter a title for this stellar reflection..."
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white/95 placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all font-mono"
                    />
                  </div>

                  {/* Reflection Input */}
                  <div className="mb-4">
                    <textarea
                      ref={textRef}
                      value={newText}
                      onChange={(e) => setNewText(e.target.value)}
                      placeholder="Translate your current universe state, feeling, or dream into words..."
                      className="w-full h-24 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs sm:text-sm text-white/90 placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 resize-none transition-all"
                    />
                  </div>

                  {/* Mood Selector Row */}
                  <div className="mb-4">
                    <span className="block text-[10px] uppercase tracking-widest text-white/40 mb-2 font-mono font-bold">Select Cosmic Mood alignment (Max 3)</span>
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABLE_TAGS.map((tag) => {
                        const isSelected = newTags.includes(tag.name);
                        return (
                          <button
                            key={tag.name}
                            type="button"
                            onClick={() => toggleTag(tag.name)}
                            className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-semibold border font-mono transition-all duration-300 cursor-pointer ${
                              isSelected 
                                ? 'bg-blue-500 text-white border-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.4)] font-bold' 
                                : 'bg-white/[0.02] hover:bg-white/[0.08] text-white/50 border-white/10'
                            }`}
                          >
                            {tag.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dynamic placement selection system */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <span className="block text-[10px] uppercase tracking-widest text-white/40 mb-1.5 font-mono font-bold">Stellar Coordinate</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => { setCoordinateMode('click'); if(audioEnabled) synth.playChime(300, 0.5); }}
                          className={`flex-1 py-1.5 text-[10px] uppercase tracking-wider font-semibold font-mono border rounded-lg transition-all ${coordinateMode === 'click' ? 'bg-blue-500/10 text-blue-300 border-blue-500/40' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/60'}`}
                        >
                          Manual (Sky Plot)
                        </button>
                        <button
                          type="button"
                          onClick={() => { setCoordinateMode('random'); if(audioEnabled) synth.playChime(420, 0.5); }}
                          className={`flex-1 py-1.5 text-[10px] uppercase tracking-wider font-semibold font-mono border rounded-lg transition-all ${coordinateMode === 'random' ? 'bg-amber-500/10 text-amber-300 border-amber-500/40' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/60'}`}
                        >
                          Auto Drift
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="block text-[10px] uppercase tracking-widest text-white/40 mb-1.5 font-mono font-bold">Stellar Magnitude</span>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map(mag => (
                          <button
                            key={mag}
                            type="button"
                            onClick={() => { setNewMagnitude(mag); if(audioEnabled) synth.playChime(220 + mag * 110, 0.4); }}
                            className={`flex-1 h-7 text-[10px] font-mono font-semibold rounded-lg border transition-all ${newMagnitude === mag ? 'bg-white text-black border-white font-bold' : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/60'}`}
                          >
                            {mag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Submission and prompt link */}
                  <div className="flex items-center justify-between gap-4 pt-2 border-t border-white/5">
                    <div className="text-[10px] font-mono text-white/40 hidden sm:block">
                      {coordinateMode === 'click' ? (
                        <span>Plotted at <b className="text-white/70">RA {customCoordinate.x}% / DEC {customCoordinate.y}%</b></span>
                      ) : (
                        <span>Will align spontaneously in the void.</span>
                      )}
                    </div>
                    <button 
                      type="submit"
                      className="w-full sm:w-auto group relative flex items-center justify-center gap-3 bg-white text-black px-6 py-3.5 rounded-full overflow-hidden font-bold transition-all hover:bg-blue-50 hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] cursor-pointer"
                    >
                      <span className="uppercase tracking-[0.15em] text-[10px] font-semibold">Inscribe to the Stars</span>
                      <Plus className="w-3.5 h-3.5 text-black group-hover:rotate-90 transition-transform" />
                    </button>
                  </div>
                </form>
              </div>
            </section>

            {/* Right: Streak status & visual summary card */}
            <section className="col-span-1 lg:col-span-5 flex flex-col gap-6 justify-center">
              
              {/* Streak tracker */}
              <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-8 backdrop-blur-md relative overflow-hidden shadow-xl hover:border-white/15 transition-all group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-xl group-hover:bg-blue-500/10 transition-all"></div>
                <div className="flex justify-between items-center sm:items-start gap-4">
                  <div>
                    <h4 className="text-[10px] uppercase tracking-widest text-[#E0E0E0]/50 mb-2 font-mono font-bold flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                      Current Orbit Sequence
                    </h4>
                    <h3 className="text-5xl font-bold tracking-tighter text-white font-mono">
                      {streakCount} <span className="text-xs uppercase font-light tracking-[0.2em] text-[#E0E0E0]/60 ml-1">consecutive cosmic alignments</span>
                    </h3>
                    <p className="text-[11px] text-white/40 mt-3 max-w-xs block leading-normal">
                      Excellent tracking stargazer! Keep updating daily to increase your orbital synchronization and manifest larger star maps.
                    </p>
                    
                    {/* Manual adjusts for simulation fidelity */}
                    <div className="flex gap-2 mt-4">
                      <button 
                        onClick={() => { setStreakCount(prev => Math.max(0, prev - 1)); if(audioEnabled) synth.playChime(180, 0.4); }}
                        className="px-2 py-1 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-[10px] font-mono text-white/60 hover:text-white"
                        title="Decrease consecutive alignment count"
                      >
                        - Reset day
                      </button>
                      <button 
                        onClick={() => { setStreakCount(prev => prev + 1); if(audioEnabled) synth.playChime(330, 0.4); }}
                        className="px-2 py-1 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-[10px] font-mono text-white/60 hover:text-white"
                        title="Force increment consecutive synchronization"
                      >
                        + Align orbit
                      </button>
                    </div>
                  </div>

                  {/* SVG orbital tracker visualizer */}
                  <div className="relative w-24 h-24 shrink-0 flex items-center justify-center select-none">
                    <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                      {/* Grey path */}
                      <circle cx="18" cy="18" r="16" fill="text-transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="1.5" />
                      {/* Active orbital arc */}
                      <circle 
                        cx="18" 
                        cy="18" 
                        r="16" 
                        fill="text-transparent" 
                        stroke="#60A5FA" 
                        strokeWidth="2" 
                        strokeDasharray={`${Math.min(100, Math.max(0, (streakCount % 30) * 3.33))}, 100`}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
                      <span className="text-white font-bold text-xs">{(streakCount % 30)}/30</span>
                      <span className="text-[7px] text-white/40 uppercase">ORBIT X</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Latest memory preview box */}
              {activeMemoryItem ? (
                <div 
                  onClick={() => setActiveTab('canvas')}
                  className="bg-white/[0.02] border border-white/10 rounded-3xl overflow-hidden flex flex-col backdrop-blur-md hover:border-white/20 transition-all group shadow-xl cursor-pointer"
                >
                  <div className="h-28 w-full relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020204] to-transparent z-10"></div>
                    <div className="absolute inset-0 bg-blue-950/20 z-0"></div>
                    {/* Tiny visual coordinate dot map */}
                    <div className="absolute inset-0 p-6 opacity-30">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full absolute top-[30%] left-[25%] animate-pulse"></div>
                      <div className="w-1 h-1 bg-white rounded-full absolute top-[55%] left-[50%]"></div>
                      <div className="w-0.5 h-0.5 bg-white rounded-full absolute top-[20%] left-[70%]"></div>
                      <div className="w-1.5 h-1.5 bg-amber-400 rounded-full absolute top-[60%] left-[75%] animate-pulse duration-3000"></div>
                      {/* Constellation web lines */}
                      <svg className="absolute inset-0 w-full h-full stroke-white/10 fill-none" strokeWidth="0.5">
                        <line x1="25%" y1="30%" x2="50%" y2="55%" />
                        <line x1="50%" y1="55%" x2="75%" y2="60%" />
                        <line x1="75%" y1="60%" x2="70%" y2="20%" />
                      </svg>
                    </div>
                    <div className="absolute bottom-3 left-6 z-20 text-[9px] uppercase tracking-widest text-[#E0E0E0]/50 font-mono font-bold">
                      Latest Archive Entry plotted
                    </div>
                  </div>

                  <div className="p-6">
                    <p className="text-[9px] font-mono text-white/30 mb-2">{activeMemoryItem.formattedDate}</p>
                    <h4 className="text-base font-normal text-white line-clamp-2 italic mb-4">
                      &quot;{activeMemoryItem.text}&quot;
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {activeMemoryItem.tags.map(tag => {
                        const tagObj = AVAILABLE_TAGS.find(t => t.name === tag);
                        return (
                          <span 
                            key={tag} 
                            className={`px-2.5 py-0.5 rounded-full border text-[8px] uppercase tracking-widest font-semibold font-mono ${tagObj ? tagObj.color : 'text-white/60 border-white/10 bg-white/5'}`}
                          >
                            {tag}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-8 backdrop-blur-md text-center py-12">
                  <Moon className="w-8 h-8 text-white/20 mx-auto mb-3 animate-float" />
                  <p className="text-xs uppercase tracking-wider text-white/50 font-mono">Stellar timeline is silent</p>
                  <p className="text-[10px] text-white/30 mt-1">Inscribe your very first memory reflection on the left.</p>
                </div>
              )}

              {/* Timeline quick navigation */}
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center -space-x-1.5 font-mono select-none">
                  {memories.slice(0, 4).map((m, idx) => (
                    <button
                      key={m.id}
                      onClick={() => { setSelectedMemoryId(m.id); if(audioEnabled) synth.playChime(300 + idx * 50, 0.5); }}
                      className={`w-7 h-7 rounded-full border text-[9px] font-bold flex items-center justify-center transition-all cursor-pointer ${selectedMemoryId === m.id ? 'bg-blue-500 border-blue-400 text-white shadow-lg shadow-blue-500/20 scale-110 relative z-10' : 'bg-[#0f111a] hover:bg-white/10 border-white/10 text-white/60'}`}
                      title={m.headline}
                    >
                      {idx + 1}
                    </button>
                  ))}
                  {memories.length > 4 && (
                    <div className="w-7 h-7 rounded-full bg-white/[0.03] border border-white/10 text-[9px] text-white/40 flex items-center justify-center font-bold">
                      +{memories.length - 4}
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => setActiveTab('archive')}
                  className="text-[9px] uppercase tracking-[0.2em] font-mono text-blue-400 hover:text-blue-300 hover:underline transition-all cursor-pointer"
                >
                  View Full Timeline
                </button>
              </div>

            </section>
          </div>
        )}

        {/* ==================== TAB 2: INTERACTIVE SKY CONSTELLATION MAP ==================== */}
        {activeTab === 'canvas' && (
          <div className="flex flex-col gap-6 w-full">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xs uppercase tracking-[0.3em] text-blue-400 mb-2 font-mono font-bold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-spin" />
                  Celestial Atmosphere Chart
                </h2>
                <h1 className="text-3xl font-bold tracking-tight text-white leading-none">Interactive Sky Dome</h1>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#E0E0E0]/40">
                  Click anywhere in the dome to plot a star draft coordinate:
                </span>
                <div className="px-3.5 py-1 text-xs border border-white/10 rounded-full font-mono bg-white/[0.02]">
                  Draft Coord: <b className="text-blue-400">RA {customCoordinate.x}% / DEC {customCoordinate.y}%</b>
                </div>
              </div>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
              {/* Massive Celestial Star Canvas */}
              <div className="col-span-1 xl:col-span-8 flex flex-col">
                <div 
                  ref={canvasContainerRef}
                  onClick={handleSkyClick}
                  onMouseMove={handleSkyMouseMove}
                  onMouseLeave={() => setCanvasFeedback(prev => ({ ...prev, hover: false }))}
                  className="w-full aspect-[4/3] sm:aspect-[16/9] bg-[#030306] border border-white/10 rounded-2xl relative overflow-hidden cursor-crosshair group shadow-2xl transition-all"
                >
                  {/* Subtle Radar Swirl Sweep */}
                  <div className="absolute inset-x-0 inset-y-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#030306_80%)]"></div>
                  
                  {/* Astronomical grid overlays */}
                  <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-5 pointer-events-none font-mono">
                    {Array.from({ length: 36 }).map((_, i) => (
                      <div key={i} className="border-[0.5px] border-white text-[7px] p-1 flex items-start justify-start text-white/50 select-none">
                        #{i + 1}
                      </div>
                    ))}
                  </div>

                  {/* Sky Center Target Rings */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[35%] aspect-square rounded-full border border-white/[0.02] pointer-events-none"></div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[65%] aspect-square rounded-full border border-white/[0.01] pointer-events-none"></div>

                  <svg className="absolute inset-0 w-full h-full stroke-blue-500/10 fill-none pointer-events-none" strokeWidth="0.5">
                    {/* Constellation connector lines between sequential active memories! */}
                    {memories.map((m, idx) => {
                      if (idx === memories.length - 1) return null;
                      const next = memories[idx + 1];
                      return (
                        <line 
                          key={`line-${m.id}`}
                          x1={`${m.x}%`} 
                          y1={`${m.y}%`} 
                          x2={`${next.x}%`} 
                          y2={`${next.y}%`} 
                          className="stroke-blue-400/20"
                          strokeWidth={selectedMemoryId === m.id || selectedMemoryId === next.id ? 1.5 : 0.6}
                          strokeDasharray={selectedMemoryId === m.id || selectedMemoryId === next.id ? "3,3" : undefined}
                        />
                      );
                    })}
                  </svg>

                  {/* Render All Star Points */}
                  {memories.map((m) => {
                    const isSelected = selectedMemoryId === m.id;
                    const magnitudeSize = m.magnitude * 2 + 3; // mapping magnitude 1-5 to pixel sizes
                    const tagTheme = AVAILABLE_TAGS.find(t => m.tags.includes(t.name)) || { color: "bg-white" };

                    return (
                      <div
                        key={m.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMemoryId(m.id);
                          playMoodChime(m.tags);
                        }}
                        style={{ left: `${m.x}%`, top: `${m.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group`}
                        title={`${m.headline} (${m.tags.join(', ')})`}
                      >
                        {/* Selected Pulsing Aura rings */}
                        {isSelected && (
                          <div className="absolute w-12 h-12 -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-400/30 animate-ping duration-2000 pointer-events-none"></div>
                        )}
                        
                        {/* Standard glowing aura around the star */}
                        <div 
                          style={{ width: `${magnitudeSize * 4}px`, height: `${magnitudeSize * 4}px` }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-sm transition-all duration-300 opacity-60 group-hover:opacity-100 ${
                            m.tags.includes('Wonder') ? 'bg-amber-400/30' :
                            m.tags.includes('Melancholy') ? 'bg-indigo-400/30' :
                            m.tags.includes('Peace') ? 'bg-emerald-400/30' :
                            m.tags.includes('Discovery') ? 'bg-blue-400/30' : 'bg-white/20'
                          }`}
                        ></div>

                        {/* Core Star Body */}
                        <div 
                          style={{ width: `${magnitudeSize}px`, height: `${magnitudeSize}px` }}
                          className={`rounded-full shadow-lg border border-white/20 transition-transform duration-300 relative z-10 group-hover:scale-150 animate-twinkle ${
                            m.tags.includes('Wonder') ? 'bg-amber-300 shadow-amber-400/50' :
                            m.tags.includes('Melancholy') ? 'bg-indigo-300 shadow-indigo-400/50' :
                            m.tags.includes('Peace') ? 'bg-emerald-300 shadow-emerald-400/50' :
                            m.tags.includes('Discovery') ? 'bg-blue-300 shadow-blue-400/50' : 'bg-white'
                          }`}
                        ></div>

                        {/* Display Small Caption near Star if selected */}
                        {isSelected && (
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/80 border border-white/20 text-[9px] uppercase tracking-wider font-mono text-white px-2 py-1 rounded whitespace-nowrap z-30 pointer-events-none">
                            {m.tags[0] || "MEMORY"} • M{m.magnitude}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Rendering the "Draft Star" currently being placed or clicked */}
                  {coordinateMode === 'click' && (
                    <div 
                      style={{ left: `${customCoordinate.x}%`, top: `${customCoordinate.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30"
                    >
                      <div className="w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-amber-400/40 animate-spin duration-5000"></div>
                      <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse absolute -translate-x-1/2 -translate-y-1/2 shadow-[0_0_8px_#fbbf24]"></div>
                      <span className="absolute left-3 top-2 bg-amber-950/90 text-amber-300 border border-amber-500/20 text-[8px] font-mono px-1 py-0.5 whitespace-nowrap">
                        DRAFT SPOT
                      </span>
                    </div>
                  )}

                  {/* Real-time coordinates cursor tracking */}
                  {canvasFeedback.hover && (
                    <div 
                      style={{ left: `${canvasFeedback.x}%`, top: `${canvasFeedback.y}%` }}
                      className="absolute translate-x-4 -translate-y-6 bg-black/60 text-white/50 text-[7px] font-mono px-1.5 py-0.5 rounded pointer-events-none border border-white/5 select-none"
                    >
                      X:{canvasFeedback.x} Y:{canvasFeedback.y}
                    </div>
                  )}

                  {/* Starry Instructions footer inside Canvas */}
                  <div className="absolute bottom-4 left-6 right-6 z-20 flex justify-between items-center text-[10px] font-mono text-white/40 pointer-events-none select-none">
                    <span>Total Plotted Stars: <b className="text-white/70">{memories.length}</b></span>
                    <span>Click dome space to configure draft coordinates manual.</span>
                  </div>
                </div>
              </div>

              {/* Sidebar with active memory breakdown selection details */}
              <div className="col-span-1 xl:col-span-4 flex flex-col gap-4">
                <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-md flex-1 flex flex-col justify-between shadow-xl">
                  {activeMemoryItem ? (
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
                          <div>
                            <span className="text-[10px] uppercase font-mono tracking-widest text-[#E0E0E0]/40 block">Stargazer Record</span>
                            <span className="text-xs font-mono font-bold text-blue-400">{activeMemoryItem.formattedDate}</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono text-white/40 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                              RA {activeMemoryItem.x}% / DEC {activeMemoryItem.y}%
                            </span>
                          </div>
                        </div>

                        <div className="mb-6">
                          <h3 className="text-sm font-semibold uppercase tracking-wider font-mono text-[#E0E0E0]/60 mb-2">The Celestial Scribe</h3>
                          <p className="text-sm sm:text-base leading-relaxed italic text-white leading-relaxed font-light bg-black/20 p-4 rounded-xl border border-white/5">
                            &quot;{activeMemoryItem.text}&quot;
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                          <div>
                            <span className="block text-[10px] uppercase tracking-widest text-white/40 mb-1 font-mono">Star Magnitude</span>
                            <div className="flex items-center gap-1.5 font-mono text-xs">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <span 
                                  key={i} 
                                  className={`w-2.5 h-2.5 rounded-full ${i < activeMemoryItem.magnitude ? 'bg-amber-300 shadow-[0_0_5px_#fbbf24]' : 'bg-white/10'}`}
                                ></span>
                              ))}
                              <span className="text-[10px] text-amber-200/80 ml-1">Class {activeMemoryItem.magnitude}</span>
                            </div>
                          </div>

                          <div>
                            <span className="block text-[10px] uppercase tracking-widest text-white/40 mb-1 font-mono">Vortex Energy</span>
                            <div className="flex items-center gap-2 font-mono text-xs">
                              <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                                <div style={{ width: `${activeMemoryItem.energyLevel}%` }} className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"></div>
                              </div>
                              <span className="text-[10px] whitespace-nowrap text-indigo-300 font-bold">{activeMemoryItem.energyLevel}%</span>
                            </div>
                          </div>
                        </div>

                        <div className="mb-4">
                          <span className="block text-[10px] uppercase tracking-widest text-white/40 mb-2 font-mono">Manifested Mood Harmony</span>
                          <div className="flex flex-wrap gap-2">
                            {activeMemoryItem.tags.map(tag => {
                              const tg = AVAILABLE_TAGS.find(t => t.name === tag);
                              return (
                                <span 
                                  key={tag}
                                  className={`px-3 py-1 rounded-full border text-[10px] font-mono tracking-widest uppercase font-semibold ${tg ? tg.color : 'bg-white/5 border-white/5'}`}
                                >
                                  {tag}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-4">
                        <button
                          onClick={(e) => deleteMemory(activeMemoryItem.id, e)}
                          className="flex items-center gap-1 text-red-400 hover:text-red-300 text-xs font-mono px-3 py-1.5 rounded-lg hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Purge memory</span>
                        </button>
                        
                        <span className="text-[9px] font-mono text-white/30 italic">Click coordinate on map to toggle stars</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col justify-center items-center py-12 text-center text-white/40 font-mono">
                      <HelpCircle className="w-8 h-8 text-white/10 mb-2 animate-float" />
                      <p className="text-xs uppercase tracking-wider">No star inspected</p>
                      <p className="text-[10px] text-white/20 mt-1">Select an active star in the celestial chart dome on the left to read its properties.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: THE MEMORY VAULT ARCHIVE ==================== */}
        {activeTab === 'archive' && (
          <div className="flex flex-col gap-6 w-full">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xs uppercase tracking-[0.3em] text-blue-400 mb-2 font-mono font-bold flex items-center gap-2">
                  <div className="w-4 h-4 flex items-center justify-center shrink-0">
                    {isBookOpen ? (
                      <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                    ) : (
                      <Book className="w-3.5 h-3.5 text-blue-400" />
                    )}
                  </div>
                  Chronological Stargaze Index
                </h2>
                <h1 className="text-3xl font-bold tracking-tight text-white leading-none">The Vault Archive</h1>
              </div>

              {/* Filtering + Searching Toolbar */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                {/* Search Bar */}
                <div className="w-full sm:w-64 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input
                    type="text"
                    placeholder="Search cosmic records..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-full pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50 placeholder:text-white/30 font-mono"
                  />
                </div>

                {/* Filter tags option */}
                <div className="w-full sm:w-auto">
                  <select
                    value={selectedFilterTag}
                    onChange={(e) => setSelectedFilterTag(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-full px-4 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50 font-mono"
                  >
                    <option value="All">All Mood Grids</option>
                    {AVAILABLE_TAGS.map(t => (
                      <option key={t.name} value={t.name}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </header>

            {/* Grid display of archive records */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Left Column: List of items */}
              <div className={`col-span-1 md:col-span-7 flex flex-col gap-3 max-h-[60vh] overflow-y-auto pr-2 ${activeMobileView === 'reader' ? 'hidden md:flex' : 'flex'}`}>
                {filteredMemories.length > 0 ? (
                  filteredMemories.map(m => {
                    const isSelected = selectedMemoryId === m.id;
                    return (
                      <div
                        key={m.id}
                        onClick={() => { setSelectedMemoryId(m.id); playMoodChime(m.tags); setActiveMobileView('reader'); }}
                        className={`p-5 rounded-xl border transition-all duration-300 cursor-pointer text-left relative group ${
                          isSelected 
                            ? 'bg-white/[0.04] border-white/30 shadow-[0_0_15px_rgba(255,255,255,0.05)]' 
                            : 'bg-white/[0.01] hover:bg-white/[0.03] border-white/5'
                        }`}
                      >
                        {/* Decorative Left Tag Accent Bar */}
                        <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-3/5 rounded-r ${
                          m.tags.includes('Wonder') ? 'bg-amber-400' :
                          m.tags.includes('Melancholy') ? 'bg-indigo-400' :
                          m.tags.includes('Peace') ? 'bg-emerald-400' :
                          m.tags.includes('Discovery') ? 'bg-blue-400' : 'bg-white/40'
                        }`}></div>

                        <div className="flex items-center justify-between gap-4 mb-2 pl-2">
                          <span className="text-[10px] font-mono text-white/40 font-bold flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-blue-400/60" />
                            {m.formattedDate}
                          </span>
                          <span className="text-[9px] font-mono text-white/30">
                            Coordinate Plot RA {m.x}% / DEC {m.y}%
                          </span>
                        </div>

                        <h4 className="text-sm font-semibold text-white pl-2 group-hover:text-amber-100 transition-colors">
                          {m.headline}
                        </h4>
                        <p className="text-xs text-white/60 leading-relaxed line-clamp-2 mt-1.5 mb-2 pl-2 italic">
                          &quot;{m.text}&quot;
                        </p>

                        <div className="flex items-center justify-between pt-2 pl-2 border-t border-white/5">
                          <div className="flex flex-wrap gap-1">
                            {m.tags.map(t => (
                              <span 
                                key={t} 
                                className="text-[8px] uppercase tracking-wider font-mono text-white/50 px-2 py-0.5 rounded bg-white/5 border border-white/5"
                              >
                                {t}
                              </span>
                            ))}
                          </div>

                          <button
                            onClick={(e) => deleteMemory(m.id, e)}
                            className="text-red-400/40 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity rounded cursor-pointer"
                            title="Erase memory star"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="bg-white/[0.01] border border-white/15 rounded-xl p-12 text-center text-white/40 font-mono">
                    <Moon className="w-8 h-8 mx-auto mb-3 text-white/10 animate-float" />
                    <p className="text-xs uppercase tracking-wider">No matching stellar logs found</p>
                    {searchTerm && <p className="text-[10px] text-white/20 mt-1">Try adjusting your search terms or filters.</p>}
                  </div>
                )}
              </div>

              {/* Right Column: Full Expanded Reader view */}
              <div className={`col-span-1 md:col-span-5 ${activeMobileView === 'list' ? 'hidden md:block' : 'block'}`}>
                <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-md sticky top-0 shadow-2xl min-h-[40vh] flex flex-col justify-between">
                  {activeMemoryItem ? (
                    <div className="flex flex-col h-full justify-between">
                      <div>
                        {/* Mobile Back Button */}
                        <button
                          onClick={() => setActiveMobileView('list')}
                          className="md:hidden mb-4 flex items-center gap-1.5 text-blue-400 font-mono text-xs cursor-pointer hover:underline"
                        >
                          <ChevronLeft className="w-4 h-4" /> Back to Archive List
                        </button>

                        {/* Title and stats bar */}
                        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
                          <div>
                            <span className="text-[10px] uppercase tracking-widest font-mono text-[#E0E0E0]/40">Active Star Reading</span>
                            <h3 className="text-sm font-mono font-bold text-blue-400">{activeMemoryItem.formattedDate}</h3>
                          </div>
                          <span className="px-3 py-1 font-mono text-[9px] bg-[#0c0d15] rounded border border-white/10 text-white/50">
                            COORD RA:{activeMemoryItem.x}% / DE:{activeMemoryItem.y}%
                          </span>
                        </div>

                        {/* Large body text print */}
                        <div className="relative mb-6">
                          <span className="text-7xl font-mono text-white/5 absolute -top-8 -left-3 pointer-events-none select-none">“</span>
                          <p className="text-sm sm:text-base leading-relaxed italic text-white/90 font-light relative z-15 bg-black/30 p-5 rounded-2xl border border-white/5">
                            {activeMemoryItem.text}
                          </p>
                        </div>

                        {/* Meta Grid stats */}
                        <div className="grid grid-cols-2 gap-4 pb-4 mb-4 border-b border-white/5">
                          <div className="bg-white/[0.01] p-3 rounded-xl border border-white/5 font-mono">
                            <span className="text-[9px] text-white/40 block">Stellar Magnitude</span>
                            <span className="text-xs text-amber-200 font-bold">Class {activeMemoryItem.magnitude} Sparkle</span>
                          </div>
                          <div className="bg-white/[0.01] p-3 rounded-xl border border-white/5 font-mono">
                            <span className="text-[9px] text-white/40 block">Orbital Energy</span>
                            <span className="text-xs text-indigo-300 font-bold">{activeMemoryItem.energyLevel}% Align</span>
                          </div>
                        </div>

                        {/* Associated Tags */}
                        <div>
                          <span className="block text-[10px] uppercase font-mono tracking-widest text-[#E0E0E0]/40 mb-2">Vortex Mood Coordinates</span>
                          <div className="flex flex-wrap gap-2">
                            {activeMemoryItem.tags.map(tag => {
                              const tagVal = AVAILABLE_TAGS.find(t => t.name === tag);
                              return (
                                <span 
                                  key={tag}
                                  className={`px-3 py-1 rounded bg-[#0c0d15] border text-[9px] font-mono tracking-wider uppercase font-semibold ${tagVal ? tagVal.color : 'text-white/60 border-white/10'}`}
                                >
                                  {tag}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="pt-6 mt-6 border-t border-white/5 flex items-center justify-between">
                        <button
                          onClick={(e) => deleteMemory(activeMemoryItem.id, e)}
                          className="flex items-center gap-1.5 text-red-400 hover:text-red-300 transition-all text-xs font-mono py-1 px-3.5 hover:bg-red-500/10 rounded-lg border border-transparent hover:border-red-500/20 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Purge star memory</span>
                        </button>
                        
                        <div className="text-[9px] font-mono text-white/30">
                          ID: <span className="opacity-80">{activeMemoryItem.id}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-20 text-white/40 font-mono">
                      <HelpCircle className="w-8 h-8 text-white/10 mx-auto mb-2 animate-float" />
                      <p className="text-xs uppercase tracking-wider">Empty vault inspection</p>
                      <p className="text-[10px] text-white/20 mt-1">Select any cell record on the left to review its deep stellar translation logs.</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==================== TAB 4: COSMIC ALIGNMENT (CHARTS & ANALYTICS) ==================== */}
        {activeTab === 'harmony' && (
          <div className="flex flex-col gap-6 w-full">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xs uppercase tracking-[0.3em] text-blue-400 mb-2 font-mono font-bold flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20 animate-fire-pop" />
                  Orbital Synchronies breakdown
                </h2>
                <h1 className="text-3xl font-bold tracking-tight text-white leading-none">Cosmic Alignment Analysis</h1>
              </div>
              <div className="px-4 py-1.5 bg-white/[0.03] border border-white/10 rounded-full font-mono text-xs text-white/60">
                Stellar database holds <b className="text-white">{memories.length} recorded stellar indices</b>
              </div>
            </header>

            {/* Restructured Harmony Cards: 3 equal height cards in a row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Total Stats card */}
              <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-md relative overflow-hidden shadow-xl flex flex-col justify-between min-h-[140px]">
                <div>
                  <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1">Active Star Index</span>
                  <h3 className="text-4xl font-mono font-bold text-white">{memories.length}</h3>
                </div>
                <p className="text-[11px] text-white/40 block leading-relaxed mt-2">
                  Total recorded constellation nodes plotted in your private atmosphere.
                </p>
              </div>

              {/* Average cosmic energy level */}
              <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-md relative overflow-hidden shadow-xl flex flex-col justify-between min-h-[140px]">
                <div>
                  <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1">Average Celestial Resonance</span>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-4xl font-mono font-bold text-blue-300">{avgEnergyLevel}%</span>
                    <span className="text-[10px] uppercase font-mono text-white/50">alignment</span>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div style={{ width: `${avgEnergyLevel}%` }} className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-400 rounded-full"></div>
                  </div>
                </div>
                <p className="text-[10px] font-mono text-white/35 mt-2">
                  Energy overlay index.
                </p>
              </div>

              {/* Consecutive nights orbit sync block */}
              <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-md relative overflow-hidden shadow-xl flex flex-col justify-between min-h-[140px]">
                <div>
                  <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1">Orbital Duration Limit</span>
                  <h3 className="text-3xl font-mono font-bold text-amber-300">{streakCount} Days</h3>
                </div>
                <p className="text-[11px] text-white/40 tracking-normal block mt-2">
                  Highest consecutive alignment threshold logged in Nakastra records.
                </p>
              </div>
            </div>

            {/* MoodSpectrum and SVG Radial Display */}
            <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-xl w-full">
              <div className="mb-6">
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#E0E0E0]/40 block">Stellar Feeling Harmony</span>
                <h3 className="text-md uppercase font-mono font-bold text-white">Mood Spectrum Distribution</h3>
                <p className="text-xs text-white/40 mt-1">A real-time proportional graph representing your logged mental alignments.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center py-4">
                {/* Visual Bar representation */}
                <div className="space-y-4">
                  {moodStats.map((stat, idx) => {
                    const isMain = idx === 0;
                    return (
                      <div key={stat.name} className="flex flex-col">
                        <div className="flex justify-between text-xs font-mono mb-1">
                          <span className={`font-semibold ${isMain ? 'text-white' : 'text-white/60'}`}>
                            {stat.name} {isMain && <span className="text-[9px] font-bold text-blue-400">(Dominant alignment)</span>}
                          </span>
                          <span className="text-white/40">{stat.percentage}% ({stat.count} stars)</span>
                        </div>
                        <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden border border-white/[0.01]">
                          <div 
                            style={{ width: `${stat.percentage}%` }} 
                            className={`h-full bg-gradient-to-r ${
                              stat.name === 'Wonder' ? 'from-amber-400 to-amber-500' :
                              stat.name === 'Melancholy' ? 'from-indigo-400 to-indigo-500' :
                              stat.name === 'Peace' ? 'from-emerald-400 to-emerald-500' :
                              stat.name === 'Discovery' ? 'from-blue-400 to-blue-500' :
                              stat.name === 'Solitude' ? 'from-pink-400 to-pink-500' :
                              stat.name === 'Entropy' ? 'from-red-400 to-red-500' :
                              stat.name === 'Serenity' ? 'from-teal-400 to-teal-500' : 'from-purple-400 to-purple-500'
                            } rounded-full`}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Creative Radial SVG display */}
                <div className="flex flex-col items-center justify-center">
                  <div className="relative w-56 h-56 flex items-center justify-center select-none">
                    {moodStats.slice(0, 4).map((stat, idx) => {
                      const size = 180 - (idx * 35);
                      const colorHex = 
                        stat.name === 'Wonder' ? '#FBBF24' :
                        stat.name === 'Melancholy' ? '#818CF8' :
                        stat.name === 'Peace' ? '#34D399' :
                        stat.name === 'Discovery' ? '#60A5FA' : '#E0E0E0';
                      const strokeArr = (stat.percentage / 100) * (3.14159 * size);

                      return (
                        <svg key={stat.name} className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                          <circle 
                            cx="100" 
                            cy="100" 
                            r={size / 2} 
                            fill="none" 
                            stroke="rgba(255,255,255,0.02)" 
                            strokeWidth="2.5" 
                          />
                          <circle 
                            cx="100" 
                            cy="100" 
                            r={size / 2} 
                            fill="none" 
                            stroke={colorHex} 
                            strokeWidth="4" 
                            strokeDasharray={`${strokeArr} 1000`}
                            className="transition-all duration-1000"
                          />
                        </svg>
                      );
                    })}
                    {/* Central sun indicator */}
                    <div className="w-12 h-12 bg-black border border-white/20 rounded-full flex flex-col items-center justify-center z-10 shadow-2xl">
                      <Moon className="w-5 h-5 text-blue-400 animate-float" />
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3 justify-center text-[10px] font-mono text-white/50 max-w-sm select-none">
                    {moodStats.slice(0, 4).map((stat, idx) => (
                      <div key={stat.name} className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${
                          stat.name === 'Wonder' ? 'bg-amber-400' :
                          stat.name === 'Melancholy' ? 'bg-indigo-400' :
                          stat.name === 'Peace' ? 'bg-emerald-400' : 'bg-blue-400'
                        }`}></span>
                        <span>{stat.name} ({stat.percentage}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: VAULT SETTINGS & CONTROLS ==================== */}
        {/* ==================== TAB 5: VAULT SETTINGS & CONTROLS ==================== */}
        {activeTab === 'settings' && (
          <div className="flex flex-col gap-6 w-full">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xs uppercase tracking-[0.3em] text-blue-400 mb-2 font-mono font-bold flex items-center gap-1.5">
                  <Settings className="w-3.5 h-3.5 text-blue-400 animate-spin-back-and-forth" />
                  Celestial Maintenance Deck
                </h2>
                <h1 className="text-3xl font-bold tracking-tight text-white leading-none">Nakastra Terminal Settings</h1>
              </div>
              <div className="text-xs font-mono text-white/40">
                Aether Engine Version 2.4.0 • Local Storage Persistence Active
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Audio and Interface Customizer */}
              <div className="col-span-1 lg:col-span-6 flex flex-col gap-6">
                <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-xl text-left">
                  <h3 className="text-base font-semibold text-white mb-2 font-mono uppercase tracking-wider">Aether Ambient Synthesizer</h3>
                  <p className="text-xs text-white/40 mb-6 leading-relaxed">
                    Toggle your atmospheric deep sleep space music generator as you browse the dome. Nakastra comes with soundscapes procedural synthesis modules built natively.
                  </p>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-black/40 border border-white/5 rounded-xl mb-4">
                    <div>
                      <span className="block text-xs font-bold text-white font-mono">AETHER PROTOCOL STATE</span>
                      <span className="text-[10px] text-white/40">Toggle procedural audio response clicks and ambient drones.</span>
                    </div>
                    <button
                      onClick={() => setAudioEnabled(!audioEnabled)}
                      className={`px-5 py-2 rounded-full font-mono text-xs font-semibold tracking-wider cursor-pointer ${audioEnabled ? 'bg-blue-400 text-black font-bold shadow-lg shadow-blue-400/20' : 'bg-white/5 border border-white/15 text-white/60 hover:text-white'}`}
                    >
                      {audioEnabled ? "AUDIO SYNTH: ON" : "AUDIO SYNTH: OFF"}
                    </button>
                  </div>

                  {audioEnabled && (
                    <div className="space-y-3 p-4 border border-white/5 bg-white/[0.01] rounded-xl font-mono text-xs text-white/60">
                      <div className="flex justify-between items-center">
                        <span>Procedural Engine status</span>
                        <span className="text-emerald-400 font-bold">ONLINE</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Oscillators registered</span>
                        <span className="text-white">Sine (Aether chime), Sawtooth (Nebula drone)</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Atmosphere feedback click</span>
                        <span className="text-indigo-300">Pentatonic major scaler activation</span>
                      </div>
                      <button 
                        onClick={() => synth.playDeepDrone()}
                        className="w-full mt-2 py-2 border border-blue-500/30 hover:bg-blue-500/10 text-blue-300 rounded text-[10px] uppercase font-bold"
                      >
                        Trigger Test Nebula Space Drone
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-xl text-left font-mono">
                  <h3 className="text-base font-semibold text-white mb-2 uppercase tracking-wider">Celestial Guidance & Info</h3>
                  <p className="text-xs text-[#E0E0E0]/60 leading-relaxed mb-4">
                    Nakastra is a dedicated stargazer space reflection journal that pairs clean desktop-first minimalism with organic data tracking. Add your notes daily, select appropriate vibe coordinate positions, tag them, and watch your star sky auto-populate your life's constellation.
                  </p>
                  <div className="p-4 bg-[#0a0c14] border border-white/5 rounded-xl space-y-2 text-[10px] text-white/40">
                    <p>🌌 <b>Interactive Sky dome:</b> Hover points for star coordinates. Line connector strings represent logical journal pathways.</p>
                    <p>💫 <b>Magnitude values:</b> Higher numbers (M5) generate wider glowing neon star halos.</p>
                    <p>🔥 <b>Orbital Sequences:</b> Track unbroken daily additions to sync orbital trajectories.</p>
                  </div>
                </div>
              </div>

              {/* Data Export / Import and Destructive reset deck */}
              <div className="col-span-1 lg:col-span-6 flex flex-col gap-6">
                <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-xl text-left">
                  <h3 className="text-base font-semibold text-white mb-2 font-mono uppercase tracking-wider">Backup & Migration Operations</h3>
                  <p className="text-xs text-white/40 mb-6 leading-relaxed">
                    Export your private constellations to JSON map files or import existing star maps into your vault.
                  </p>

                  <div className="space-y-4">
                    {/* Export */}
                    <div className="flex items-center justify-between p-4 bg-black/40 border border-white/5 rounded-xl">
                      <div>
                        <span className="block text-xs font-bold text-white font-mono">EXPORT VAULT DATA</span>
                        <span className="text-[10px] text-white/40 block">Download all recorded stars as a local JSON database file.</span>
                      </div>
                      <button
                        onClick={exportJournal}
                        className="flex items-center gap-1.5 px-4 py-2 bg-white text-black hover:bg-blue-50 rounded-full font-mono text-xs font-semibold cursor-pointer shadow-md"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export Map</span>
                      </button>
                    </div>

                    {/* Import */}
                    <div className="flex items-center justify-between p-4 bg-black/40 border border-white/5 rounded-xl">
                      <div>
                        <span className="block text-xs font-bold text-white font-mono">IMPORT VAULT DATA</span>
                        <span className="text-[10px] text-white/40 block">Select a previously saved backup file to restore coordinates.</span>
                      </div>
                      <label className="flex items-center gap-1.5 px-4 py-2 bg-[#0c0d15] border border-white/10 hover:border-white/30 text-white rounded-full font-mono text-xs font-semibold cursor-pointer transition-colors shadow-md">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Select File</span>
                        <input
                          type="file"
                          accept=".json"
                          onChange={importJournal}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Destructive purger card */}
                <div className="bg-red-950/10 border border-red-500/20 rounded-2xl p-6 backdrop-blur-md shadow-xl text-left">
                  <h3 className="text-base font-semibold text-red-300 mb-2 font-mono uppercase tracking-wider">Critical Purge Protocols</h3>
                  <p className="text-xs text-red-200/50 mb-6 leading-relaxed">
                    Resetting deletes all local data caches permanently. Do not engage unless you plan on a total galactic rebirth.
                  </p>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-red-500/5 border border-red-500/20 rounded-xl">
                    <div>
                      <span className="block text-xs font-bold text-red-300 font-mono">Galactic Reboot Reset</span>
                      <span className="text-[10px] text-red-400/60 font-mono">Danger zone: irreversible.</span>
                    </div>
                    <button
                      onClick={resetStellarVault}
                      className="px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white font-mono text-xs font-semibold tracking-wider rounded-lg transition-all shadow-lg hover:shadow-red-500/20 cursor-pointer"
                    >
                      ENGAGE TOTAL PURGE
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* Decorative Cosmic Footer Accents */}
      <footer className="relative z-20 py-4 border-t border-white/5 mt-auto bg-[#020204]/80 backdrop-blur-sm flex flex-col items-center justify-center gap-2 select-none pointer-events-none">
        
        {/* Designer style glowing dot constellation element */}
        <div className="flex items-center gap-6 opacity-35">
          <div className="w-1 h-1 bg-white rounded-full"></div>
          <div className="w-1 h-1 bg-white rounded-full"></div>
          <div className="w-2.5 h-2.5 border border-white/40 rounded-full animate-pulse"></div>
          <div className="w-1 h-1 bg-white rounded-full"></div>
          <div className="w-1 h-1 bg-white rounded-full"></div>
        </div>

        <span className="text-[8px] uppercase tracking-[0.4em] text-white/30 font-mono">
          NAKASTRA COGNITIVE SKY SYSTEM • DESIGN IN ALLIGNMENT WITH ARTISTIC FLAIR
        </span>
      </footer>

    </div>
  );
}
