import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { characters, locations, worldview } from './data';
import { Volume2, VolumeX, SkipForward, X, Crosshair, Map as MapIcon, ShieldIcon, ShieldAlertIcon, ZapIcon, LockIcon } from 'lucide-react';

export default function App() {
  const [phase, setPhase] = useState<"ENTRY"|"HACKING"|"PROLOGUE"|"MAIN">("ENTRY");
  const [bgmPlaying, setBgmPlaying] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const startSequence = () => {
    const audio = new Audio("https://d7a.uk/16/heoro.mp3");
    audio.loop = true;
    audio.play().catch((e) => console.log("Audio play failed:", e));
    audioRef.current = audio;
    setPhase("HACKING");
  };

  const skipToMain = () => {
    setPhase("MAIN");
  };

  const toggleBgm = () => {
    if (audioRef.current) {
      if (bgmPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.log("Audio resume failed", e));
      }
      setBgmPlaying(!bgmPlaying);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0a0a0a] text-white">
      {/* Global Controls */}
      {phase !== "ENTRY" && (
        <div className="absolute top-4 right-4 z-50 flex gap-2">
          {phase !== "MAIN" && (
            <button
              onClick={skipToMain}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-none backdrop-blur font-mono text-sm uppercase tracking-widest transition-all"
            >
              <SkipForward size={16} /> Skip
            </button>
          )}
          <button
            onClick={toggleBgm}
            className="flex items-center justify-center w-10 h-10 bg-white/10 hover:bg-white/20 border border-white/20 rounded-none backdrop-blur transition-all"
            aria-label="Toggle BGM"
          >
            {bgmPlaying ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {phase === "ENTRY" && <EntryScreen key="entry" onEnter={startSequence} />}
        {phase === "HACKING" && <HackingScreen key="hacking" onComplete={() => setPhase("PROLOGUE")} />}
        {phase === "PROLOGUE" && <PrologueScreen key="prologue" onComplete={() => setPhase("MAIN")} />}
        {phase === "MAIN" && <MainScreen key="main" />}
      </AnimatePresence>
    </div>
  );
}

function EntryScreen({ onEnter }: { onEnter: () => void }) {
  return (
    <motion.div
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex flex-col items-center justify-center font-mono crt bg-[#050505] bg-grid-dark"
    >
      <div className="text-center w-full max-w-2xl p-12 border border-sky-500/30 bg-black/80 shadow-[0_0_80px_rgba(14,165,233,0.15)] clip-angled backdrop-blur-sm relative group hover:border-sky-500/60 transition-colors duration-500">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-sky-500 shadow-[0_0_20px_rgba(14,165,233,1)]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-sky-500 shadow-[0_0_20px_rgba(14,165,233,1)]" />
        
        <LockIcon size={48} className="mx-auto mb-6 text-sky-500 animate-pulse" />
        <h1 className="text-sky-500 text-3xl md:text-5xl font-display font-bold tracking-[0.3em] mb-4 text-glow">RESTRICTED AREA</h1>
        <p className="text-sky-400 mb-12 uppercase tracking-[0.2em] opacity-80 text-xs md:text-sm leading-relaxed max-w-md mx-auto">
          Warning: Top Secret Facility.<br/>Special Task Force Personnel Only.<br/>
          <span className="text-red-500 mt-4 block">Unauthorized access will result in immediate termination.</span>
        </p>
        <button
          onClick={onEnter}
          className="px-10 py-4 border border-sky-500 bg-sky-500/10 hover:bg-sky-500 text-sky-400 hover:text-black font-display text-xl md:text-2xl font-bold tracking-[0.2em] uppercase transition-all duration-300 relative overflow-hidden group clip-angled"
        >
          <span className="relative z-10 flex items-center gap-3"><ZapIcon size={20} className="group-hover:animate-bounce" /> Request Access</span>
          <div className="absolute inset-0 bg-sky-400 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
        </button>
      </div>
    </motion.div>
  );
}

function HackingScreen({ onComplete }: { onComplete: () => void }) {
  const [lines, setLines] = useState<string[]>([]);
  
  useEffect(() => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?";
    let interval = setInterval(() => {
      setLines(prev => {
        const newLine = Array.from({length: Math.floor(Math.random() * 50) + 20}).map(() => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
        const next = [...prev, newLine];
        if (next.length > 30) return next.slice(next.length - 30);
        return next;
      });
    }, 50);

    const timer = setTimeout(() => {
      clearInterval(interval);
      onComplete();
    }, 2500);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      className="absolute inset-0 bg-black font-mono text-green-500 text-xs sm:text-sm p-4 overflow-hidden crt"
    >
      <div className="whitespace-pre-wrap break-all flex flex-col justify-end h-full">
        {lines.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
    </motion.div>
  );
}

function PrologueScreen({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);

  const subtitles = [
    "2030년, 태평양 한가운데에 운석이 떨어졌다.",
    "운석 파편은 바닷물에 녹아들었고,",
    "미세한 가루가 되어 전 지구의 대기로 퍼졌다.",
    "인류는 이것을 '블루더스트'라고 불렀고,",
    "'블루더스트'가 퍼지며, 메타휴먼들이 발생하기 시작했다.",
  ];

  useEffect(() => {
    // Sequence: 0 = studio presentation, 1-5 = subtitles
    if (step === 0) {
      setTimeout(() => setStep(1), 3500);
    } else if (step > 0 && step <= subtitles.length) {
      setTimeout(() => setStep(step + 1), 3000); // 3 seconds per subtitle
    } else if (step > subtitles.length) {
      setTimeout(() => onComplete(), 1500); // Wait bit before moving to main
    }
  }, [step, onComplete]);

  const renderSubtitle = (text: string) => {
    const parts = text.split("'블루더스트'");
    if (parts.length === 1) return text;
    return (
      <>
        {parts[0]}
        <span className="text-blue-400 text-glow font-bold">'블루더스트'</span>
        {parts[1]}
      </>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-black flex flex-col items-center justify-center p-8"
    >
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="logo"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 1 }}
            className="flex flex-col items-center gap-6"
          >
            <p className="text-gray-400 uppercase tracking-[0.3em] text-sm">A Special Operation Project</p>
            <img src="https://d7a.uk/16/로고.png" alt="Studio Logo" className="max-w-xs md:max-w-md drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]" />
          </motion.div>
        )}

        {step > 0 && step <= subtitles.length && (
          <motion.div
            key={`sub-${step}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl text-center"
          >
            <p className="text-xl md:text-3xl font-serif leading-relaxed tracking-wide text-gray-200">
              {renderSubtitle(subtitles[step - 1])}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// MAIN COMIC UI
function MainScreen() {
  const [activeTab, setActiveTab] = useState<"WORLD"|"MAP"|"CHARACTERS">("WORLD");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute inset-0 bg-grid-dark text-gray-300 overflow-y-auto flex flex-col pt-20"
    >
      {/* Header Panel */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-black/90 backdrop-blur-md border-b-2 border-white/10 flex items-center justify-between px-6 md:px-10 py-4 shadow-[0_10px_40px_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-4">
          <img src="https://d7a.uk/41/lolo.png" alt="Divide City" className="h-24 md:h-32 lg:h-36 object-contain drop-shadow-[0_0_20px_rgba(14,165,233,0.7)] origin-left transition-transform hover:scale-105" />
        </div>
        <nav className="hidden md:flex gap-4 lg:gap-8">
          <NavBtn active={activeTab === "WORLD"} onClick={() => setActiveTab("WORLD")}>WORLDVIEW</NavBtn>
          <NavBtn active={activeTab === "MAP"} onClick={() => setActiveTab("MAP")}>MAP</NavBtn>
          <NavBtn active={activeTab === "CHARACTERS"} onClick={() => setActiveTab("CHARACTERS")}>CHARACTERS</NavBtn>
        </nav>
      </header>

      {/* Mobile Nav */}
      <nav className="md:hidden flex p-4 pb-6 gap-4 overflow-x-auto border-b-2 border-white/10 sticky top-0 z-30 bg-black/95 backdrop-blur-md">
        <NavBtn active={activeTab === "WORLD"} onClick={() => setActiveTab("WORLD")}>WORLDVIEW</NavBtn>
        <NavBtn active={activeTab === "MAP"} onClick={() => setActiveTab("MAP")}>MAP</NavBtn>
        <NavBtn active={activeTab === "CHARACTERS"} onClick={() => setActiveTab("CHARACTERS")}>CHARACTERS</NavBtn>
      </nav>

      <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full">
        {activeTab === "WORLD" && <WorldviewTab />}
        {activeTab === "MAP" && <MapTab />}
        {activeTab === "CHARACTERS" && <CharactersTab />}
      </main>
    </motion.div>
  );
}

function NavBtn({ children, active, onClick }: { children: React.ReactNode, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`relative px-6 py-2 md:px-8 md:py-3 font-display text-lg md:text-2xl uppercase tracking-[0.1em] font-extrabold transition-all duration-300 transform -skew-x-[12deg] border-2 group overflow-hidden ${
        active 
          ? "bg-gradient-to-br from-red-600 to-red-700 border-red-500 text-white shadow-[4px_4px_0_0_#fbbf24] -translate-y-1 -translate-x-1" 
          : "bg-[#0a0a0a] border-white/20 text-gray-400 hover:text-white hover:bg-black hover:border-sky-500 hover:shadow-[4px_4px_0_0_#38bdf8] hover:-translate-y-1 hover:-translate-x-1"
      }`}
    >
      {/* Comic Halftone Overlay for Extra Flair */}
      <div className={`absolute inset-0 transition-opacity bg-[radial-gradient(circle,#fff_1px,transparent_1px)] [background-size:6px_6px] ${active ? "opacity-30" : "opacity-0 group-hover:opacity-10"}`}></div>
      
      <span className="skew-x-[12deg] relative z-10 block drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
        {children}
      </span>
    </button>
  );
}

function WorldviewTab() {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Intro Section */}
      <div className="relative overflow-hidden bg-black border border-white/10 p-8 md:p-12 clip-angled-br group hover:border-sky-500/50 transition-colors shadow-[0_0_50px_rgba(0,0,0,0.8)]">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 blur-[100px] pointer-events-none rounded-full" />
        
        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-sky-400 font-mono text-sm uppercase tracking-[0.3em] font-bold">Worldview</span>
              <div className="h-px w-12 bg-sky-500/50" />
            </div>
            <h2 className="text-4xl md:text-6xl font-display uppercase tracking-widest text-white text-glow inline-block">
              세계관
            </h2>
            <p className="text-xl md:text-3xl font-display text-gray-300 tracking-wide mt-4 border-l-4 border-sky-500 pl-4 py-2 bg-white/5">
              {worldview.main}
            </p>
          </div>
        </div>
      </div>

      {/* Background & Genesis */}
      <div className="relative overflow-hidden bg-neutral-900 border border-white/10 p-8 md:p-12 clip-angled-br group hover:border-white/30 transition-colors">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-red-500 font-mono text-sm uppercase tracking-[0.3em] font-bold">Genesis</span>
          <div className="h-px w-full bg-gradient-to-r from-red-500/50 to-transparent flex-1" />
        </div>
        <h2 className="text-3xl md:text-5xl font-display uppercase tracking-widest text-white mb-6">배경 <span className="text-gray-600 text-2xl">/ Background</span></h2>
        <div className="text-gray-300 text-lg leading-relaxed font-sans whitespace-pre-wrap bg-black/50 p-6 border border-white/5 relative">
          <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-red-500 to-sky-500" />
          {worldview.background}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Superpower */}
        <div className="relative bg-[#050505] border border-white/10 p-8 clip-angled-br group hover:border-sky-400/50 transition-colors shadow-lg">
          <div className="absolute top-4 right-4 z-20 opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100 transition-all duration-[400ms] ease-[cubic-bezier(0.175,0.885,0.32,1.275)] origin-center rotate-[-15deg] group-hover:rotate-[5deg]">
            <ComicActionBubble text="POWER!" color="bg-yellow-400" />
          </div>
          <div className="absolute inset-0 bg-sky-900/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="text-sky-400 font-mono text-xs uppercase tracking-[0.2em] mb-2 flex items-center gap-2"><ZapIcon size={14}/> Mutation & Evolution</div>
          <h2 className="text-3xl font-display uppercase tracking-widest text-white mb-4 flex items-center gap-3">
             <span className="w-1.5 h-6 bg-sky-500 block shadow-[0_0_10px_rgba(14,165,233,0.8)]"></span>
             초능력 <span className="text-gray-600 text-xl font-normal">Superpower</span>
          </h2>
          <p className="text-gray-400 text-base leading-relaxed font-sans mt-4 relative z-10">{worldview.power}</p>
        </div>
        
        {/* Tartaros */}
        <div className="relative bg-[#050505] border border-red-900/30 p-8 clip-angled-br group hover:border-red-500/50 transition-colors shadow-lg md:row-span-2">
          <div className="absolute top-4 right-4 z-20 opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100 transition-all duration-[400ms] ease-[cubic-bezier(0.175,0.885,0.32,1.275)] origin-center rotate-[20deg] group-hover:rotate-[-5deg]">
            <ComicActionBubble text="PRISON!" color="bg-red-500" />
          </div>
          <div className="absolute top-0 left-0 bg-[url('https://d7a.uk/41/10.png')] w-full h-full bg-cover bg-center opacity-10 group-hover:opacity-20 transition-opacity mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent" />
          <div className="relative z-10 flex flex-col h-full">
            <div className="text-red-500 font-mono text-xs uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse blur-[1px]"></span>
              <LockIcon size={14}/> Prison Facility
            </div>
            <h2 className="text-4xl font-display uppercase tracking-widest text-white mb-6 text-glow-red">
               타르타로스 <span className="block text-red-500/50 text-2xl font-normal mt-1">Tartaros</span>
            </h2>
            <p className="text-gray-300 text-lg leading-relaxed font-sans whitespace-pre-wrap mt-auto bg-black/60 p-5 border-l-2 border-red-500 backdrop-blur-sm">
              {worldview.tartaros}
            </p>
          </div>
        </div>

        {/* Hero */}
        <div className="relative bg-[#050505] border border-white/10 p-8 clip-angled-br group hover:border-white/30 transition-colors shadow-lg">
          <div className="absolute top-4 right-4 z-20 opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100 transition-all duration-[400ms] ease-[cubic-bezier(0.175,0.885,0.32,1.275)] origin-center rotate-[-10deg] group-hover:rotate-[10deg]">
            <ComicActionBubble text="HERO!" color="bg-sky-400" />
          </div>
          <div className="text-gray-500 font-mono text-xs uppercase tracking-[0.2em] mb-2 flex items-center gap-2"><ShieldIcon size={14}/> Association Affiliated</div>
          <h2 className="text-3xl font-display uppercase tracking-widest text-white mb-4 flex items-center gap-3">
             <span className="w-1.5 h-6 bg-white block"></span>
             히어로 <span className="text-gray-600 text-xl font-normal">Hero</span>
          </h2>
          <p className="text-gray-400 text-base leading-relaxed font-sans mt-4 relative z-10">{worldview.hero}</p>
        </div>
        
        {/* Villain */}
        <div className="relative bg-[#050505] border border-white/10 p-8 clip-angled-br group hover:border-purple-500/50 transition-colors shadow-lg">
          <div className="absolute top-4 right-4 z-20 opacity-0 scale-50 group-hover:opacity-100 group-hover:scale-100 transition-all duration-[400ms] ease-[cubic-bezier(0.175,0.885,0.32,1.275)] origin-center rotate-[10deg] group-hover:rotate-[-5deg]">
            <ComicActionBubble text="VILLAIN!" color="bg-purple-500" />
          </div>
          <div className="text-purple-500 font-mono text-xs uppercase tracking-[0.2em] mb-2 flex items-center gap-2"><ShieldAlertIcon size={14}/> Unregistered & Hostile</div>
          <h2 className="text-3xl font-display uppercase tracking-widest text-white mb-4 flex items-center gap-3">
             <span className="w-1.5 h-6 bg-purple-600 block"></span>
             빌런 <span className="text-gray-600 text-xl font-normal">Villain</span>
          </h2>
          <p className="text-gray-400 text-base leading-relaxed font-sans mt-4 relative z-10">{worldview.villain}</p>
        </div>

      </div>
    </div>
  );
}

function MapTab() {
  const [selectedLocId, setSelectedLocId] = useState<string | null>("01");
  const selectedLoc = locations.find(l => l.id === selectedLocId);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid lg:grid-cols-12 gap-6 h-[calc(100vh-12rem)] min-h-[600px]">
        {/* Map Viewer */}
        <div className="lg:col-span-8 bg-neutral-900 border border-white/10 relative overflow-hidden group flex flex-col clip-angled-br">
          <div className="absolute inset-0 bg-[url('https://d7a.uk/41/map.png')] bg-cover bg-center opacity-50 group-hover:opacity-70 transition-opacity blur-[2px] group-hover:blur-none" />
          <div className="relative z-10 p-6 flex flex-col h-full justify-between pointer-events-none">
            <div className="text-4xl font-display text-white/50 tracking-widest uppercase mb-4">
              Tactical Map
            </div>
            
            {selectedLoc && (
              <div className="self-end mt-auto bg-black/80 backdrop-blur-md p-6 border-l-4 border-sky-500 max-w-md pointer-events-auto">
                <h3 className="font-display text-3xl text-white mb-2">{selectedLoc.name}</h3>
                <img src={selectedLoc.img} alt={selectedLoc.name} className="w-full h-40 object-cover mb-4 border border-white/20" />
                <p className="text-gray-400 text-sm whitespace-pre-wrap leading-relaxed">
                  {selectedLoc.desc}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Location Log */}
        <div className="lg:col-span-4 bg-[#0a0a0a] border border-white/10 flex flex-col h-full">
          <div className="p-4 border-b border-white/10 bg-neutral-900/50">
            <h2 className="font-display text-xl text-white uppercase tracking-widest flex items-center gap-2">
              <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
              Database Logs
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2 relative">
            {locations.map(loc => (
              <button
                key={loc.id}
                onClick={() => setSelectedLocId(loc.id)}
                className={`text-left p-4 border-l-2 transition-all group hover:bg-white/5 ${
                  selectedLocId === loc.id 
                    ? "border-sky-500 bg-white/5" 
                    : "border-white/10 hover:border-white/30"
                }`}
              >
                <div className={`font-display text-xl transition-colors ${selectedLocId === loc.id ? 'text-sky-400' : 'text-gray-300 group-hover:text-white'}`}>
                  {loc.name}
                </div>
                <div className="text-xs text-gray-500 font-mono mt-1 opacity-60">ID: LOC-{loc.id}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CharactersTab() {
  const [selectedChar, setSelectedChar] = useState<typeof characters[0] | null>(null);
  const factions = ["교도관", "수감자", "중립"];

  return (
    <div className="space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-500 mb-20">
      {factions.map(faction => {
        const factionChars = characters.filter(c => c.faction === faction);
        if(factionChars.length === 0) return null;
        
        let highlight = "bg-sky-500";
        if(faction === "수감자") highlight = "bg-red-600";
        if(faction === "중립") highlight = "bg-gray-500";

        return (
          <div key={faction} className="space-y-6">
            <div className="flex items-center gap-4">
              <div className={`w-3 h-8 ${highlight}`}></div>
              <h2 className="font-display text-4xl text-white uppercase tracking-widest">
                {faction}
              </h2>
              <div className="h-px bg-white/10 flex-1 ml-4 block" />
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
              {factionChars.map((char, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedChar(char)}
                  className="group relative bg-[#0a0a0a] border border-white/10 hover:border-white/50 transition-all text-left flex flex-col clip-angled-br"
                >
                  <div className="aspect-[2/3] relative overflow-hidden bg-neutral-900">
                    <img 
                      src={`https://d7a.uk/40/${char.name}/01.webp`} 
                      alt={char.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 grayscale group-hover:grayscale-0 opacity-80 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-black/20 to-transparent" />
                    
                    <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 transition-transform">
                      <div className="text-[10px] sm:text-xs font-mono text-sky-400 mb-1">{char.alias}</div>
                      <div className="font-display text-2xl sm:text-3xl text-white leading-none uppercase">{char.name}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )
      })}

      <AnimatePresence>
        {selectedChar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedChar(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-8 cursor-pointer overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#050505] border border-white/10 flex flex-col lg:flex-row w-full max-w-6xl max-h-[90vh] relative cursor-default clip-angled-br shadow-[0_0_50px_rgba(0,0,0,0.8)]"
            >
              <button 
                onClick={() => setSelectedChar(null)}
                className="absolute top-4 right-4 z-20 text-white/50 hover:text-white transition-colors"
              >
                <X size={32} strokeWidth={1.5} />
              </button>

              <div className="lg:w-2/5 relative min-h-[40vh] lg:min-h-[70vh]">
                <img 
                  src={`https://d7a.uk/40/${selectedChar.name}/01.webp`} 
                  alt={selectedChar.name}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#050505]" />
              </div>

              <div className="lg:w-3/5 p-6 md:p-12 overflow-y-auto relative z-10 flex flex-col justify-center">
                <div className="mb-8">
                  <div className="text-sky-400 font-mono tracking-widest text-sm mb-2">{selectedChar.alias}</div>
                  <h2 className="font-display text-5xl md:text-7xl text-white uppercase italic tracking-wider mb-6">
                    {selectedChar.name}
                  </h2>
                  <div className="flex flex-wrap gap-3 font-mono text-sm">
                    <span className="px-3 py-1 bg-white/10 text-white border border-white/20">{selectedChar.faction}</span>
                    <span className="px-3 py-1 bg-white/5 text-gray-400">{selectedChar.gender}</span>
                  </div>
                </div>

                <div className="space-y-8">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-1.5 h-1.5 bg-red-600 rounded-full" />
                      <h3 className="font-display text-2xl text-gray-400 uppercase tracking-wide">Personality Profile</h3>
                    </div>
                    <p className="text-lg text-white font-sans leading-relaxed border-l-2 border-white/20 pl-4 py-1 bg-white/5">
                      {selectedChar.personality}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-1.5 h-1.5 bg-sky-500 rounded-full" />
                      <h3 className="font-display text-2xl text-gray-400 uppercase tracking-wide">Metahuman Ability</h3>
                    </div>
                    <p className="text-lg text-gray-300 font-sans leading-relaxed">
                      {selectedChar.power}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ComicPanel({ title, children, glow = false }: { title: string, children: React.ReactNode, glow?: boolean }) {
  return (
    <div className={`relative bg-neutral-900 border ${glow ? 'border-sky-500/30' : 'border-white/10'} p-6 md:p-10 flex flex-col clip-angled-br group hover:border-white/30 transition-colors`}>
      <h2 className={`font-display text-3xl uppercase tracking-widest mb-6 flex items-center gap-3 ${glow ? 'text-white' : 'text-gray-300'}`}>
         <span className={`w-1 h-8 ${glow ? 'bg-sky-500' : 'bg-red-600'} block`}></span>
         {title}
      </h2>
      <div className="text-gray-400 text-lg leading-relaxed font-sans whitespace-pre-wrap">{children}</div>
    </div>
  );
}

function ComicActionBubble({ text, color = "bg-yellow-400" }: { text: string, color?: string }) {
  return (
    <div className="relative flex items-center justify-center w-24 h-24 md:w-32 md:h-32 drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]">
      <div className="absolute inset-0 bg-black clip-bang scale-[1.15]"></div>
      <div className={`absolute inset-0 ${color} clip-bang scale-100`}></div>
      <span className="relative z-10 font-display text-sm md:text-xl font-black text-black italic pb-1 drop-shadow-sm tracking-wider">
        {text}
      </span>
    </div>
  );
}

