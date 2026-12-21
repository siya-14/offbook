import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  ShieldCheck,
  BookOpen,
  Plus,
  Upload,
  Download,
  Trash2,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Eye,
  EyeOff,
  Flag,
  Volume2,
  X,
  Mic,
  Cpu,
  Users,
  CheckCircle2,
  ChevronRight,
  FileText,
  Sparkles,
  AlertTriangle,
  Info,
  Clock,
  SlidersHorizontal,
  FolderOpen,
  Save,
  HardDrive,
  Loader2,
  Zap,
} from 'lucide-react';

// ============================================================================
// INLINED LOCAL KOKORO-82M ENGINE (NO EXTERNAL FILE IMPORT NEEDED)
// ============================================================================

let ttsInstance = null;
let isKokoroLoading = false;

const KOKORO_ENGLISH_VOICES = [
  { id: 'af_heart', label: 'Heart (US Female · Warm)', accent: 'US', gender: 'F' },
  { id: 'af_bella', label: 'Bella (US Female · Bright)', accent: 'US', gender: 'F' },
  { id: 'af_nicole', label: 'Nicole (US Female · Soft)', accent: 'US', gender: 'F' },
  { id: 'af_sarah', label: 'Sarah (US Female · Clear)', accent: 'US', gender: 'F' },
  { id: 'af_sky', label: 'Sky (US Female · Youthful)', accent: 'US', gender: 'F' },
  { id: 'am_adam', label: 'Adam (US Male · Natural)', accent: 'US', gender: 'M' },
  { id: 'am_michael', label: 'Michael (US Male · Deep)', accent: 'US', gender: 'M' },
  { id: 'am_echo', label: 'Echo (US Male · Smooth)', accent: 'US', gender: 'M' },
  { id: 'bf_emma', label: 'Emma (UK Female · Classic)', accent: 'UK', gender: 'F' },
  { id: 'bf_isabella', label: 'Isabella (UK Female · Crisp)', accent: 'UK', gender: 'F' },
  { id: 'bm_george', label: 'George (UK Male · Warm)', accent: 'UK', gender: 'M' },
  { id: 'bm_lewis', label: 'Lewis (UK Male · Crisp)', accent: 'UK', gender: 'M' },
];

function isKokoroReady() {
  return ttsInstance !== null;
}

function isWebGPUAvailable() {
  return typeof navigator !== 'undefined' && 'gpu' in navigator;
}

async function loadKokoroModel(onProgress) {
  if (ttsInstance) return ttsInstance;
  if (isKokoroLoading) throw new Error('Model is already loading.');

  isKokoroLoading = true;
  try {
    const { KokoroTTS } = await import('kokoro-js');
    const device = isWebGPUAvailable() ? 'webgpu' : 'wasm';

    ttsInstance = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
      dtype: device === 'webgpu' ? 'fp32' : 'q8',
      device,
      progress_callback: (progress) => {
        if (onProgress && typeof progress.progress === 'number') {
          onProgress({
            percent: Math.round(progress.progress),
            status: progress.status || 'Downloading voice pack...',
            file: progress.file || '',
          });
        }
      },
    });

    return ttsInstance;
  } finally {
    isKokoroLoading = false;
  }
}

async function speakWithKokoro(text, voiceId = 'af_heart', speed = 1.0) {
  if (!ttsInstance) throw new Error('Kokoro model not loaded yet.');

  const audio = await ttsInstance.generate(text, {
    voice: voiceId,
    speed,
  });

  const blob = audio.toBlob();
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const player = new Audio(url);
    player.onended = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    player.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    player.play().catch((err) => {
      URL.revokeObjectURL(url);
      reject(err);
    });
  });
}

async function clearKokoroCache() {
  ttsInstance = null;
  if (typeof window !== 'undefined' && 'caches' in window) {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((k) => k.toLowerCase().includes('transformers') || k.toLowerCase().includes('kokoro'))
        .map((k) => caches.delete(k))
    );
  }
}

// ============================================================================
// CONSTANTS & SAMPLE DATA
// ============================================================================

const STORAGE_KEY = 'offbook_pwa_library_v1';
const CONSENT_KEY = 'offbook_pwa_consent_v1';

// Kawaii Retro OS palette for distinct character pills (thick dark plum borders)
const CHARACTER_COLORS = [
  { name: 'Blush', bg: 'bg-[#FFC2D4]', text: 'text-[#4A3842]', border: 'border-[#5B4250]', hex: '#FFC2D4' },
  { name: 'Mint', bg: 'bg-[#B8F2E6]', text: 'text-[#4A3842]', border: 'border-[#5B4250]', hex: '#B8F2E6' },
  { name: 'Butter', bg: 'bg-[#FFE08A]', text: 'text-[#4A3842]', border: 'border-[#5B4250]', hex: '#FFE08A' },
  { name: 'Periwinkle', bg: 'bg-[#C8C6FF]', text: 'text-[#4A3842]', border: 'border-[#5B4250]', hex: '#C8C6FF' },
  { name: 'Sky', bg: 'bg-[#B5E2FA]', text: 'text-[#4A3842]', border: 'border-[#5B4250]', hex: '#B5E2FA' },
  { name: 'Peach', bg: 'bg-[#FFD6BA]', text: 'text-[#4A3842]', border: 'border-[#5B4250]', hex: '#FFD6BA' },
];

// Pre-loaded original English sample script
const SAMPLE_SCRIPT = {
  id: 'sample-brighton-001',
  title: 'The Last Train to Brighton',
  author: 'OffBook Sample Play',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  myCharacter: 'MAYA',
  characters: [
    { name: 'MAYA', colorIndex: 0, voiceURI: '', kokoroVoice: 'af_heart', useKokoro: false, pitch: 1.08, rate: 1.0 },
    { name: 'ARTHUR', colorIndex: 1, voiceURI: '', kokoroVoice: 'am_adam', useKokoro: false, pitch: 0.9, rate: 0.95 },
    { name: 'CONDUCTOR', colorIndex: 2, voiceURI: '', kokoroVoice: 'bm_george', useKokoro: false, pitch: 0.82, rate: 1.05 },
  ],
  scenes: [
    {
      id: 'scene-1',
      title: 'SCENE 1 - Platform Four, Midnight',
      lines: [
        { id: 'l-1', type: 'direction', character: null, text: '[Rain hammers against the glass roof. A distant whistle echoes.]', flagged: false, practiced: false },
        { id: 'l-2', type: 'dialogue', character: 'ARTHUR', text: 'You always leave your umbrella on the train, Maya. Every single winter.', flagged: false, practiced: false },
        { id: 'l-3', type: 'dialogue', character: 'MAYA', text: 'I like to think I am giving the universe a small gift in exchange for arriving on time.', flagged: false, practiced: false },
        { id: 'l-4', type: 'dialogue', character: 'ARTHUR', text: 'The 11:55 is twelve minutes late. Your system is broken.', flagged: false, practiced: false },
        { id: 'l-5', type: 'dialogue', character: 'CONDUCTOR', text: 'Last call for Brighton! Keep clear of the yellow line, folks!', flagged: false, practiced: false },
        { id: 'l-6', type: 'dialogue', character: 'MAYA', text: 'Did you bring the envelope from your father’s study, or did you lose your nerve?', flagged: false, practiced: false },
        { id: 'l-7', type: 'dialogue', character: 'ARTHUR', text: 'It is right here in my coat. I just do not know if we are supposed to open it yet.', flagged: false, practiced: false },
      ],
    },
    {
      id: 'scene-2',
      title: 'SCENE 2 - Carriage B, Moving South',
      lines: [
        { id: 'l-8', type: 'direction', character: null, text: '(The train jolts forward. Flickering fluorescent lights hum overhead.)', flagged: false, practiced: false },
        { id: 'l-9', type: 'dialogue', character: 'CONDUCTOR', text: 'Tickets, please. Any tickets purchased after London Victoria?', flagged: false, practiced: false },
        { id: 'l-10', type: 'dialogue', character: 'MAYA', text: 'Two returns to Brighton. And thank you for holding the door for us.', flagged: false, practiced: false },
        { id: 'l-11', type: 'dialogue', character: 'CONDUCTOR', text: 'Lucky I saw you running. Try not to forget your umbrella this time.', flagged: false, practiced: false },
        { id: 'l-12', type: 'dialogue', character: 'ARTHUR', text: 'Even the conductor knows you, Maya. All right. Hand me the scissors.', flagged: false, practiced: false },
        { id: 'l-13', type: 'dialogue', character: 'MAYA', text: 'Wait. Once we open that letter, we cannot pretend we never saw the coast.', flagged: false, practiced: false },
      ],
    },
  ],
};

// ============================================================================
// RETRO OS UI PRIMITIVES
// ============================================================================

/**
 * Reusable Retro OS Window Container with thick plum border, hard offset shadow,
 * pastel title bar, monospace uppercase title, and cute control buttons.
 */
function RetroWindow({
  title,
  barColor = 'bg-[#FFE08A]',
  icon: Icon,
  onClose,
  rightControls,
  children,
  className = '',
  bodyClassName = 'p-4 sm:p-5',
}) {
  return (
    <div
      className={`rounded-2xl bg-[#FFFDF9] border-[3px] border-[#5B4250] shadow-[4px_4px_0px_#5B4250] overflow-hidden ${className}`}
    >
      {/* Title Bar */}
      <div
        className={`flex items-center justify-between gap-2 px-3.5 py-2 border-b-[3px] border-[#5B4250] ${barColor}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {Icon && <Icon className="w-4 h-4 text-[#4A3842] shrink-0 stroke-[2.5]" />}
          <span className="font-mono font-bold text-xs sm:text-sm tracking-wider uppercase text-[#4A3842] truncate">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {rightControls}
          <span className="w-3.5 h-3.5 rounded-full bg-[#FFE08A] border-[2px] border-[#5B4250] inline-block" title="Minimize" />
          <span className="w-3.5 h-3.5 rounded-full bg-[#B8F2E6] border-[2px] border-[#5B4250] inline-block" title="Maximize" />
          {onClose ? (
            <button
              onClick={onClose}
              className="w-5 h-5 rounded-md bg-[#FFC2D4] hover:bg-[#ffadc5] border-[2px] border-[#5B4250] flex items-center justify-center text-[#4A3842] font-mono font-bold text-xs leading-none active:translate-x-[1px] active:translate-y-[1px]"
              title="Close"
            >
              ×
            </button>
          ) : (
            <span className="w-3.5 h-3.5 rounded-full bg-[#FFC2D4] border-[2px] border-[#5B4250] inline-block" title="Close" />
          )}
        </div>
      </div>

      {/* Cream Window Body */}
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}

/**
 * Tactile sticker-style retro button with thick dark border, hard offset shadow,
 * and physical press-down active state.
 */
function RetroButton({
  children,
  onClick,
  disabled = false,
  color = 'bg-[#FFFDF9]',
  hoverColor = 'hover:bg-[#FFF3CC]',
  className = '',
  title,
  type = 'button',
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border-[2.5px] border-[#5B4250] font-mono font-bold uppercase tracking-wide text-xs sm:text-sm text-[#4A3842] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:shadow-none ${
        disabled ? 'bg-[#EAE4E8]' : `${color} ${hoverColor} shadow-[3px_3px_0px_#5B4250] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none`
      } ${className}`}
    >
      {children}
    </button>
  );
}

/**
 * Chunky Windows 95 / Y2K segmented block progress bar.
 */
function RetroProgressBar({ percent }) {
  const totalBlocks = 12;
  const filledBlocks = Math.round((Math.max(0, Math.min(100, percent)) / 100) * totalBlocks);
  const blockColors = ['bg-[#B8F2E6]', 'bg-[#B5E2FA]', 'bg-[#C8C6FF]', 'bg-[#FFC2D4]', 'bg-[#FFE08A]'];

  return (
    <div className="w-full p-1 rounded-lg bg-[#FFFDF9] border-[2.5px] border-[#5B4250] flex items-center gap-1">
      {Array.from({ length: totalBlocks }).map((_, idx) => {
        const isFilled = idx < filledBlocks;
        const fill = blockColors[idx % blockColors.length];
        return (
          <div
            key={idx}
            className={`h-3.5 flex-1 rounded-[3px] border border-[#5B4250]/40 transition-colors ${
              isFilled ? `${fill} border-[#5B4250]` : 'bg-[#F0EBF0]'
            }`}
          />
        );
      })}
    </div>
  );
}

// ============================================================================
// LOCAL SCRIPT PARSER (REGEX + HEURISTICS)
// ============================================================================

function parseRawScript(rawText) {
  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  const scenes = [];
  const characterSet = new Set();

  let currentScene = {
    id: `scene-${Date.now()}-0`,
    title: 'SCENE 1',
    lines: [],
  };

  let pendingScreenplayChar = null;
  let lineCounter = 0;

  const isSceneHeading = (line) => {
    const trimmed = line.trim();
    return (
      /^(ACT\s+[IVX0-9]+|SCENE\s+[0-9IVX]+|INT\.|EXT\.|INT\/EXT\.|FADE\s+IN|CUT\s+TO)/i.test(trimmed) &&
      trimmed.length < 100
    );
  };

  const isDirectionOnly = (line) => {
    const trimmed = line.trim();
    return (
      (trimmed.startsWith('(') && trimmed.endsWith(')')) ||
      (trimmed.startsWith('[') && trimmed.endsWith(']'))
    );
  };

  const isAllCapsCharacter = (line) => {
    const trimmed = line.trim();
    if (trimmed.length < 2 || trimmed.length > 28) return false;
    if (/[.!?;,]$/.test(trimmed)) return false;
    if (/^(THE END|END|CONTINUED|MORE|FADE OUT|BLACKOUT)$/.test(trimmed)) return false;
    return /^[A-Z][A-Z0-9\s.'\-()]+$/.test(trimmed) && !isSceneHeading(trimmed);
  };

  const flushSceneIfNeeded = (newTitle) => {
    if (currentScene.lines.length > 0) {
      scenes.push(currentScene);
    }
    currentScene = {
      id: `scene-${Date.now()}-${scenes.length}`,
      title: newTitle,
      lines: [],
    };
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      pendingScreenplayChar = null;
      continue;
    }

    if (isSceneHeading(trimmed)) {
      pendingScreenplayChar = null;
      flushSceneIfNeeded(trimmed.toUpperCase());
      continue;
    }

    if (isDirectionOnly(trimmed)) {
      currentScene.lines.push({
        id: `line-${Date.now()}-${lineCounter++}`,
        type: 'direction',
        character: null,
        text: trimmed,
        flagged: false,
        practiced: false,
      });
      continue;
    }

    const colonMatch = trimmed.match(/^([A-Za-z][A-Za-z0-9\s.'\-]{0,24}):\s+(.+)$/);
    if (colonMatch) {
      pendingScreenplayChar = null;
      const charName = colonMatch[1].trim().toUpperCase().replace(/\s*\(.*?\)\s*/g, '');
      const dialogue = colonMatch[2].trim();
      characterSet.add(charName);
      currentScene.lines.push({
        id: `line-${Date.now()}-${lineCounter++}`,
        type: 'dialogue',
        character: charName,
        text: dialogue,
        flagged: false,
        practiced: false,
      });
      continue;
    }

    if (isAllCapsCharacter(trimmed)) {
      pendingScreenplayChar = trimmed.replace(/\s*\(.*?\)\s*/g, '').trim();
      characterSet.add(pendingScreenplayChar);
      continue;
    }

    if (pendingScreenplayChar) {
      currentScene.lines.push({
        id: `line-${Date.now()}-${lineCounter++}`,
        type: 'dialogue',
        character: pendingScreenplayChar,
        text: trimmed,
        flagged: false,
        practiced: false,
      });
      continue;
    }

    currentScene.lines.push({
      id: `line-${Date.now()}-${lineCounter++}`,
      type: 'direction',
      character: null,
      text: trimmed,
      flagged: false,
      practiced: false,
    });
  }

  if (currentScene.lines.length > 0) {
    scenes.push(currentScene);
  }

  const characters = Array.from(characterSet).map((name, idx) => ({
    name,
    colorIndex: idx % CHARACTER_COLORS.length,
    voiceURI: '',
    kokoroVoice: KOKORO_ENGLISH_VOICES[idx % KOKORO_ENGLISH_VOICES.length]?.id || 'af_heart',
    useKokoro: false,
    pitch: 1.0,
    rate: 1.0,
  }));

  return { scenes, characters };
}

function makePromptHint(text) {
  const words = text.split(/\s+/).filter(Boolean);
  const revealCount = words.length <= 4 ? 1 : words.length <= 10 ? 2 : 3;
  return words
    .map((w, idx) => (idx < revealCount ? w : '_'.repeat(Math.max(3, Math.min(8, w.length)))))
    .join(' ');
}

function getLastWords(text, count = 5) {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= count) return text;
  return words.slice(-count).join(' ');
}

function calculateProgress(script) {
  let total = 0;
  let practiced = 0;
  script.scenes.forEach((sc) => {
    sc.lines.forEach((ln) => {
      if (ln.type === 'dialogue' && (!script.myCharacter || ln.character === script.myCharacter)) {
        total++;
        if (ln.practiced) practiced++;
      }
    });
  });
  if (total === 0) return 0;
  return Math.round((practiced / total) * 100);
}

const FUNKY_VOICE_PATTERN =
  /\b(bells|boing|bubbles|cellos|bahh|bad news|good news|deranged|hysterical|jester|organ|pipe organ|trinoids|whisper|wobble|zarvox|supernova|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
const ENHANCED_VOICE_PATTERN = /\b(enhanced|premium)\b/i;
const PREFERRED_STANDARD_VOICE_PATTERN =
  /\b(daniel|albert|samantha|karen|moira|tessa|alex|rishi|oliver|serena|kate|arthur|aaron|nicky|martha|gordon|david|zira|mark|george|hazel|susan|tom|lee|fiona)\b/i;

function getStandardEnglishVoicePool(voices) {
  if (!Array.isArray(voices) || voices.length === 0) return [];
  const englishOnly = voices.filter((v) => v.lang && v.lang.startsWith('en'));
  const base = englishOnly.length > 0 ? englishOnly : voices;
  const noFunky = base.filter((v) => !FUNKY_VOICE_PATTERN.test(v.name));
  const standardOnly = noFunky.filter((v) => !ENHANCED_VOICE_PATTERN.test(v.name));
  const pool = standardOnly.length > 0 ? standardOnly : noFunky.length > 0 ? noFunky : base;

  return [...pool].sort((a, b) => {
    const aPref = PREFERRED_STANDARD_VOICE_PATTERN.test(a.name) ? 0 : 1;
    const bPref = PREFERRED_STANDARD_VOICE_PATTERN.test(b.name) ? 0 : 1;
    return aPref - bPref || a.name.localeCompare(b.name);
  });
}


// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

export default function App() {
  const [view, setView] = useState('library'); // 'library' | 'importer' | 'cast' | 'studio' | 'guide' 

  const [scripts, setScripts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to read local storage:', e);
    }
    return [SAMPLE_SCRIPT];
  });

  const [consent, setConsent] = useState(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to read consent preferences:', e);
    }
    return {
      kokoroDownloadApproved: false,
      whisperMicApproved: false,
    };
  });

  const [activeScriptId, setActiveScriptId] = useState(scripts[0]?.id || null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [toast, setToast] = useState(null);
  const [voices, setVoices] = useState([]);

  // Phase 2: Kokoro-82M local AI voice pack state
  const [kokoroStatus, setKokoroStatus] = useState(() =>
    typeof isKokoroReady === 'function' && isKokoroReady() ? 'ready' : 'idle'
  ); // 'idle' | 'downloading' | 'ready' | 'error'
  const [kokoroProgress, setKokoroProgress] = useState({ percent: 0, status: '', file: '' });
  const [kokoroConsentModalOpen, setKokoroConsentModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    } catch (e) {
      console.error('Failed to save consent:', e);
    }
  }, [consent]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scripts));
    } catch (e) {
      console.error('Failed to save scripts:', e);
    }
  }, [scripts]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      const englishFirst = [...list].sort((a, b) => {
        const aEn = a.lang.startsWith('en') ? 0 : 1;
        const bEn = b.lang.startsWith('en') ? 0 : 1;
        return aEn - bEn || a.name.localeCompare(b.name);
      });
      setVoices(englishFirst);

      // Automatically assign distinct default English system voices & Kokoro voices
      if (englishFirst.length > 0) {
        const pool = getStandardEnglishVoicePool(englishFirst);
        setScripts((prev) =>
          prev.map((sc) => {
            const needsVoices = sc.characters.some((c) => !c.voiceURI);
            if (!needsVoices) return sc;
            return {
              ...sc,
              characters: sc.characters.map((c, idx) =>
                c.voiceURI
                  ? c
                  : {
                      ...c,
                      voiceURI: pool[idx % pool.length]?.voiceURI || '',
                      kokoroVoice:
                        c.kokoroVoice ||
                        KOKORO_ENGLISH_VOICES[idx % KOKORO_ENGLISH_VOICES.length]?.id ||
                        'af_heart',
                      pitch:
                        c.pitch === 1.0
                          ? Number((0.92 + (idx % 4) * 0.08).toFixed(2))
                          : c.pitch,
                    }
              ),
            };
          })
        );
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    };
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const activeScript = useMemo(
    () => scripts.find((s) => s.id === activeScriptId) || scripts[0] || null,
    [scripts, activeScriptId]
  );

  useEffect(() => {
    if (view !== 'studio' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [view]);

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify({ app: 'OffBook', version: 1, scripts }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `offbook-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exported to your device!', 'success');
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        const imported = Array.isArray(parsed) ? parsed : parsed.scripts;
        if (!Array.isArray(imported)) throw new Error('Invalid format');
        setScripts((prev) => {
          const existingIds = new Set(prev.map((s) => s.id));
          const merged = [...prev];
          imported.forEach((sc) => {
            if (sc.id && sc.title && Array.isArray(sc.scenes)) {
              if (existingIds.has(sc.id)) {
                const idx = merged.findIndex((x) => x.id === sc.id);
                merged[idx] = sc;
              } else {
                merged.push(sc);
              }
            }
          });
          return merged;
        });
        showToast(`Imported ${imported.length} script(s) locally!`, 'success');
      } catch {
        showToast('Could not read JSON backup file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleWipeAllData = () => {
    setConfirmDialog({
      title: 'CONFIRM_WIPE.EXE',
      headline: 'Erase All Local Data?',
      message:
        'This will permanently delete all saved scripts, voice assignments, trouble-line flags, and progress from this browser. This cannot be undone!',
      confirmLabel: 'OK, Wipe All',
      onConfirm: async () => {
        try {
          if (typeof clearKokoroCache === 'function') {
            await clearKokoroCache();
          }
        } catch (err) {
          console.warn('Cache cleanup warning:', err);
        }
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(CONSENT_KEY);
        setScripts([]);
        setActiveScriptId(null);
        setKokoroStatus('idle');
        setKokoroProgress({ percent: 0, status: '', file: '' });
        setConsent({ kokoroDownloadApproved: false, whisperMicApproved: false });
        setView('library');
        setPrivacyOpen(false);
        setConfirmDialog(null);
        showToast('All local data erased!', 'success');
      },
    });
  };

  // Phase 2: Download Kokoro-82M ONLY after explicit consent modal approval
  const handleApproveKokoroDownload = async () => {
    setKokoroConsentModalOpen(false);
    setConsent((prev) => ({ ...prev, kokoroDownloadApproved: true }));
    setKokoroStatus('downloading');
    setKokoroProgress({ percent: 5, status: 'Initializing local WebGPU/WASM engine...', file: '' });

    try {
      await loadKokoroModel((progress) => {
        setKokoroProgress({
          percent: progress.percent ?? 0,
          status: progress.status || 'Caching voice pack locally...',
          file: progress.file || '',
        });
      });
      setKokoroProgress({ percent: 100, status: 'Ready offline!', file: '' });
      setKokoroStatus('ready');
      showToast('Kokoro-82M voice pack ready offline!', 'success');
    } catch (err) {
      console.error('Kokoro load failed:', err);
      setKokoroStatus('error');
      showToast('Could not load Kokoro-82M. Using Browser TTS fallback.', 'error');
    }
  };

  const handleDeleteKokoroCache = () => {
    setConfirmDialog({
      title: 'DELETE_AI_PACK.EXE',
      headline: 'Delete Local AI Voice Pack?',
      message:
        'This frees ~92–326 MB of browser cache and unloads Kokoro-82M from memory. Your scripts and browser voices remain intact.',
      confirmLabel: 'Delete Pack',
      onConfirm: async () => {
        try {
          await clearKokoroCache();
          setKokoroStatus('idle');
          setKokoroProgress({ percent: 0, status: '', file: '' });
          setConsent((prev) => ({ ...prev, kokoroDownloadApproved: false }));
          showToast('Local AI voice pack deleted.', 'success');
        } catch (err) {
          console.error('Failed to clear Kokoro cache:', err);
          showToast('Could not clear voice pack cache.', 'error');
        } finally {
          setConfirmDialog(null);
        }
      },
    });
  };

  const updateScript = (updated) => {
    setScripts((prev) =>
      prev.map((s) => (s.id === updated.id ? { ...updated, updatedAt: new Date().toISOString() } : s))
    );
  };

  const deleteScript = (script) => {
    setConfirmDialog({
      title: 'DELETE_FILE.EXE',
      headline: `Delete "${script.title}"?`,
      message: 'This script and its rehearsal progress will be removed from your local library.',
      confirmLabel: 'Delete',
      onConfirm: () => {
        setScripts((prev) => prev.filter((s) => s.id !== script.id));
        if (activeScriptId === script.id) setActiveScriptId(null);
        setConfirmDialog(null);
        showToast(`Deleted "${script.title}".`, 'info');
      },
    });
  };

  // Inline pastel grid wallpaper style (pale mint/sky -> blush pink + crisp white grid)
  const wallpaperStyle = {
    backgroundColor: '#DFF7F2',
    backgroundImage: `
      linear-gradient(to right, rgba(255, 255, 255, 0.78) 1.5px, transparent 1.5px),
      linear-gradient(to bottom, rgba(255, 255, 255, 0.78) 1.5px, transparent 1.5px),
      linear-gradient(135deg, #D8F5EE 0%, #E7E8FF 48%, #FFE2EC 100%)
    `,
    backgroundSize: '28px 28px, 28px 28px, 100% 100%',
  };

  return (
    <div style={wallpaperStyle} className="min-h-screen text-[#4A3842] flex flex-col selection:bg-[#FFC2D4]">
      {/* Cute Retro OS Top Taskbar */}
      <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3">
        <div className="max-w-6xl mx-auto rounded-2xl bg-[#FFFDF9] border-[3px] border-[#5B4250] shadow-[4px_4px_0px_#5B4250] px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
          {/* App Brand / Start Button */}
          <button
            onClick={() => setView('library')}
            className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[#FFE08A] hover:bg-[#ffd564] border-[2px] border-[#5B4250] shadow-[2px_2px_0px_#5B4250] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#4A3842] stroke-[2.5]" />
            <span className="font-mono font-bold text-xs sm:text-sm tracking-wider uppercase text-[#4A3842]">
              OFFBOOK.EXE
            </span>
          </button>

          {/* Desktop Navigation Pills */}
          <nav className="hidden md:flex items-center gap-2">
            <TaskbarTab
              active={view === 'library'}
              onClick={() => setView('library')}
              label="LIBRARY"
              color="bg-[#B8F2E6]"
              icon={FolderOpen}
            />
            <TaskbarTab
              active={view === 'importer'}
              onClick={() => setView('importer')}
              label="IMPORT"
              color="bg-[#FFC2D4]"
              icon={Plus}
            />
            <TaskbarTab
              active={view === 'cast'}
              disabled={!activeScript}
              onClick={() => activeScript && setView('cast')}
              label="VOICES"
              color="bg-[#C8C6FF]"
              icon={Users}
            />
            <TaskbarTab
              active={view === 'studio'}
              disabled={!activeScript}
              onClick={() => activeScript && setView('studio')}
              label="STUDIO"
              color="bg-[#FFE08A]"
              icon={Play}
            />
              <TaskbarTab
              active={view === 'guide'}
              onClick={() => setView('guide')}
              label="GUIDE"
              color="bg-[#FFD6BA]"
              icon={Info}
            />
          </nav>

          {/* Privacy Guard Badge */}
          <button
            onClick={() => setPrivacyOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-xl bg-[#B8F2E6] hover:bg-[#9eead9] border-[2px] border-[#5B4250] shadow-[2px_2px_0px_#5B4250] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none text-[#4A3842] font-mono font-bold text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer"
            title="Privacy Guard & Data Controls"
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
            <span className="hidden sm:inline">SAFETY • PRIVACY</span>
            <span className="sm:hidden">PRIVACY</span>
          </button>
        </div>

        {/* Mobile Quick Icon Strip */}
        <div className="flex md:hidden items-center justify-between gap-1.5 max-w-6xl mx-auto mt-2">
          <MobileTab active={view === 'library'} onClick={() => setView('library')} label="LIB" color="bg-[#B8F2E6]" />
          <MobileTab active={view === 'importer'} onClick={() => setView('importer')} label="NEW" color="bg-[#FFC2D4]" />
          <MobileTab
            active={view === 'cast'}
            disabled={!activeScript}
            onClick={() => activeScript && setView('cast')}
            label="CAST"
            color="bg-[#C8C6FF]"
          />
          <MobileTab
            active={view === 'studio'}
            disabled={!activeScript}
            onClick={() => activeScript && setView('studio')}
            label="PLAY"
            color="bg-[#FFE08A]"
          />
          <MobileTab active={view === 'guide'} onClick={() => setView('guide')} label="HELP" color="bg-[#FFD6BA]" />
        </div>
      </header>

      {/* Main Content Area with Retro Desktop Sidebar on Large Screens */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-6 flex flex-col lg:flex-row gap-5">
        {/* Cute Desktop Icon Strip (lg+) */}
        <aside className="hidden lg:flex flex-col items-center gap-4 w-20 shrink-0 pt-2">
          <DesktopIcon
            icon={FolderOpen}
            label="LIBRARY"
            bg="bg-[#FFE08A]"
            active={view === 'library'}
            onClick={() => setView('library')}
          />
          <DesktopIcon
            icon={Save}
            label="IMPORT"
            bg="bg-[#B8F2E6]"
            active={view === 'importer'}
            onClick={() => setView('importer')}
          />
          <DesktopIcon
            icon={Users}
            label="CAST"
            bg="bg-[#C8C6FF]"
            active={view === 'cast'}
            disabled={!activeScript}
            onClick={() => activeScript && setView('cast')}
          />
          <DesktopIcon
            icon={Play}
            label="STUDIO"
            bg="bg-[#FFC2D4]"
            active={view === 'studio'}
            disabled={!activeScript}
            onClick={() => activeScript && setView('studio')}
          />
          <DesktopIcon
            icon={Info}
            label="GUIDE"
            bg="bg-[#FFD6BA]"
            active={view === 'guide'}
            onClick={() => setView('guide')}
          />
          <DesktopIcon
            icon={ShieldCheck}
            label="PRIVACY"
            bg="bg-[#B5E2FA]"
            active={privacyOpen}
            onClick={() => setPrivacyOpen(true)}
          />
        </aside>

        {/* Active Window */}
        <main className="flex-1 min-w-0">
          {(() => {
            switch (view) {
              case 'guide':
                return (
                  <HowToUseGuide
                    onGoToLibrary={() => setView('library')}
                    onNewScript={() => setView('importer')}
                  />
                );

              case 'library':
                return (
                  <LibraryDashboard
                    scripts={scripts}
                    onNewScript={() => setView('importer')}
                    onImportBackup={handleImportBackup}
                    onOpenStudio={(id) => {
                      setActiveScriptId(id);
                      setView('studio');
                    }}
                    onEditCast={(id) => {
                      setActiveScriptId(id);
                      setView('cast');
                    }}
                    onDeleteScript={deleteScript}
                    onLoadSample={() => {
                      setScripts((prev) => [SAMPLE_SCRIPT, ...prev]);
                      setActiveScriptId(SAMPLE_SCRIPT.id);
                      showToast('Sample script loaded!', 'success');
                    }}
                  />
                );

              case 'importer':
                return (
                  <ScriptImporter
                    voices={voices}
                    onSaveScript={(newScript) => {
                      setScripts((prev) => [newScript, ...prev]);
                      setActiveScriptId(newScript.id);
                      showToast(`Saved "${newScript.title}" locally!`, 'success');
                      setView('cast');
                    }}
                    onCancel={() => setView('library')}
                  />
                );

              case 'cast':
                return activeScript ? (
                  <CastVoiceManager
                    script={activeScript}
                    voices={voices}
                    consent={consent}
                    setConsent={setConsent}
                    kokoroStatus={kokoroStatus}
                    kokoroProgress={kokoroProgress}
                    onRequestKokoroDownload={() => setKokoroConsentModalOpen(true)}
                    onDeleteKokoroCache={handleDeleteKokoroCache}
                    onUpdateScript={updateScript}
                    onGoToStudio={() => setView('studio')}
                    showToast={showToast}
                  />
                ) : null;

              case 'studio':
                return activeScript ? (
                  <RehearsalStudio
                    script={activeScript}
                    voices={voices}
                    kokoroStatus={kokoroStatus}
                    onUpdateScript={updateScript}
                    onEditCast={() => setView('cast')}
                    showToast={showToast}
                  />
                ) : null;

              default:
                return null;
            }
          })()}
        </main>
      </div>

      {/* Retro Toast Notification */}
      {toast && (
        <div className="fixed bottom-24 md:bottom-6 right-4 z-50">
          <div
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-[2.5px] border-[#5B4250] shadow-[3px_3px_0px_#5B4250] font-mono font-bold text-xs uppercase text-[#4A3842] ${
              toast.type === 'success'
                ? 'bg-[#B8F2E6]'
                : toast.type === 'error'
                ? 'bg-[#FFC2D4]'
                : 'bg-[#FFE08A]'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <Info className="w-4 h-4 stroke-[2.5]" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Privacy & Data Modal */}
      {privacyOpen && (
        <PrivacyModal
          consent={consent}
          setConsent={setConsent}
          kokoroStatus={kokoroStatus}
          onDeleteKokoroCache={handleDeleteKokoroCache}
          onExportBackup={handleExportBackup}
          onWipeAll={handleWipeAllData}
          onClose={() => setPrivacyOpen(false)}
          scriptCount={scripts.length}
        />
      )}

      {/* Phase 2: Kokoro-82M Consent Gate Popup */}
      {kokoroConsentModalOpen && (
        <KokoroConsentModal
          onApprove={handleApproveKokoroDownload}
          onClose={() => setKokoroConsentModalOpen(false)}
        />
      )}

      {/* Cute Retro ERROR / CONFIRM Popup Dialog */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A3842]/45 backdrop-blur-[2px]">
          <RetroWindow
            title={confirmDialog.title || 'CONFIRM.EXE'}
            barColor="bg-[#FFC2D4]"
            icon={AlertTriangle}
            onClose={() => setConfirmDialog(null)}
            className="w-full max-w-md"
          >
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#FFC2D4] border-[2.5px] border-[#5B4250] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6 text-[#4A3842] stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-[#4A3842]">{confirmDialog.headline}</h3>
                  <p className="text-sm text-[#6E5664] mt-1 leading-relaxed">
                    {confirmDialog.message}
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <RetroButton
                  onClick={() => setConfirmDialog(null)}
                  color="bg-[#FFFDF9]"
                  hoverColor="hover:bg-[#F3EDF2]"
                  className="px-4 py-2"
                >
                  Cancel
                </RetroButton>
                <RetroButton
                  onClick={confirmDialog.onConfirm}
                  color="bg-[#FFC2D4]"
                  hoverColor="hover:bg-[#ffadc5]"
                  className="px-4 py-2"
                >
                  {confirmDialog.confirmLabel}
                </RetroButton>
              </div>
            </div>
          </RetroWindow>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// NAVIGATION HELPERS
// ============================================================================

function TaskbarTab({ active, disabled, onClick, label, color, icon: Icon }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-[2px] border-[#5B4250] font-mono font-bold text-xs tracking-wider uppercase transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        active
          ? `${color} text-[#4A3842] shadow-[2px_2px_0px_#5B4250] -translate-y-[1px]`
          : 'bg-[#FFFDF9] text-[#6E5664] hover:bg-[#F8F3F6]'
      }`}
    >
      <Icon className="w-3.5 h-3.5 stroke-[2.5]" />
      <span>{label}</span>
    </button>
  );
}

function MobileTab({ active, disabled, onClick, label, color }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex-1 py-1.5 rounded-xl border-[2px] border-[#5B4250] font-mono font-bold text-[11px] uppercase tracking-wider transition-all disabled:opacity-40 ${
        active
          ? `${color} text-[#4A3842] shadow-[2px_2px_0px_#5B4250]`
          : 'bg-[#FFFDF9] text-[#6E5664]'
      }`}
    >
      {label}
    </button>
  );
}

function DesktopIcon({ icon: Icon, label, bg, active, disabled, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col items-center gap-1 group cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
    >
      <div
        className={`w-12 h-12 rounded-2xl border-[2.5px] border-[#5B4250] flex items-center justify-center transition-all ${bg} ${
          active
            ? 'shadow-[3px_3px_0px_#5B4250] scale-105'
            : 'shadow-[2px_2px_0px_#5B4250] group-hover:-translate-y-0.5'
        }`}
      >
        <Icon className="w-6 h-6 text-[#4A3842] stroke-[2.2]" />
      </div>
      <span className="font-mono font-bold text-[11px] tracking-wider text-[#4A3842] bg-[#FFFDF9]/90 px-1.5 py-0.5 rounded-md border border-[#5B4250]/40">
        {label}
      </span>
    </button>
  );
}

// ============================================================================
// VIEW 0: HOW TO USE GUIDE
// ============================================================================

function HowToUseGuide({ onGoToLibrary, onNewScript }) {
  const [demoMode, setDemoMode] = useState('prompted'); // 'read' | 'prompted' | 'blind'
  const [demoRevealed, setDemoRevealed] = useState(false);

  const demoLine = 'I will meet you at platform four.';
  const demoMeta = {
    read: {
      label: 'Read',
      bg: 'bg-[#B5E2FA]',
      hint: 'Full line visible · great for first read',
    },
    prompted: {
      label: 'Prompt',
      bg: 'bg-[#FFE08A]',
      hint: 'First words only · tap line to peek',
    },
    blind: {
      label: 'Blind',
      bg: 'bg-[#FFC2D4]',
      hint: 'Hidden line · say it aloud, tap to check',
    },
  };

  const flowSteps = [
    { num: '1', label: 'Import', sub: 'Add a script', bg: 'bg-[#FFC2D4]', icon: Upload },
    { num: '2', label: 'Voices', sub: 'Pick your role', bg: 'bg-[#C8C6FF]', icon: Users },
    { num: '3', label: 'Studio', sub: 'Practice aloud', bg: 'bg-[#FFE08A]', icon: Play },
  ];

  const handyTools = [
    { icon: Flag, bg: 'bg-[#FFE08A]', title: 'Flag', desc: 'Save tricky lines to drill alone' },
    { icon: Clock, bg: 'bg-[#B8F2E6]', title: 'Auto-Next', desc: 'Moves on after your timer' },
    { icon: SlidersHorizontal, bg: 'bg-[#C8C6FF]', title: 'Cue Focus', desc: 'Plays just the last 5 words' },
    { icon: Sparkles, bg: 'bg-[#FFC2D4]', title: 'Kokoro AI', desc: 'Optional natural-sounding voices' },
  ];

  const shortcuts = [
    { keys: 'SPACE', icon: SkipForward, bg: 'bg-[#B8F2E6]', label: 'Done / Next' },
    { keys: 'H', icon: Eye, bg: 'bg-[#FFE08A]', label: 'Peek / Hide' },
    { keys: 'R', icon: SkipBack, bg: 'bg-[#C8C6FF]', label: 'Previous line' },
  ];

  const displayDemoText =
    demoMode === 'read' || demoRevealed
      ? demoLine
      : demoMode === 'prompted'
      ? makePromptHint(demoLine)
      : 'Say your line aloud, then tap here to check!';

  return (
    <RetroWindow title="QUICK_START.TXT" barColor="bg-[#FFD6BA]" icon={Info}>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-[2px] border-dashed border-[#5B4250]/30">
          <div>
            <h1 className="text-2xl font-extrabold text-[#4A3842] tracking-tight">
              Start in 3 Easy Steps
            </h1>
            <p className="text-sm text-[#6E5664] mt-0.5">
              Learn your lines fast — no account needed.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <RetroButton onClick={onGoToLibrary} color="bg-[#B8F2E6]" hoverColor="hover:bg-[#9eead9]" className="px-3.5 py-2">
              <FolderOpen className="w-4 h-4 stroke-[2.5]" />
              <span>Open Library</span>
            </RetroButton>
            <RetroButton onClick={onNewScript} color="bg-[#FFC2D4]" hoverColor="hover:bg-[#ffadc5]" className="px-3.5 py-2">
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>New Script</span>
            </RetroButton>
          </div>
        </div>

        {/* Visual 1 -> 2 -> 3 Journey Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2.5">
          {flowSteps.map((step, idx) => {
            const StepIcon = step.icon;
            return (
              <React.Fragment key={step.num}>
                <div className="flex items-center gap-3 rounded-2xl bg-[#FFFDF9] border-[2.5px] border-[#5B4250] shadow-[3px_3px_0px_#5B4250] px-3.5 py-2.5">
                  <div className={`w-10 h-10 rounded-xl border-[2px] border-[#5B4250] ${step.bg} flex items-center justify-center shrink-0 relative`}>
                    <StepIcon className="w-5 h-5 text-[#4A3842] stroke-[2.5]" />
                    <span className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-[#FFFDF9] border-[2px] border-[#5B4250] font-mono font-bold text-[10px] flex items-center justify-center">
                      {step.num}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono font-bold text-xs uppercase text-[#4A3842]">
                      {step.label}
                    </div>
                    <div className="text-xs text-[#6E5664] truncate">{step.sub}</div>
                  </div>
                </div>
                {idx < flowSteps.length - 1 && (
                  <ChevronRight className="w-5 h-5 text-[#5B4250] mx-auto hidden sm:block stroke-[3]" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Visual Cards: Step 1 & Step 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Step 1: Add Script */}
          <div className="rounded-2xl bg-[#FFFDF9] border-[2.5px] border-[#5B4250] shadow-[3px_3px_0px_#5B4250] overflow-hidden flex flex-col">
            <div className="px-3.5 py-2 border-b-[2.5px] border-[#5B4250] bg-[#FFC2D4] flex items-center justify-between gap-2">
              <span className="font-mono font-bold text-xs uppercase tracking-wider text-[#4A3842]">
                1 · Add Your Script
              </span>
              <span className="font-mono font-bold text-[10px] uppercase px-2 py-0.5 rounded-md bg-[#FFFDF9] border-[2px] border-[#5B4250]">
                IMPORT tab
              </span>
            </div>
            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
              <p className="text-sm text-[#4A3842] font-medium">
                Paste text or upload a <code className="font-mono font-bold px-1 rounded bg-[#FFE08A]/70">.txt</code> file.
              </p>

              {/* Mini Import Visual Mockup */}
              <div className="rounded-xl bg-[#FFF5FA] border-[2px] border-dashed border-[#5B4250]/60 p-3 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 font-mono font-bold text-[10px] uppercase">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FFFDF9] border-[2px] border-[#5B4250]">
                    <FileText className="w-3 h-3 stroke-[2.5]" /> Paste
                  </span>
                  <span className="text-[#6E5664]">or</span>
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FFE08A] border-[2px] border-[#5B4250]">
                    <Upload className="w-3 h-3 stroke-[2.5]" /> .txt file
                  </span>
                </div>
                <div className="rounded-lg bg-[#FFFDF9] border-[2px] border-[#5B4250] p-2 space-y-1.5 text-xs">
                  <div className="font-mono font-bold text-[9px] uppercase text-[#4A3842] bg-[#FFE08A]/60 px-1.5 py-0.5 rounded inline-block">
                    SCENE 1
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-[#FFC2D4] border border-[#5B4250] font-mono font-bold text-[9px]">
                      MAYA
                    </span>
                    <span className="text-[#4A3842]">Ready to go?</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-[#B8F2E6] border border-[#5B4250] font-mono font-bold text-[9px]">
                      ARTHUR
                    </span>
                    <span className="text-[#4A3842]">Right behind you!</span>
                  </div>
                </div>
              </div>

              <button
                onClick={onNewScript}
                className="self-start inline-flex items-center gap-1 font-mono font-bold text-[11px] uppercase px-2.5 py-1 rounded-lg bg-[#FFC2D4] hover:bg-[#ffadc5] border-[2px] border-[#5B4250] cursor-pointer active:translate-x-[1px] active:translate-y-[1px]"
              >
                <Plus className="w-3 h-3 stroke-[3]" />
                <span>Add a script</span>
              </button>
            </div>
          </div>

          {/* Step 2: Pick Your Role */}
          <div className="rounded-2xl bg-[#FFFDF9] border-[2.5px] border-[#5B4250] shadow-[3px_3px_0px_#5B4250] overflow-hidden flex flex-col">
            <div className="px-3.5 py-2 border-b-[2.5px] border-[#5B4250] bg-[#C8C6FF] flex items-center justify-between gap-2">
              <span className="font-mono font-bold text-xs uppercase tracking-wider text-[#4A3842]">
                2 · Pick Your Role
              </span>
              <span className="font-mono font-bold text-[10px] uppercase px-2 py-0.5 rounded-md bg-[#FFFDF9] border-[2px] border-[#5B4250]">
                VOICES tab
              </span>
            </div>
            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
              <p className="text-sm text-[#4A3842] font-medium">
                Tap <strong>SET AS ME</strong> on your character.
              </p>

              {/* Mini Voices Visual Mockup */}
              <div className="space-y-2">
                <div className="rounded-xl bg-[#FFF5FA] border-[2px] border-[#5B4250] px-3 py-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-[#FFC2D4] border-[2px] border-[#5B4250] font-mono font-bold text-[10px]">
                      MAYA
                    </span>
                    <span className="text-[11px] font-medium text-[#6E5664]">You speak</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-[#FFE08A] border-[2px] border-[#5B4250] font-mono font-bold text-[9px]">
                    MY ROLE ★
                  </span>
                </div>

                <div className="rounded-xl bg-[#FFFDF9] border-[2px] border-[#5B4250]/60 px-3 py-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-[#B8F2E6] border-[2px] border-[#5B4250] font-mono font-bold text-[10px]">
                      ARTHUR
                    </span>
                    <span className="text-[11px] font-medium text-[#6E5664]">App reads</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#B5E2FA] border-[2px] border-[#5B4250] font-mono font-bold text-[9px]">
                    <Volume2 className="w-3 h-3 stroke-[2.5]" /> TEST
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6E5664]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#4A3842] shrink-0 stroke-[2.5]" />
                <span>Voices are picked automatically for you.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Interactive 3-Mode Practice Tryout */}
        <div className="rounded-2xl bg-[#FFFDF9] border-[2.5px] border-[#5B4250] shadow-[3px_3px_0px_#5B4250] overflow-hidden">
          <div className="px-3.5 py-2 border-b-[2.5px] border-[#5B4250] bg-[#FFE08A] flex items-center justify-between gap-2">
            <span className="font-mono font-bold text-xs uppercase tracking-wider text-[#4A3842]">
              3 · Try the 3 Practice Modes
            </span>
            <span className="font-mono font-bold text-[10px] uppercase px-2 py-0.5 rounded-md bg-[#FFFDF9] border-[2px] border-[#5B4250]">
              STUDIO tab
            </span>
          </div>

          <div className="p-4 space-y-3.5">
            {/* Mode Switcher Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-1 bg-[#F4EFF2] p-1 rounded-xl border-[2px] border-[#5B4250] self-start">
                {(['read', 'prompted', 'blind']).map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setDemoMode(m);
                      setDemoRevealed(false);
                    }}
                    className={`px-3 py-1 rounded-lg font-mono font-bold text-xs uppercase transition-all cursor-pointer ${
                      demoMode === m
                        ? `${demoMeta[m].bg} text-[#4A3842] border-[2px] border-[#5B4250] shadow-[1px_1px_0px_#5B4250]`
                        : 'text-[#6E5664] border-[2px] border-transparent hover:text-[#4A3842]'
                    }`}
                  >
                    {demoMeta[m].label}
                  </button>
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5664]">
                <span className="font-mono font-bold text-[10px] uppercase px-2 py-0.5 rounded-md bg-[#F4EFF2] border border-[#5B4250]/40 text-[#4A3842]">
                  {demoMode === 'read' ? 'Easy' : demoMode === 'prompted' ? 'Medium' : 'Hard'}
                </span>
                <span>{demoMeta[demoMode].hint}</span>
              </span>
            </div>

            {/* Interactive Sample Dialogue Card */}
            <button
              type="button"
              onClick={() => {
                if (demoMode !== 'read') setDemoRevealed((r) => !r);
              }}
              className={`w-full text-left rounded-2xl p-4 border-[2.5px] border-[#5B4250] bg-[#FFF0F6] shadow-[3px_3px_0px_#5B4250] transition-all ${
                demoMode !== 'read' ? 'cursor-pointer hover:-translate-y-0.5' : 'cursor-default'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full font-mono font-bold text-[11px] uppercase bg-[#FFC2D4] border-[2px] border-[#5B4250]">
                    MAYA
                  </span>
                  <span className="font-mono font-bold text-[10px] uppercase px-2 py-0.5 rounded-md bg-[#FFE08A] border-[2px] border-[#5B4250]">
                    ★ You
                  </span>
                </div>
                {demoMode !== 'read' && (
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-[10px] uppercase px-2 py-0.5 rounded-lg bg-[#FFFDF9] border-[2px] border-[#5B4250]">
                    {demoRevealed ? (
                      <>
                        <EyeOff className="w-3 h-3 stroke-[2.5]" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3 stroke-[2.5]" /> Tap to peek
                      </>
                    )}
                  </span>
                )}
              </div>
              <p
                className={`text-sm sm:text-base font-medium leading-relaxed ${
                  demoMode !== 'read' && !demoRevealed
                    ? 'font-mono text-[#7B6472]'
                    : 'text-[#2D2128]'
                }`}
              >
                {displayDemoText}
              </p>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono font-bold text-[10px] uppercase text-[#6E5664] pt-0.5">
              <span className="px-2 py-0.5 rounded-md bg-[#B5E2FA] border border-[#5B4250] text-[#4A3842]">Read</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
              <span className="px-2 py-0.5 rounded-md bg-[#FFE08A] border border-[#5B4250] text-[#4A3842]">Prompt</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
              <span className="px-2 py-0.5 rounded-md bg-[#FFC2D4] border border-[#5B4250] text-[#4A3842]">Blind</span>
              <span className="ml-1 font-sans font-medium normal-case text-xs text-[#6E5664]">
                — move right as you memorize!
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Cheat Sheet: Handy Tools + Keyboard Shortcuts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Handy Tools */}
          <div className="rounded-2xl bg-[#FFFDF9] border-[2.5px] border-[#5B4250] shadow-[3px_3px_0px_#5B4250] overflow-hidden">
            <div className="px-3.5 py-2 border-b-[2.5px] border-[#5B4250] bg-[#B8F2E6]">
              <h2 className="font-mono font-bold text-xs uppercase tracking-wider text-[#4A3842]">
                Handy Tools
              </h2>
            </div>
            <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {handyTools.map((tool) => {
                const ToolIcon = tool.icon;
                return (
                  <div
                    key={tool.title}
                    className="flex items-start gap-2.5 p-2 rounded-xl bg-[#FFFDF9] border-[2px] border-[#5B4250]/25"
                  >
                    <div className={`w-7 h-7 rounded-lg ${tool.bg} border-[2px] border-[#5B4250] flex items-center justify-center shrink-0`}>
                      <ToolIcon className="w-3.5 h-3.5 text-[#4A3842] stroke-[2.5]" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono font-bold text-[11px] uppercase text-[#4A3842]">
                        {tool.title}
                      </div>
                      <div className="text-[11px] text-[#6E5664] leading-snug">
                        {tool.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Keyboard Shortcuts */}
          <div className="rounded-2xl bg-[#FFFDF9] border-[2.5px] border-[#5B4250] shadow-[3px_3px_0px_#5B4250] overflow-hidden">
            <div className="px-3.5 py-2 border-b-[2.5px] border-[#5B4250] bg-[#FFD6BA]">
              <h2 className="font-mono font-bold text-xs uppercase tracking-wider text-[#4A3842]">
                Keyboard Shortcuts
              </h2>
            </div>
            <div className="p-3.5 space-y-2.5">
              {shortcuts.map((sc) => {
                const ScIcon = sc.icon;
                return (
                  <div
                    key={sc.keys}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#FFF9FB] border-[2px] border-[#5B4250]/25"
                  >
                    <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#4A3842]">
                      <ScIcon className="w-4 h-4 text-[#4A3842] stroke-[2.5]" />
                      <span>{sc.label}</span>
                    </span>
                    <kbd
                      className={`px-2.5 py-1 rounded-lg ${sc.bg} border-[2px] border-[#5B4250] shadow-[2px_2px_0px_#5B4250] font-mono font-bold text-[11px] text-[#4A3842]`}
                    >
                      {sc.keys}
                    </kbd>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Short Privacy Strip */}
        <div className="rounded-xl bg-[#E8FBF6] border-[2.5px] border-[#5B4250] px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-[#4A3842]">
          <ShieldCheck className="w-5 h-5 shrink-0 stroke-[2.5]" />
          <span>
            Saved privately on your device. Tap <strong>SAFETY • PRIVACY</strong> anytime to back up or clear.
          </span>
        </div>
      </div>
    </RetroWindow>
  );
}

// ============================================================================
// VIEW 1: LIBRARY DASHBOARD
// ============================================================================

function LibraryDashboard({
  scripts,
  onNewScript,
  onImportBackup,
  onOpenStudio,
  onEditCast,
  onDeleteScript,
  onLoadSample,
}) {
  const fileInputRef = useRef(null);

  return (
    <RetroWindow title="LIBRARY.DIR" barColor="bg-[#B8F2E6]" icon={FolderOpen}>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-[2px] border-dashed border-[#5B4250]/30">
          <div>
            <h1 className="text-2xl font-extrabold text-[#4A3842] tracking-tight">
              Your Scripts
            </h1>
            <p className="text-sm text-[#6E5664] mt-0.5">
              Pick a script to rehearse!
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={onImportBackup}
              className="hidden"
            />
            <RetroButton
              onClick={() => fileInputRef.current?.click()}
              color="bg-[#C8C6FF]"
              hoverColor="hover:bg-[#b8b5ff]"
              className="px-3.5 py-2"
            >
              <Upload className="w-4 h-4 stroke-[2.5]" />
              <span>Import JSON</span>
            </RetroButton>
            <RetroButton
              onClick={onNewScript}
              color="bg-[#FFC2D4]"
              hoverColor="hover:bg-[#ffadc5]"
              className="px-4 py-2"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>New Script</span>
            </RetroButton>
          </div>
        </div>

        {scripts.length === 0 ? (
          <div className="rounded-2xl border-[2.5px] border-dashed border-[#5B4250]/50 bg-[#FFF8FB] p-10 text-center">
            <FileText className="w-10 h-10 text-[#8F7484] mx-auto mb-3" />
            <h3 className="text-lg font-bold text-[#4A3842]">Folder is empty!</h3>
            <p className="text-sm text-[#6E5664] mt-1 max-w-md mx-auto">
              Paste your English play or screenplay, upload a .txt file from Google Docs, or load the sample play.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-5">
              <RetroButton onClick={onLoadSample} color="bg-[#FFE08A]" className="px-4 py-2">
                Load Sample
              </RetroButton>
              <RetroButton onClick={onNewScript} color="bg-[#B8F2E6]" className="px-4 py-2">
                Import Script
              </RetroButton>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {scripts.map((script, idx) => {
              const progress = calculateProgress(script);
              const flaggedCount = script.scenes.reduce(
                (acc, sc) => acc + sc.lines.filter((l) => l.flagged).length,
                0
              );
              const roleColor =
                CHARACTER_COLORS[
                  script.characters.find((c) => c.name === script.myCharacter)?.colorIndex || 0
                ];
              const cardBarColors = ['bg-[#FFE08A]', 'bg-[#FFC2D4]', 'bg-[#C8C6FF]', 'bg-[#B5E2FA]'];

              return (
                <RetroWindow
                  key={script.id}
                  title={`SCRIPT_${String(idx + 1).padStart(2, '0')}.TXT`}
                  barColor={cardBarColors[idx % cardBarColors.length]}
                  icon={FileText}
                  bodyClassName="p-4 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-extrabold text-lg text-[#4A3842] leading-snug">
                        {script.title}
                      </h2>
                      <button
                        onClick={() => onDeleteScript(script)}
                        className="p-1.5 rounded-lg border-[2px] border-transparent hover:border-[#5B4250] hover:bg-[#FFC2D4] text-[#8F7484] hover:text-[#4A3842] transition-all cursor-pointer"
                        title="Delete script"
                      >
                        <Trash2 className="w-4 h-4 stroke-[2.5]" />
                      </button>
                    </div>

                    {/* Meta Badges */}
                    <div className="flex flex-wrap items-center gap-2 mt-3 font-mono font-bold text-[11px] uppercase">
                      <span className="px-2 py-0.5 rounded-lg bg-[#F4EFF2] border-[2px] border-[#5B4250] text-[#4A3842]">
                        {script.scenes.length} {script.scenes.length === 1 ? 'scene' : 'scenes'}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#F4EFF2] border-[2px] border-[#5B4250] text-[#4A3842]">
                        {script.characters.length} chars
                      </span>
                      {flaggedCount > 0 && (
                        <span className="px-2 py-0.5 rounded-lg bg-[#FFE08A] border-[2px] border-[#5B4250] text-[#4A3842] flex items-center gap-1">
                          <Flag className="w-3 h-3 stroke-[2.5]" /> {flaggedCount}
                        </span>
                      )}
                    </div>

                    {/* Selected Role */}
                    <div className="mt-3.5 flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold uppercase text-[#6E5664]">Role:</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border-[2px] font-mono font-bold uppercase ${roleColor.bg} ${roleColor.text} ${roleColor.border}`}
                      >
                        {script.myCharacter || 'NONE'}
                      </span>
                    </div>

                    {/* Chunky Segmented Progress Bar */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between font-mono font-bold text-[11px] uppercase text-[#6E5664]">
                        <span>Progress</span>
                        <span className="text-[#4A3842]">{progress}%</span>
                      </div>
                      <RetroProgressBar percent={progress} />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-3 border-t-[2px] border-dashed border-[#5B4250]/25">
                    <RetroButton
                      onClick={() => onOpenStudio(script.id)}
                      color="bg-[#B8F2E6]"
                      hoverColor="hover:bg-[#9eead9]"
                      className="flex-1 py-2"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Rehearse</span>
                    </RetroButton>
                    <RetroButton
                      onClick={() => onEditCast(script.id)}
                      color="bg-[#C8C6FF]"
                      hoverColor="hover:bg-[#b8b5ff]"
                      className="px-3.5 py-2"
                    >
                      <Users className="w-4 h-4 stroke-[2.5]" />
                      <span>Voices</span>
                    </RetroButton>
                  </div>
                </RetroWindow>
              );
            })}
          </div>
        )}
      </div>
    </RetroWindow>
  );
}

// ============================================================================
// VIEW 2: SCRIPT IMPORTER
// ============================================================================

function ScriptImporter({ voices = [], onSaveScript, onCancel }) {
  const [title, setTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const fileInputRef = useRef(null);

  const parsed = useMemo(() => {
    if (!rawText.trim()) return { scenes: [], characters: [] };
    return parseRawScript(rawText);
  }, [rawText]);

  const totalDialogueLines = useMemo(
    () =>
      parsed.scenes.reduce(
        (acc, sc) => acc + sc.lines.filter((l) => l.type === 'dialogue').length,
        0
      ),
    [parsed]
  );

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target.result || '');
      setRawText(content);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.txt$/i, '').replace(/[_-]+/g, ' '));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSave = () => {
    if (!parsed.scenes.length) return;
    const voicePool = getStandardEnglishVoicePool(voices);
    const assignedCharacters = parsed.characters.map((ch, idx) => ({
      ...ch,
      voiceURI: voicePool[idx % Math.max(1, voicePool.length)]?.voiceURI || '',
      kokoroVoice:
        ch.kokoroVoice ||
        KOKORO_ENGLISH_VOICES[idx % KOKORO_ENGLISH_VOICES.length]?.id ||
        'af_heart',
      pitch: Number((0.92 + (idx % 4) * 0.08).toFixed(2)),
    }));
    const newScript = {
      id: `script-${Date.now()}`,
      title: title.trim() || 'Untitled Script',
      author: 'Local Import',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      myCharacter: assignedCharacters[0]?.name || '',
      characters: assignedCharacters,
      scenes: parsed.scenes,
    };
    onSaveScript(newScript);
  };

  return (
    <RetroWindow
      title="IMPORT_SCRIPT.TXT"
      barColor="bg-[#FFC2D4]"
      icon={FileText}
      onClose={onCancel}
    >
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#4A3842]">Import Script</h1>
            <p className="text-sm text-[#6E5664] mt-0.5">
              Paste raw text or upload a <code className="font-mono font-bold px-1 rounded bg-[#FFE08A]/60">.txt</code> file exported from Google Docs.
            </p>
          </div>
          <RetroButton onClick={onCancel} color="bg-[#FFFDF9]" className="px-3.5 py-2 self-start sm:self-auto">
            Back to Library
          </RetroButton>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Input Pane */}
          <div className="rounded-2xl bg-[#FFF9FB] border-[2.5px] border-[#5B4250] p-4 space-y-4">
            <div>
              <label className="block font-mono font-bold text-xs uppercase text-[#4A3842] mb-1.5">
                Script Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Hamlet - Act 3, or My Audition Scene"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFDF9] border-[2.5px] border-[#5B4250] text-[#4A3842] placeholder-[#A48C9B] text-sm font-medium focus:outline-none focus:bg-[#FFFDF0]"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="font-mono font-bold text-xs uppercase text-[#4A3842]">
                Raw Script Text
              </label>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,text/plain"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <RetroButton
                  onClick={() => fileInputRef.current?.click()}
                  color="bg-[#FFE08A]"
                  hoverColor="hover:bg-[#ffd564]"
                  className="px-3 py-1.5 text-[11px]"
                >
                  <Upload className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Upload .txt</span>
                </RetroButton>
              </div>
            </div>

            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={`Example format:\n\nSCENE 1 - Coffee Shop\n[Rain outside the window.]\nMAYA: Are you sure you want to read that letter?\nARTHUR: Not really. But I came all this way.\n\nOr Screenplay format:\n\nINT. COFFEE SHOP - NIGHT\nMAYA\nAre you sure you want to read that letter?`}
              rows={13}
              className="w-full p-3.5 rounded-xl bg-[#FFFDF9] border-[2.5px] border-[#5B4250] text-[#4A3842] placeholder-[#A48C9B] text-sm font-mono leading-relaxed focus:outline-none focus:bg-[#FFFDF0] resize-y"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="font-mono font-bold text-[11px] uppercase text-[#4A3842] flex items-center gap-1.5 bg-[#B8F2E6] px-2.5 py-1 rounded-lg border-[2px] border-[#5B4250]">
                <ShieldCheck className="w-3.5 h-3.5 stroke-[2.5]" />
                Parsed 100% locally
              </span>
              <RetroButton
                onClick={handleSave}
                disabled={parsed.scenes.length === 0}
                color="bg-[#B8F2E6]"
                hoverColor="hover:bg-[#9eead9]"
                className="px-4 py-2"
              >
                <span>Save & Assign Voices</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </RetroButton>
            </div>
          </div>

          {/* Live Preview Pane */}
          <div className="rounded-2xl bg-[#FFFDF9] border-[2.5px] border-[#5B4250] p-4 flex flex-col max-h-[580px]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-[2px] border-dashed border-[#5B4250]/30">
              <h2 className="font-mono font-bold text-xs uppercase text-[#4A3842]">
                LIVE_PREVIEW.EXE
              </h2>
              <div className="flex items-center gap-1.5 font-mono font-bold text-[11px] uppercase">
                <span className="px-2 py-0.5 rounded-lg bg-[#FFE08A] border-[2px] border-[#5B4250]">
                  {parsed.scenes.length} scn
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-[#C8C6FF] border-[2px] border-[#5B4250]">
                  {parsed.characters.length} chr
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-[#B8F2E6] border-[2px] border-[#5B4250]">
                  {totalDialogueLines} lns
                </span>
              </div>
            </div>

            {parsed.characters.length > 0 && (
              <div className="flex flex-wrap gap-1.5 py-3 border-b-[2px] border-dashed border-[#5B4250]/20">
                {parsed.characters.map((ch) => {
                  const col = CHARACTER_COLORS[ch.colorIndex];
                  return (
                    <span
                      key={ch.name}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase border-[2px] ${col.bg} ${col.text} ${col.border}`}
                    >
                      {ch.name}
                    </span>
                  );
                })}
              </div>
            )}

            <div className="flex-1 overflow-y-auto mt-3 space-y-4 pr-1">
              {parsed.scenes.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-[#8F7484] text-sm py-16 text-center">
                  <Sparkles className="w-8 h-8 mb-2 opacity-60" />
                  <p>Detected scenes, characters, and dialogue will pop up here.</p>
                </div>
              ) : (
                parsed.scenes.map((sc) => (
                  <div key={sc.id} className="space-y-2">
                    <div className="font-mono font-bold text-xs uppercase tracking-wider text-[#4A3842] bg-[#FFE08A]/50 px-2 py-1 rounded-lg border border-[#5B4250]/30 sticky top-0">
                      {sc.title}
                    </div>
                    {sc.lines.slice(0, 12).map((ln) => {
                      if (ln.type === 'direction') {
                        return (
                          <p
                            key={ln.id}
                            className="text-xs italic text-[#7B6472] pl-2.5 border-l-[3px] border-[#FFC2D4]"
                          >
                            {ln.text}
                          </p>
                        );
                      }
                      const ch = parsed.characters.find((c) => c.name === ln.character);
                      const col = CHARACTER_COLORS[ch?.colorIndex || 0];
                      return (
                        <div key={ln.id} className="text-sm leading-snug">
                          <span
                            className={`inline-block font-mono font-bold text-[11px] uppercase mr-2 px-1.5 py-0.5 rounded border border-[#5B4250] ${col.bg} ${col.text}`}
                          >
                            {ln.character}
                          </span>
                          <span className="text-[#4A3842]">{ln.text}</span>
                        </div>
                      );
                    })}
                    {sc.lines.length > 12 && (
                      <p className="text-xs text-[#8F7484] italic font-mono">
                        + {sc.lines.length - 12} more lines...
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </RetroWindow>
  );
}

// ============================================================================
// VIEW 3: CAST & VOICE MANAGER
// ============================================================================

function CastVoiceManager({
  script,
  voices,
  consent,
  setConsent,
  kokoroStatus,
  kokoroProgress,
  onRequestKokoroDownload,
  onDeleteKokoroCache,
  onUpdateScript,
  onGoToStudio,
  showToast,
}) {
  const [previewingChar, setPreviewingChar] = useState(null);

  const handleCharUpdate = (charName, patch) => {
    const updatedChars = script.characters.map((c) =>
      c.name === charName ? { ...c, ...patch } : c
    );
    onUpdateScript({ ...script, characters: updatedChars });
  };

  const handlePreviewVoice = async (char) => {
    const sampleText = `Hello, I am reading the role of ${char.name.toLowerCase()}.`;

    // Route through Kokoro-82M if active and enabled for this character
    if (char.useKokoro && kokoroStatus === 'ready' && isKokoroReady()) {
      try {
        setPreviewingChar(char.name);
        await speakWithKokoro(sampleText, char.kokoroVoice || 'af_heart', char.rate || 1.0);
      } catch (err) {
        console.error('Kokoro preview failed:', err);
        showToast('Kokoro preview failed — falling back to Browser TTS.', 'error');
      } finally {
        setPreviewingChar(null);
      }
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast('Speech synthesis is not supported on this device.', 'error');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(sampleText);
    if (char.voiceURI) {
      const found = voices.find((v) => v.voiceURI === char.voiceURI);
      if (found) utter.voice = found;
    }
    utter.pitch = char.pitch;
    utter.rate = char.rate;
    window.speechSynthesis.speak(utter);
  };

  const kokoroReady = kokoroStatus === 'ready' && isKokoroReady();

  return (
    <RetroWindow title="CAST_VOICES.EXE" barColor="bg-[#C8C6FF]" icon={Users}>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-[2px] border-dashed border-[#5B4250]/30">
          <div>
            <span className="font-mono font-bold text-[11px] uppercase px-2 py-0.5 rounded-lg bg-[#FFE08A] border-[2px] border-[#5B4250]">
              {script.title}
            </span>
            <h1 className="text-2xl font-extrabold text-[#4A3842] mt-1.5">
              Cast & Character Voices
            </h1>
            <p className="text-sm text-[#6E5664] mt-0.5">
              Give each character a distinct browser voice, pitch, and pace.
            </p>
          </div>
          <RetroButton
            onClick={onGoToStudio}
            color="bg-[#B8F2E6]"
            hoverColor="hover:bg-[#9eead9]"
            className="px-5 py-2.5 self-start sm:self-auto"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Open Studio</span>
          </RetroButton>
        </div>

        {/* Local Engine Banner */}
        <div className="rounded-xl bg-[#B8F2E6]/50 border-[2.5px] border-[#5B4250] px-4 py-3 flex items-start gap-3 text-sm text-[#4A3842]">
          <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 stroke-[2.5]" />
          <p>
            <strong>Speech Engine:</strong> You can use your browser’s built-in text-to-speech or <strong>Kokoro-82M</strong> AI voices that sound more natural.
          </p>
        </div>

        {/* Phase 2: AI_VOICE_PACK.EXE Status & Opt-In Banner */}
        <div className="rounded-2xl bg-[#F6F5FF] border-[2.5px] border-[#5B4250] shadow-[3px_3px_0px_#5B4250] overflow-hidden">
          <div className="px-3.5 py-2 bg-[#C8C6FF] border-b-[2.5px] border-[#5B4250] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono font-bold text-xs uppercase text-[#4A3842]">
              <Cpu className="w-4 h-4 stroke-[2.5]" />
              <span>AI_VOICE_PACK.EXE · KOKORO-82M</span>
            </div>
            <span
              className={`font-mono font-bold text-[10px] uppercase px-2 py-0.5 rounded-md border-[2px] border-[#5B4250] ${
                kokoroStatus === 'ready'
                  ? 'bg-[#B8F2E6]'
                  : kokoroStatus === 'downloading'
                  ? 'bg-[#FFE08A]'
                  : kokoroStatus === 'error'
                  ? 'bg-[#FFC2D4]'
                  : 'bg-[#FFFDF9]'
              }`}
            >
              {kokoroStatus === 'ready'
                ? 'READY OFFLINE'
                : kokoroStatus === 'downloading'
                ? `CACHING ${kokoroProgress.percent}%`
                : kokoroStatus === 'error'
                ? 'FALLBACK MODE'
                : 'FREE'}
            </span>
          </div>

          <div className="p-4 space-y-3">
            {kokoroStatus === 'idle' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-[#4A3842] leading-relaxed">
                Try upgrading from system voices to <strong>12 curated human-like English AI voices</strong> (US &amp; UK). 
                </p>
                <RetroButton
                  onClick={onRequestKokoroDownload}
                  color="bg-[#FFE08A]"
                  hoverColor="hover:bg-[#ffd564]"
                  className="px-4 py-2 shrink-0 text-[11px] sm:text-xs"
                >
                  <Download className="w-4 h-4 stroke-[2.5]" />
                  <span>Download Kokoro-82M (~92 MB · Local Only)</span>
                </RetroButton>
              </div>
            )}

            {kokoroStatus === 'downloading' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 font-mono font-bold text-xs text-[#4A3842]">
                  <span className="flex items-center gap-1.5 truncate">
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span className="truncate">{kokoroProgress.status || 'Downloading voice pack...'}</span>
                  </span>
                  <span className="shrink-0">{kokoroProgress.percent}%</span>
                </div>
                <RetroProgressBar percent={kokoroProgress.percent} />
                {kokoroProgress.file && (
                  <p className="font-mono text-[10px] text-[#6E5664] truncate">
                    {kokoroProgress.file}
                  </p>
                )}
              </div>
            )}

            {kokoroStatus === 'ready' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#4A3842]">
                  <Zap className="w-4 h-4 text-[#4A3842] shrink-0 stroke-[2.5]" />
                  <span>
                    <strong>Kokoro-82M is ready offline!</strong> Toggle any character below between Browser Voice and AI Voice.
                  </span>
                </div>
                <RetroButton
                  onClick={onDeleteKokoroCache}
                  color="bg-[#FFC2D4]"
                  hoverColor="hover:bg-[#ffadc5]"
                  className="px-3 py-1.5 text-[11px] shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Delete Pack</span>
                </RetroButton>
              </div>
            )}

            {kokoroStatus === 'error' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-[#4A3842]">
                  Could not initialize Kokoro-82M in this browser (e.g., <code className="font-mono">kokoro-js</code> not installed or low tab memory). OffBook stays smoothly on Browser TTS.
                </p>
                <RetroButton
                  onClick={onRequestKokoroDownload}
                  color="bg-[#FFE08A]"
                  className="px-3.5 py-1.5 text-[11px] shrink-0"
                >
                  Retry Download
                </RetroButton>
              </div>
            )}
          </div>
        </div>

        {/* Character Voice Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {script.characters.map((char) => {
            const col = CHARACTER_COLORS[char.colorIndex % CHARACTER_COLORS.length];
            const isMe = script.myCharacter === char.name;
            const usingKokoro = Boolean(char.useKokoro && kokoroReady);
            return (
              <div
                key={char.name}
                className={`rounded-2xl p-4 space-y-4 border-[2.5px] border-[#5B4250] shadow-[3px_3px_0px_#5B4250] ${
                  isMe ? 'bg-[#FFF5FA]' : 'bg-[#FFFDF9]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`px-3 py-1 rounded-full font-mono font-bold text-xs uppercase border-[2px] ${col.bg} ${col.text} ${col.border}`}
                  >
                    {char.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <RetroButton
                      onClick={() => onUpdateScript({ ...script, myCharacter: char.name })}
                      color={isMe ? 'bg-[#FFE08A]' : 'bg-[#FFFDF9]'}
                      className="px-2.5 py-1 text-[11px]"
                    >
                      {isMe ? 'MY ROLE ★' : 'SET AS ME'}
                    </RetroButton>
                    <RetroButton
                      onClick={() => handlePreviewVoice(char)}
                      disabled={previewingChar === char.name}
                      color="bg-[#B5E2FA]"
                      hoverColor="hover:bg-[#9ad6f7]"
                      className="px-2.5 py-1 text-[11px]"
                    >
                      {previewingChar === char.name ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 stroke-[2.5]" />
                      )}
                      <span>{previewingChar === char.name ? '...' : 'TEST'}</span>
                    </RetroButton>
                  </div>
                </div>

                {/* Engine Toggle: Browser vs Kokoro AI */}
                <div className="flex items-center gap-1 bg-[#F4EFF2] p-1 rounded-xl border-[2px] border-[#5B4250]">
                  <button
                    onClick={() => handleCharUpdate(char.name, { useKokoro: false })}
                    className={`flex-1 py-1 rounded-lg font-mono font-bold text-[10px] uppercase transition-all cursor-pointer ${
                      !char.useKokoro
                        ? 'bg-[#B5E2FA] text-[#4A3842] border-[2px] border-[#5B4250]'
                        : 'text-[#6E5664] border-[2px] border-transparent'
                    }`}
                  >
                    Browser Voice
                  </button>
                  <button
                    onClick={() => {
                      if (!kokoroReady) {
                        onRequestKokoroDownload();
                        return;
                      }
                      handleCharUpdate(char.name, { useKokoro: true });
                    }}
                    className={`flex-1 py-1 rounded-lg font-mono font-bold text-[10px] uppercase transition-all cursor-pointer ${
                      char.useKokoro && kokoroReady
                        ? 'bg-[#C8C6FF] text-[#4A3842] border-[2px] border-[#5B4250]'
                        : 'text-[#6E5664] border-[2px] border-transparent'
                    }`}
                  >
                    {kokoroReady ? 'Kokoro AI ★' : 'Kokoro AI (Locked)'}
                  </button>
                </div>

                {usingKokoro ? (
                  <div>
                    <label className="block font-mono font-bold text-[11px] uppercase text-[#6E5664] mb-1">
                      Kokoro-82M English Voice
                    </label>
                    <select
                      value={char.kokoroVoice || 'af_heart'}
                      onChange={(e) => handleCharUpdate(char.name, { kokoroVoice: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#F6F5FF] border-[2px] border-[#5B4250] text-[#4A3842] text-sm font-medium focus:outline-none"
                    >
                      {KOKORO_ENGLISH_VOICES.map((kv) => (
                        <option key={kv.id} value={kv.id}>
                          {kv.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block font-mono font-bold text-[11px] uppercase text-[#6E5664] mb-1">
                      Local Browser Voice
                    </label>
                    <select
                      value={char.voiceURI}
                      onChange={(e) => handleCharUpdate(char.name, { voiceURI: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border-[2px] border-[#5B4250] text-[#4A3842] text-sm font-medium focus:outline-none"
                    >
                      <option value="">System Default English Voice</option>
                      {voices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} ({v.lang})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between font-mono font-bold text-[11px] uppercase text-[#6E5664] mb-1">
                      <span>Pitch</span>
                      <span className="text-[#4A3842]">{char.pitch.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.7"
                      max="1.4"
                      step="0.02"
                      disabled={usingKokoro}
                      value={char.pitch}
                      onChange={(e) =>
                        handleCharUpdate(char.name, { pitch: parseFloat(e.target.value) })
                      }
                      className="w-full accent-[#5B4250] disabled:opacity-40"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between font-mono font-bold text-[11px] uppercase text-[#6E5664] mb-1">
                      <span>Rate</span>
                      <span className="text-[#4A3842]">{char.rate.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.7"
                      max="1.3"
                      step="0.02"
                      value={char.rate}
                      onChange={(e) =>
                        handleCharUpdate(char.name, { rate: parseFloat(e.target.value) })
                      }
                      className="w-full accent-[#5B4250]"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Phase 3 Consent Gate Card
        <div className="rounded-2xl bg-[#FFFBEF] border-[2.5px] border-dashed border-[#5B4250] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono font-bold text-xs uppercase text-[#4A3842]">
              <Mic className="w-4 h-4 stroke-[2.5]" />
              <span>Phase 3: Whisper Voice Check</span>
            </div>
            <span className="font-mono font-bold text-[10px] uppercase px-2 py-0.5 rounded-md bg-[#FFE08A] border border-[#5B4250]">
              Consent Gate
            </span>
          </div>
          <p className="text-xs text-[#6E5664] leading-relaxed">
            Optional offline voice recognition to check your lines aloud. Audio is processed strictly in RAM and discarded immediately—never recorded or uploaded.
          </p>
          <label className="flex items-center gap-2 text-xs font-medium text-[#4A3842] cursor-pointer">
            <input
              type="checkbox"
              checked={consent.whisperMicApproved}
              onChange={(e) =>
                setConsent((prev) => ({ ...prev, whisperMicApproved: e.target.checked }))
              }
              className="w-4 h-4 accent-[#5B4250]"
            />
            <span>Allow local-only mic checks when I enable Test Mode in Phase 3.</span>
          </label>
        </div> */}
      </div>
    </RetroWindow>
  );
}

// ============================================================================
// VIEW 4: REHEARSAL STUDIO
// ============================================================================

function RehearsalStudio({ script, voices, kokoroStatus, onUpdateScript, onEditCast, showToast }) {
  const [selectedSceneId, setSelectedSceneId] = useState(script.scenes[0]?.id || 'ALL');
  const [mode, setMode] = useState('prompted'); // 'read' | 'prompted' | 'blind'
  const [autoAdvance, setAutoAdvance] = useState(true); // true = Auto-Continue, false = Manual Done
  const [cueFocus, setCueFocus] = useState(false);
  const [stageDirections, setStageDirections] = useState('silent'); // 'read' | 'silent' | 'hide'
  const [paceMultiplier, setPaceMultiplier] = useState(1.0);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [pauseRemaining, setPauseRemaining] = useState(0);

  const timerRef = useRef(null);
  const activeLineRef = useRef(null);

  const activeLines = useMemo(() => {
    let pool = [];
    if (selectedSceneId === 'FLAGGED') {
      script.scenes.forEach((sc) => {
        sc.lines.forEach((ln) => {
          if (ln.flagged) pool.push({ ...ln, sceneId: sc.id, sceneTitle: sc.title });
        });
      });
    } else if (selectedSceneId === 'ALL') {
      script.scenes.forEach((sc) => {
        sc.lines.forEach((ln) => pool.push({ ...ln, sceneId: sc.id, sceneTitle: sc.title }));
      });
    } else {
      const sc = script.scenes.find((s) => s.id === selectedSceneId);
      if (sc) {
        sc.lines.forEach((ln) => pool.push({ ...ln, sceneId: sc.id, sceneTitle: sc.title }));
      }
    }

    if (stageDirections === 'hide') {
      pool = pool.filter((l) => l.type !== 'direction');
    }
    return pool;
  }, [script, selectedSceneId, stageDirections]);

  useEffect(() => {
    setCurrentIndex(0);
    setIsPlaying(false);
    setIsRevealed(false);
    setPauseRemaining(0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [selectedSceneId, stageDirections, script.id]);

  useEffect(() => {
    activeLineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [currentIndex]);

  const currentLine = activeLines[currentIndex] || null;
  const isMyLine = currentLine && currentLine.type === 'dialogue' && currentLine.character === script.myCharacter;

  const toggleFlag = (sceneId, lineId) => {
    const updatedScenes = script.scenes.map((sc) =>
      sc.id !== sceneId
        ? sc
        : {
            ...sc,
            lines: sc.lines.map((ln) => (ln.id === lineId ? { ...ln, flagged: !ln.flagged } : ln)),
          }
    );
    onUpdateScript({ ...script, scenes: updatedScenes });
  };

  const markPracticed = useCallback(
    (sceneId, lineId) => {
      const updatedScenes = script.scenes.map((sc) =>
        sc.id !== sceneId
          ? sc
          : {
              ...sc,
              lines: sc.lines.map((ln) => (ln.id === lineId ? { ...ln, practiced: true } : ln)),
            }
      );
      onUpdateScript({ ...script, scenes: updatedScenes });
    },
    [script, onUpdateScript]
  );

  const clearPauseTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPauseRemaining(0);
  }, []);

  const handleNextLine = useCallback(() => {
    clearPauseTimer();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (currentLine && isMyLine) {
      markPracticed(currentLine.sceneId, currentLine.id);
    }
    setIsRevealed(false);
    if (currentIndex < activeLines.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setIsPlaying(false);
      showToast('Scene complete! Great run!', 'success');
    }
  }, [clearPauseTimer, currentLine, isMyLine, markPracticed, currentIndex, activeLines.length, showToast]);

  const handlePrevLine = useCallback(() => {
    clearPauseTimer();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsRevealed(false);
    setCurrentIndex((i) => Math.max(0, i - 1));
  }, [clearPauseTimer]);

  useEffect(() => {
    if (!isPlaying || !currentLine) {
      clearPauseTimer();
      return;
    }

    if (currentLine.type === 'direction' && stageDirections === 'silent') {
      const t = setTimeout(() => handleNextLine(), 1100);
      return () => clearTimeout(t);
    }

    if (isMyLine && mode !== 'read') {
      const wordCount = currentLine.text.split(/\s+/).filter(Boolean).length;
      const seconds = Math.max(3, Math.round(wordCount * 0.55 * paceMultiplier));
      setPauseRemaining(seconds);

      timerRef.current = setInterval(() => {
        setPauseRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            timerRef.current = null;
            if (mode === 'prompted' || mode === 'blind') {
              setIsRevealed(true);
            }
            if (autoAdvance) {
              setTimeout(() => handleNextLine(), 550);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearPauseTimer();
    }

    let cancelled = false;
    const advanceToNext = () => {
      if (cancelled || !isPlaying) return;
      if (currentIndex < activeLines.length - 1) {
        setIsRevealed(false);
        setCurrentIndex((i) => i + 1);
      } else {
        setIsPlaying(false);
        showToast('Scene complete!', 'success');
      }
    };

    let textToSpeak = currentLine.text;
    const nextLine = activeLines[currentIndex + 1];
    if (
      cueFocus &&
      currentLine.type === 'dialogue' &&
      !isMyLine &&
      nextLine?.type === 'dialogue' &&
      nextLine?.character === script.myCharacter
    ) {
      textToSpeak = getLastWords(currentLine.text, 5);
    }

    const speakWithBrowserFallback = () => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(textToSpeak);
      if (currentLine.type === 'dialogue') {
        const charObj = script.characters.find((c) => c.name === currentLine.character);
        if (charObj) {
          if (charObj.voiceURI) {
            const found = voices.find((v) => v.voiceURI === charObj.voiceURI);
            if (found) utter.voice = found;
          }
          utter.pitch = charObj.pitch;
          utter.rate = charObj.rate;
        }
      } else {
        utter.pitch = 0.92;
        utter.rate = 0.95;
      }
      utter.onend = advanceToNext;
      window.speechSynthesis.speak(utter);
    };

    const charObj =
      currentLine.type === 'dialogue'
        ? script.characters.find((c) => c.name === currentLine.character)
        : null;

    if (charObj?.useKokoro && kokoroStatus === 'ready' && isKokoroReady()) {
      speakWithKokoro(textToSpeak, charObj.kokoroVoice || 'af_heart', charObj.rate || 1.0)
        .then(advanceToNext)
        .catch(() => {
          if (!cancelled) speakWithBrowserFallback();
        });
    } else {
      speakWithBrowserFallback();
    }

    return () => {
      cancelled = true;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isPlaying, currentIndex, currentLine, mode, isMyLine, autoAdvance, cueFocus, stageDirections, paceMultiplier, kokoroStatus]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleNextLine();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setIsRevealed((r) => !r);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handlePrevLine();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextLine, handlePrevLine]);

  return (
    <div className="pb-28 space-y-5">
      <RetroWindow title="REHEARSAL.EXE" barColor="bg-[#FFE08A]" icon={Play} bodyClassName="p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Role & Scene Selectors */}
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block font-mono font-bold text-[10px] uppercase tracking-wider text-[#6E5664] mb-1">
                My Character
              </label>
              <select
                value={script.myCharacter}
                onChange={(e) => onUpdateScript({ ...script, myCharacter: e.target.value })}
                className="px-3 py-1.5 rounded-xl bg-[#FFC2D4]/45 border-[2px] border-[#5B4250] text-[#4A3842] font-mono font-bold uppercase text-xs focus:outline-none"
              >
                {script.characters.map((ch) => (
                  <option key={ch.name} value={ch.name}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono font-bold text-[10px] uppercase tracking-wider text-[#6E5664] mb-1">
                Scene / Filter
              </label>
              <select
                value={selectedSceneId}
                onChange={(e) => setSelectedSceneId(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#FFFDF9] border-[2px] border-[#5B4250] text-[#4A3842] font-medium text-xs sm:text-sm focus:outline-none max-w-[260px]"
              >
                {script.scenes.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.title}
                  </option>
                ))}
                <option value="ALL">All Scenes</option>
                <option value="FLAGGED">★ Flagged Trouble Lines Only</option>
              </select>
            </div>
          </div>

          {/* Progressive Modes */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-[#F4EFF2] p-1 rounded-xl border-[2px] border-[#5B4250]">
              {[
                { id: 'read', label: 'Read', activeBg: 'bg-[#B5E2FA]' },
                { id: 'prompted', label: 'Prompt', activeBg: 'bg-[#FFE08A]' },
                { id: 'blind', label: 'Blind', activeBg: 'bg-[#FFC2D4]' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setMode(m.id);
                    setIsRevealed(false);
                  }}
                  className={`px-3 py-1 rounded-lg font-mono font-bold text-xs uppercase transition-all cursor-pointer ${
                    mode === m.id
                      ? `${m.activeBg} text-[#4A3842] border-[2px] border-[#5B4250] shadow-[1px_1px_0px_#5B4250]`
                      : 'text-[#6E5664] border-[2px] border-transparent hover:text-[#4A3842]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <RetroButton
              onClick={() => setAutoAdvance((a) => !a)}
              color={autoAdvance ? 'bg-[#B8F2E6]' : 'bg-[#FFFDF9]'}
              className="px-3 py-1.5 text-[11px]"
              title="Toggle between Auto-Continue and Manual Done button"
            >
              <span>{autoAdvance ? 'Auto-Next: ON' : 'Manual: Done'}</span>
            </RetroButton>

            <RetroButton
              onClick={() => setShowSettingsDrawer((s) => !s)}
              color={showSettingsDrawer ? 'bg-[#C8C6FF]' : 'bg-[#FFFDF9]'}
              className="p-2"
              title="Rehearsal Settings"
            >
              <SlidersHorizontal className="w-4 h-4 stroke-[2.5]" />
            </RetroButton>
          </div>
        </div>

        {/* Collapsible Settings Drawer */}
        {showSettingsDrawer && (
          <div className="pt-4 border-t-[2px] border-dashed border-[#5B4250]/30 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FFF9FB] border-[2px] border-[#5B4250] cursor-pointer">
              <div>
                <div className="font-mono font-bold uppercase text-[#4A3842]">Cue-Line Focus</div>
                <div className="text-[#6E5664]">Last 5 words before yours</div>
              </div>
              <input
                type="checkbox"
                checked={cueFocus}
                onChange={(e) => setCueFocus(e.target.checked)}
                className="w-4 h-4 accent-[#5B4250]"
              />
            </label>

            <div className="p-2.5 rounded-xl bg-[#FFF9FB] border-[2px] border-[#5B4250] flex items-center justify-between gap-2">
              <span className="font-mono font-bold uppercase text-[#4A3842]">Directions</span>
              <select
                value={stageDirections}
                onChange={(e) => setStageDirections(e.target.value)}
                className="bg-[#FFFDF9] border-[2px] border-[#5B4250] text-[#4A3842] font-medium rounded-lg px-2 py-1 text-xs"
              >
                <option value="read">Show & Read</option>
                <option value="silent">Show Silent</option>
                <option value="hide">Hide</option>
              </select>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FFF9FB] border-[2px] border-[#5B4250] space-y-1">
              <div className="flex justify-between font-mono font-bold uppercase">
                <span className="text-[#4A3842]">Pause Pace</span>
                <span className="text-[#4A3842]">{paceMultiplier.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.8"
                max="1.5"
                step="0.1"
                value={paceMultiplier}
                onChange={(e) => setPaceMultiplier(parseFloat(e.target.value))}
                className="w-full accent-[#5B4250]"
              />
            </div>
          </div>
        )}
      </RetroWindow>

      {/* Script Lines Feed */}
      <div className="space-y-3">
        {activeLines.length === 0 ? (
          <RetroWindow title="NOTICE.EXE" barColor="bg-[#B5E2FA]" icon={Info}>
            <div className="py-8 text-center text-[#6E5664]">
              <Flag className="w-8 h-8 mx-auto mb-2 opacity-60" />
              <p className="text-sm font-medium">
                No lines match this filter. Tap the flag icon on any tricky line to drill it here!
              </p>
            </div>
          </RetroWindow>
        ) : (
          activeLines.map((ln, idx) => {
            const isActive = idx === currentIndex;
            const isUserTurn = ln.type === 'dialogue' && ln.character === script.myCharacter;
            const charObj = script.characters.find((c) => c.name === ln.character);
            const col = CHARACTER_COLORS[charObj?.colorIndex || 0];

            let displayText = ln.text;
            let isHidden = false;
            const isPastInPrompt = (mode === 'prompted' || mode === 'blind') && idx < currentIndex;
            if (isUserTurn && mode !== 'read' && !(isActive && isRevealed) && !isPastInPrompt) {
              if (mode === 'prompted') {
                displayText = makePromptHint(ln.text);
                isHidden = true;
              } else if (mode === 'blind') {
                displayText = 'Your line is hidden — say it aloud, then tap Peek or Done!';
                isHidden = true;
              }
            }

            if (ln.type === 'direction') {
              return (
                <div
                  key={ln.id}
                  ref={isActive ? activeLineRef : null}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setIsRevealed(false);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-sm italic cursor-pointer transition-all border-[2px] ${
                    isActive
                      ? 'bg-[#FFE08A]/60 text-[#4A3842] border-[#5B4250] shadow-[3px_3px_0px_#5B4250]'
                      : 'bg-[#FFFDF9]/75 text-[#7B6472] border-dashed border-[#5B4250]/40 hover:bg-[#FFFDF9]'
                  }`}
                >
                  {ln.text}
                </div>
              );
            }

            return (
              <div
                key={ln.id}
                ref={isActive ? activeLineRef : null}
                onClick={() => {
                  if (isActive && isUserTurn && (mode === 'prompted' || mode === 'blind')) {
                    setIsRevealed((r) => !r);
                  } else {
                    setCurrentIndex(idx);
                    setIsRevealed(isUserTurn && (mode === 'prompted' || mode === 'blind'));
                  }
                }}
                className={`rounded-2xl p-4 sm:p-5 border-[2.5px] border-[#5B4250] cursor-pointer transition-all ${
                  isActive
                    ? isUserTurn
                      ? 'bg-[#FFF0F6] shadow-[5px_5px_0px_#5B4250] -translate-y-0.5'
                      : 'bg-[#FFFDF9] shadow-[5px_5px_0px_#5B4250] -translate-y-0.5'
                    : 'bg-[#FFFDF9]/80 opacity-85 hover:opacity-100 shadow-[2px_2px_0px_#5B4250]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs uppercase border-[2px] ${col.bg} ${col.text} ${col.border}`}
                    >
                      {ln.character}
                    </span>
                    {isUserTurn && (
                      <span className="font-mono font-bold text-[10px] uppercase px-2 py-0.5 rounded-md bg-[#FFE08A] border-[2px] border-[#5B4250] text-[#4A3842]">
                        ★ You
                      </span>
                    )}
                    {isActive && isUserTurn && mode !== 'read' && pauseRemaining > 0 && (
                      <span className="flex items-center gap-1 font-mono font-bold text-xs text-[#4A3842] bg-[#FFE08A] border-[2px] border-[#5B4250] px-2 py-0.5 rounded-full">
                        <Clock className="w-3 h-3 stroke-[2.5]" /> {pauseRemaining}s
                      </span>
                    )}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFlag(ln.sceneId, ln.id);
                    }}
                    className={`p-1.5 rounded-lg border-[2px] transition-all cursor-pointer ${
                      ln.flagged
                        ? 'bg-[#FFE08A] border-[#5B4250] text-[#4A3842]'
                        : 'border-transparent text-[#9D8594] hover:border-[#5B4250] hover:bg-[#FFE08A]/50 hover:text-[#4A3842]'
                    }`}
                    title={ln.flagged ? 'Remove Trouble Flag' : 'Flag Trouble Line'}
                  >
                    <Flag className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>

                {/* High-contrast readable sans-serif for actual script dialogue */}
                <p
                  className={`text-base sm:text-lg font-medium leading-relaxed ${
                    isHidden ? 'text-[#7B6472] font-mono tracking-wide' : 'text-[#2D2128]'
                  }`}
                >
                  {displayText}
                </p>
              </div>
            );
          })
        )}
      </div>

      {/* Sticky Bottom Retro Transport Bar */}
      <div className="fixed bottom-3 left-3 right-3 z-30">
        <div className="max-w-3xl mx-auto rounded-2xl bg-[#FFFDF9] border-[3px] border-[#5B4250] shadow-[4px_4px_0px_#5B4250] px-3 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <RetroButton
              onClick={handlePrevLine}
              color="bg-[#C8C6FF]"
              hoverColor="hover:bg-[#b8b5ff]"
              className="px-3 py-2"
              title="Previous Cue (Shortcut: R)"
            >
              <SkipBack className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Prev (R)</span>
            </RetroButton>

            <RetroButton
              onClick={() => setIsRevealed((r) => !r)}
              disabled={!isMyLine || mode === 'read'}
              color="bg-[#FFE08A]"
              hoverColor="hover:bg-[#ffd564]"
              className="px-3 py-2"
              title="Peek / Hint (Shortcut: H)"
            >
              {isRevealed ? <EyeOff className="w-4 h-4 stroke-[2.5]" /> : <Eye className="w-4 h-4 stroke-[2.5]" />}
              <span className="hidden sm:inline">{isRevealed ? 'Hide' : 'Peek'} (H)</span>
            </RetroButton>
          </div>

          <RetroButton
            onClick={() => setIsPlaying((p) => !p)}
            disabled={activeLines.length === 0}
            color="bg-[#FFC2D4]"
            hoverColor="hover:bg-[#ffadc5]"
            className="px-5 sm:px-7 py-2.5 text-sm"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </RetroButton>

          <RetroButton
            onClick={handleNextLine}
            disabled={activeLines.length === 0}
            color="bg-[#B8F2E6]"
            hoverColor="hover:bg-[#9eead9]"
            className="px-4 py-2"
            title="Done / Next Line (Shortcut: Space)"
          >
            <span>Done</span>
            <SkipForward className="w-4 h-4 stroke-[2.5]" />
          </RetroButton>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PRIVACY & DATA MODAL
// ============================================================================

function PrivacyModal({
  consent,
  setConsent,
  kokoroStatus,
  onDeleteKokoroCache,
  onExportBackup,
  onWipeAll,
  onClose,
  scriptCount,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A3842]/45 backdrop-blur-[2px]">
      <RetroWindow
        title="PRIVACY_GUARD.EXE"
        barColor="bg-[#B8F2E6]"
        icon={ShieldCheck}
        onClose={onClose}
        className="w-full max-w-lg"
        bodyClassName="p-5 space-y-5 max-h-[80vh] overflow-y-auto text-sm"
      >
        {/* Plain-English Guarantee */}
        <div className="rounded-xl bg-[#E8FBF6] border-[2.5px] border-[#5B4250] p-4 space-y-2 text-[#4A3842]">
          <h3 className="font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
            <HardDrive className="w-4 h-4 stroke-[2.5]" />
            Zero-Knowledge Local Privacy Guarantee
          </h3>
          <ul className="space-y-1.5 text-xs text-[#4A3842] list-disc pl-4 leading-relaxed">
            <li><strong>Zero Cloud Transmission:</strong> Your scripts never leave this browser.</li>
            <li><strong>Zero Audio Recording:</strong> No voice clips or transcripts are saved or uploaded.</li>
            <li><strong>No Tracking:</strong> Zero analytics, zero cookies, zero user profiling.</li>
            <li><strong>Local Storage Only:</strong> {scriptCount} script(s) stored purely on this device.</li>
          </ul>
        </div>

        {/* Consent Preferences */}
        <div className="space-y-2.5">
          <h3 className="font-mono font-bold text-xs uppercase tracking-wider text-[#6E5664]">
            Local AI Consent Gates
          </h3>
          <label className="flex items-start gap-3 p-3 rounded-xl bg-[#F6F5FF] border-[2px] border-[#5B4250] cursor-pointer">
            <input
              type="checkbox"
              checked={consent.kokoroDownloadApproved}
              onChange={(e) =>
                setConsent((p) => ({ ...p, kokoroDownloadApproved: e.target.checked }))
              }
              className="mt-0.5 w-4 h-4 accent-[#5B4250]"
            />
            <span className="text-xs text-[#4A3842]">
              Allow opt-in download of local <strong>Kokoro-82M</strong> AI voices cached in-browser.
            </span>
          </label>
          <label className="flex items-start gap-3 p-3 rounded-xl bg-[#FFFBEF] border-[2px] border-[#5B4250] cursor-pointer">
            <input
              type="checkbox"
              checked={consent.whisperMicApproved}
              onChange={(e) =>
                setConsent((p) => ({ ...p, whisperMicApproved: e.target.checked }))
              }
              className="mt-0.5 w-4 h-4 accent-[#5B4250]"
            />
            <span className="text-xs text-[#4A3842]">
              Allow local-only microphone checks for <strong>Whisper</strong> Test Mode, discarded immediately in RAM.
            </span>
          </label>
        </div>

        {/* Delete Local AI Voice Pack */}
        <div className="rounded-xl bg-[#FFF9FB] border-[2px] border-[#5B4250] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="text-xs text-[#4A3842]">
            <div className="font-mono font-bold uppercase">Local AI Voice Pack Cache</div>
            <div className="text-[#6E5664]">
              {kokoroStatus === 'ready'
                ? 'Kokoro-82M is currently cached in this browser.'
                : 'No Kokoro-82M model cached right now.'}
            </div>
          </div>
          <RetroButton
            onClick={onDeleteKokoroCache}
            disabled={kokoroStatus !== 'ready'}
            color="bg-[#C8C6FF]"
            hoverColor="hover:bg-[#b8b5ff]"
            className="px-3 py-1.5 text-[11px] shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Delete Local AI Voice Pack</span>
          </RetroButton>
        </div>

        {/* Backup & Wipe */}
        <div className="pt-3 border-t-[2px] border-dashed border-[#5B4250]/30 flex flex-col sm:flex-row gap-3">
          <RetroButton
            onClick={onExportBackup}
            color="bg-[#FFE08A]"
            hoverColor="hover:bg-[#ffd564]"
            className="flex-1 py-2.5"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            <span>Export JSON</span>
          </RetroButton>
          <RetroButton
            onClick={onWipeAll}
            color="bg-[#FFC2D4]"
            hoverColor="hover:bg-[#ffadc5]"
            className="flex-1 py-2.5"
          >
            <Trash2 className="w-4 h-4 stroke-[2.5]" />
            <span>Wipe All Data</span>
          </RetroButton>
        </div>
      </RetroWindow>
    </div>
  );
}

// ============================================================================
// PHASE 2: KOKORO-82M CONSENT GATE POPUP
// ============================================================================

function KokoroConsentModal({ onApprove, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A3842]/45 backdrop-blur-[2px]">
      <RetroWindow
        title="AI_VOICE_PACK.EXE · CONSENT"
        barColor="bg-[#C8C6FF]"
        icon={Cpu}
        onClose={onClose}
        className="w-full max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FFE08A] border-[2.5px] border-[#5B4250] flex items-center justify-center shrink-0">
              <Cpu className="w-6 h-6 text-[#4A3842] stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-[#4A3842]">
                Download Kokoro-82M Locally?
              </h3>
              <p className="text-xs text-[#6E5664] mt-1 leading-relaxed">
                This downloads the open-source Kokoro-82M English voice model (~92 MB quantized WASM / ~326 MB WebGPU) into your browser cache.
              </p>
            </div>
          </div>

          <ul className="rounded-xl bg-[#E8FBF6] border-[2px] border-[#5B4250] p-3.5 space-y-1.5 text-xs text-[#4A3842] list-disc pl-6">
            <li><strong>100% Local Execution:</strong> Runs inside your browser via WebGPU/WASM.</li>
            <li><strong>Zero Cloud Transmission:</strong> Script text is never sent to any server.</li>
            <li><strong>Ephemeral RAM Audio:</strong> Generated voice clips play in memory and are immediately discarded.</li>
            <li><strong>Removable Anytime:</strong> Delete the cached pack in <code className="font-mono font-bold">PRIVACY_GUARD.EXE</code>.</li>
          </ul>

          <div className="flex justify-end gap-2.5 pt-1">
            <RetroButton onClick={onClose} color="bg-[#FFFDF9]" className="px-4 py-2">
              Cancel
            </RetroButton>
            <RetroButton
              onClick={onApprove}
              color="bg-[#B8F2E6]"
              hoverColor="hover:bg-[#9eead9]"
              className="px-4 py-2"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              <span>Approve &amp; Download</span>
            </RetroButton>
          </div>
        </div>
      </RetroWindow>
    </div>
  );
}