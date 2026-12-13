"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  Upload,
  Scissors,
  Volume2,
  Music,
  Captions,
  Sparkles,
  Sliders,
  Layers,
  Maximize2,
  Download,
  Undo2,
  Trash2,
  Plus,
  FlipHorizontal,
  FlipVertical,
  Wand2,
  PanelLeftClose,
  PanelLeftOpen,
  Film,
  Gauge,
  ArrowLeftRight,
  Image as ImageIcon,
  X,
  FolderOpen,
  ChevronRight,
  Type,
  Eye,
  EyeOff,
  SplitSquareHorizontal,
  Save,
  Blend,
  Crop,
  Zap,
} from "lucide-react";

/* ----------------------------- Types & Presets ----------------------------- */

type AspectPreset = {
  id: string;
  label: string;
  ratioLabel: string;
  platform: string;
  width: number;
  height: number;
};

const ASPECT_PRESETS: AspectPreset[] = [
  { id: "16:9", label: "16:9", ratioLabel: "16:9", platform: "YouTube / Widescreen", width: 1920, height: 1080 },
  { id: "9:16", label: "9:16", ratioLabel: "9:16", platform: "Reels / TikTok / Shorts", width: 1080, height: 1920 },
  { id: "1:1", label: "1:1", ratioLabel: "1:1", platform: "Instagram Square", width: 1080, height: 1080 },
  { id: "4:5", label: "4:5", ratioLabel: "4:5", platform: "Instagram Portrait", width: 1080, height: 1350 },
  { id: "1.91:1", label: "1.91:1", ratioLabel: "1.91:1", platform: "Facebook / LinkedIn", width: 1200, height: 628 },
  { id: "original", label: "Original", ratioLabel: "Auto", platform: "Original Video Size", width: 1280, height: 720 },
];

type LutPreset = {
  id: string;
  name: string;
  filter: string;
  accent: string;
};

const LUT_PRESETS: LutPreset[] = [
  { id: "none", name: "Original", filter: "none", accent: "from-zinc-500 to-zinc-700" },
  { id: "teal-orange", name: "Teal & Orange", filter: "contrast(1.12) saturate(1.22) sepia(0.14) hue-rotate(-8deg)", accent: "from-teal-500 to-orange-500" },
  { id: "noir", name: "Moody Noir", filter: "grayscale(1) contrast(1.32) brightness(0.92)", accent: "from-zinc-800 to-black" },
  { id: "vintage", name: "Warm Vintage", filter: "sepia(0.32) contrast(1.06) brightness(1.04) saturate(0.9)", accent: "from-amber-600 to-stone-700" },
  { id: "vibrant", name: "Vibrant Pop", filter: "saturate(1.45) contrast(1.1) brightness(1.03)", accent: "from-pink-500 to-violet-500" },
  { id: "fuji", name: "Fuji Film", filter: "contrast(1.08) saturate(1.18) hue-rotate(6deg) brightness(1.02)", accent: "from-emerald-500 to-cyan-600" },
  { id: "golden", name: "Golden Hour", filter: "sepia(0.22) saturate(1.3) brightness(1.06) hue-rotate(-10deg)", accent: "from-yellow-500 to-orange-600" },
  { id: "crisp", name: "Crisp Studio", filter: "contrast(1.16) brightness(1.05) saturate(1.08)", accent: "from-sky-400 to-blue-600" },
];

type SubtitleEffect = "minimal" | "bold-pop" | "neon" | "karaoke" | "cinematic" | "boxed";
type TextEffect = "none" | "shadow" | "neon" | "glass" | "outline";
type TextAnimation = "none" | "fade" | "slide-up" | "zoom" | "float";
type ClipTransition = "none" | "fade" | "dissolve" | "slide" | "zoom" | "flash";

const TRANSITION_PRESETS: { id: ClipTransition; label: string; desc: string }[] = [
  { id: "fade", label: "Fade", desc: "Smooth fade through black" },
  { id: "dissolve", label: "Cross Dissolve", desc: "Soft blend between clips" },
  { id: "slide", label: "Slide Left", desc: "Dynamic horizontal slide" },
  { id: "zoom", label: "Zoom Blur", desc: "Punchy zoom transition" },
  { id: "flash", label: "Flash", desc: "Bright camera flash cut" },
];

const SFX_PRESETS = [
  { id: "whoosh", name: "Whoosh Transition", dur: 1.5 },
  { id: "pop", name: "UI Pop", dur: 1.0 },
  { id: "boom", name: "Cinematic Boom", dur: 2.2 },
  { id: "chime", name: "Sparkle Chime", dur: 1.8 },
  { id: "click", name: "Camera Shutter", dur: 0.8 },
];

type SubtitleItem = {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
};

type TextOverlay = {
  id: string;
  text: string;
  x: number;
  y: number;
  size: number;
  color: string;
  effect: TextEffect;
  animation: TextAnimation;
  visible: boolean;
  startSec: number;
  endSec: number;
  trackId: string;
};

type ImageOverlay = {
  id: string;
  name: string;
  url: string;
  x: number;
  y: number;
  width: number;
  opacity: number;
  visible: boolean;
  startSec: number;
  endSec: number;
  trackId: string;
};

type VideoClipSegment = {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
  sourceStartSec: number;
  sourceEndSec: number;
  transitionAfter: ClipTransition;
  trackId: string;
};

type AudioClipSegment = {
  id: string;
  name: string;
  kind: "original" | "bgm" | "sfx";
  url?: string;
  startSec: number;
  endSec: number;
  sourceStartSec: number;
  sourceEndSec: number;
  volume: number;
  muted: boolean;
  trackId: string;
};

type ExtraTrack = {
  id: string;
  name: string;
};

type SelectedTimelineItem = {
  kind: "video" | "original" | "bgm" | "sfx" | "subtitle" | "image" | "text";
  id: string;
} | null;

type SelectedGap = {
  track: "video" | "original-audio" | "bgm";
  startSec: number;
  endSec: number;
} | null;

type VideoProjectItem = {
  id: string;
  title: string;
  aspect: string;
  updatedAt: string;
};

type EditorTab = "size" | "text" | "transitions" | "layers" | "motion" | "subtitles" | "audio" | "background" | "color";

type EditorState = {
  aspectId: string;
  fitMode: "cover" | "contain";
  scale: number;
  posX: number;
  posY: number;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  speed: number;
  isReversed: boolean;
  bgRemoved: boolean;
  bgFeather: number;
  customBgType: "color" | "gradient" | "image";
  customBgColor: string;
  customBgGradient: string;
  customBgImage: string | null;
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  vignette: number;
  blur: number;
  activeLutId: string;
  customLutName: string | null;
  subtitleEffect: SubtitleEffect;
  subtitleColor: string;
  subtitleSize: number;
  subtitlePosition: "top" | "middle" | "bottom";
  subtitlesEnabled: boolean;
};

type EditorSnapshot = {
  state: EditorState;
  clips: VideoClipSegment[];
  originalAudioClips: AudioClipSegment[];
  bgmClips: AudioClipSegment[];
  sfxClips: AudioClipSegment[];
  textOverlays: TextOverlay[];
  imageOverlays: ImageOverlay[];
  subtitles: SubtitleItem[];
};

const INITIAL_STATE: EditorState = {
  aspectId: "16:9",
  fitMode: "cover",
  scale: 1,
  posX: 0,
  posY: 0,
  rotation: 0,
  flipH: false,
  flipV: false,
  speed: 1,
  isReversed: false,
  bgRemoved: false,
  bgFeather: 35,
  customBgType: "gradient",
  customBgColor: "#141414",
  customBgGradient: "linear-gradient(135deg, #1a1816 0%, #3b2618 50%, #0f172a 100%)",
  customBgImage: null,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  warmth: 0,
  vignette: 0,
  blur: 0,
  activeLutId: "none",
  customLutName: null,
  subtitleEffect: "bold-pop",
  subtitleColor: "#FFFFFF",
  subtitleSize: 20,
  subtitlePosition: "bottom",
  subtitlesEnabled: true,
};

const DEFAULT_PROJECTS: VideoProjectItem[] = [
  { id: "vp-1", title: "Artystry Brand Reel", aspect: "9:16", updatedAt: "2h ago" },
  { id: "vp-2", title: "Product Launch Promo", aspect: "16:9", updatedAt: "Yesterday" },
];

const GRADIENT_BG_PRESETS = [
  "linear-gradient(135deg, #1a1816 0%, #3b2618 50%, #0f172a 100%)",
  "linear-gradient(135deg, #09090b 0%, #1e1b4b 50%, #312e81 100%)",
  "linear-gradient(135deg, #042f2e 0%, #0f766e 50%, #134e4a 100%)",
  "linear-gradient(135deg, #450a0a 0%, #9a3412 50%, #1c1917 100%)",
];

function formatTime(sec: number): string {
  if (!isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function computeSecGaps(items: { startSec: number; endSec: number }[]): { startSec: number; endSec: number }[] {
  if (items.length === 0) return [];
  const sorted = [...items].sort((a, b) => a.startSec - b.startSec);
  const gaps: { startSec: number; endSec: number }[] = [];
  if (sorted[0].startSec > 0.15) gaps.push({ startSec: 0, endSec: sorted[0].startSec });
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i + 1].startSec - sorted[i].endSec > 0.15) {
      gaps.push({ startSec: sorted[i].endSec, endSec: sorted[i + 1].startSec });
    }
  }
  return gaps;
}

export default function VideoEditorWorkspace() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projects, setProjects] = useState<VideoProjectItem[]>(DEFAULT_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [projectTitle, setProjectTitle] = useState<string>("Untitled Video Project");

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoName, setVideoName] = useState<string>("No video loaded");
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 1280, h: 720 });
  const [baseVideoDur, setBaseVideoDur] = useState<number>(0);

  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<EditorTab>("size");
  const [state, setState] = useState<EditorState>(INITIAL_STATE);

  // Timeline Items
  const [clips, setClips] = useState<VideoClipSegment[]>([]);
  const [originalAudioClips, setOriginalAudioClips] = useState<AudioClipSegment[]>([]);
  const [bgmClips, setBgmClips] = useState<AudioClipSegment[]>([]);
  const [sfxClips, setSfxClips] = useState<AudioClipSegment[]>([]);
  const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([]);
  const [imageOverlays, setImageOverlays] = useState<ImageOverlay[]>([]);
  const [subtitles, setSubtitles] = useState<SubtitleItem[]>([]);

  // Extra Tracks (Video tracks added ABOVE Main Video; Audio tracks below Main Audio)
  const [extraVideoTracks, setExtraVideoTracks] = useState<ExtraTrack[]>([]);
  const [extraAudioTracks, setExtraAudioTracks] = useState<ExtraTrack[]>([]);

  // Unified Selection for Cut / Trim / Delete
  const [selectedItem, setSelectedItem] = useState<SelectedTimelineItem>(null);
  const [selectedGap, setSelectedGap] = useState<SelectedGap>(null);
  const [trimMode, setTrimMode] = useState(false);

  const [history, setHistory] = useState<EditorSnapshot[]>([]);
  const [audioPopoverId, setAudioPopoverId] = useState<string | null>(null);
  const [isGeneratingSubs, setIsGeneratingSubs] = useState(false);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<"MP4" | "MOV" | "WebM" | "GIF">("MP4");
  const [exportRes, setExportRes] = useState<"720p" | "1080p" | "4K">("1080p");
  const [exportFps, setExportFps] = useState<24 | 30 | 60>(30);
  const [isExporting, setIsExporting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const timelineTrackRef = useRef<HTMLDivElement | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);

  const [draggingClip, setDraggingClip] = useState<{
    kind: "video" | "original" | "bgm" | "sfx" | "image" | "text" | "subtitle";
    id: string;
    mode: "move" | "trim-left" | "trim-right";
    startClientX: number;
    origStartSec: number;
    origEndSec: number;
    origSrcStart?: number;
    origSrcEnd?: number;
  } | null>(null);

  const [draggingTarget, setDraggingTarget] = useState<{
    kind: "video" | "text" | "image";
    id?: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const sfxInputRef = useRef<HTMLInputElement | null>(null);
  const overlayImageInputRef = useRef<HTMLInputElement | null>(null);
  const bgImageInputRef = useRef<HTMLInputElement | null>(null);
  const lutInputRef = useRef<HTMLInputElement | null>(null);

  const totalDuration = React.useMemo(() => {
    const ends = [
      ...clips.map((c) => c.endSec),
      ...originalAudioClips.map((a) => a.endSec),
      ...bgmClips.map((b) => b.endSec),
      ...sfxClips.map((s) => s.endSec),
      ...subtitles.map((s) => s.endSec),
    ];
    if (ends.length === 0) return baseVideoDur || 0;
    return Math.max(0.5, ...ends);
  }, [clips, originalAudioClips, bgmClips, sfxClips, subtitles, baseVideoDur]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const pushSnapshot = useCallback(() => {
    setHistory((h) => [
      ...h.slice(-30),
      {
        state: { ...state },
        clips: clips.map((c) => ({ ...c })),
        originalAudioClips: originalAudioClips.map((a) => ({ ...a })),
        bgmClips: bgmClips.map((b) => ({ ...b })),
        sfxClips: sfxClips.map((s) => ({ ...s })),
        textOverlays: textOverlays.map((t) => ({ ...t })),
        imageOverlays: imageOverlays.map((i) => ({ ...i })),
        subtitles: subtitles.map((s) => ({ ...s })),
      },
    ]);
  }, [state, clips, originalAudioClips, bgmClips, sfxClips, textOverlays, imageOverlays, subtitles]);

  const updateState = useCallback(
    (updater: Partial<EditorState> | ((prev: EditorState) => EditorState)) => {
      pushSnapshot();
      setState((prev) => (typeof updater === "function" ? updater(prev) : { ...prev, ...updater }));
    },
    [pushSnapshot]
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setState(prev.state);
      setClips(prev.clips);
      setOriginalAudioClips(prev.originalAudioClips);
      setBgmClips(prev.bgmClips);
      setSfxClips(prev.sfxClips);
      setTextOverlays(prev.textOverlays);
      setImageOverlays(prev.imageOverlays);
      setSubtitles(prev.subtitles);
      setSelectedGap(null);
      showToast("Undid last action");
      return h.slice(0, -1);
    });
  }, [showToast]);

  const togglePlay = useCallback(() => {
    if (!videoUrl && bgmClips.length === 0 && sfxClips.length === 0) return;
    if (!isPlaying && totalDuration > 0 && currentTime >= totalDuration - 0.05) {
      setCurrentTime(0);
    }
    setIsPlaying((p) => !p);
  }, [videoUrl, bgmClips.length, sfxClips.length, isPlaying, totalDuration, currentTime]);

  const handleRemoveGap = useCallback(
    (gap: NonNullable<SelectedGap>) => {
      pushSnapshot();
      const gapWidth = gap.endSec - gap.startSec;
      if (gap.track === "video") {
        setClips((prev) =>
          prev.map((c) =>
            c.startSec >= gap.endSec - 0.05
              ? { ...c, startSec: Math.max(0, c.startSec - gapWidth), endSec: Math.max(0.2, c.endSec - gapWidth) }
              : c
          )
        );
      } else if (gap.track === "original-audio") {
        setOriginalAudioClips((prev) =>
          prev.map((a) =>
            a.startSec >= gap.endSec - 0.05
              ? { ...a, startSec: Math.max(0, a.startSec - gapWidth), endSec: Math.max(0.2, a.endSec - gapWidth) }
              : a
          )
        );
      } else {
        setBgmClips((prev) =>
          prev.map((b) =>
            b.startSec >= gap.endSec - 0.05
              ? { ...b, startSec: Math.max(0, b.startSec - gapWidth), endSec: Math.max(0.2, b.endSec - gapWidth) }
              : b
          )
        );
      }
      setSelectedGap(null);
      showToast("Gap removed");
    },
    [pushSnapshot, showToast]
  );

  // Universal Delete for ANY Selected Timeline Element or Gap
  const handleDeleteSelected = useCallback(() => {
    if (selectedGap) {
      handleRemoveGap(selectedGap);
      return;
    }
    if (!selectedItem) return;
    pushSnapshot();
    const { kind, id } = selectedItem;
    if (kind === "video") {
      setClips((prev) => {
        const rem = prev.filter((c) => c.id !== id);
        if (rem.length === 0) {
          setVideoUrl(null);
          setVideoName("No video loaded");
        }
        return rem;
      });
    } else if (kind === "original") {
      setOriginalAudioClips((prev) => prev.filter((a) => a.id !== id));
    } else if (kind === "bgm") {
      setBgmClips((prev) => prev.filter((b) => b.id !== id));
    } else if (kind === "sfx") {
      setSfxClips((prev) => prev.filter((s) => s.id !== id));
    } else if (kind === "subtitle") {
      setSubtitles((prev) => prev.filter((s) => s.id !== id));
    } else if (kind === "image") {
      setImageOverlays((prev) => prev.filter((i) => i.id !== id));
    } else if (kind === "text") {
      setTextOverlays((prev) => prev.filter((t) => t.id !== id));
    }
    setSelectedItem(null);
    showToast("Selected element deleted (Ctrl+Z to undo)");
  }, [selectedGap, selectedItem, handleRemoveGap, pushSnapshot, showToast]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedItem || selectedGap) {
          e.preventDefault();
          handleDeleteSelected();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePlay, handleUndo, selectedItem, selectedGap, handleDeleteSelected]);

  const activeVideoClip = clips.find((c) => currentTime >= c.startSec && currentTime <= c.endSec) || null;
  const activeOrigAudio = originalAudioClips.find((a) => currentTime >= a.startSec && currentTime <= a.endSec) || null;
  const activeBgmClip = bgmClips.find((b) => currentTime >= b.startSec && currentTime <= b.endSec) || null;
  const isInVideoGap = Boolean(videoUrl && clips.length > 0 && !activeVideoClip);

  // Playback Clock: Stops at End
  useEffect(() => {
    if (!isPlaying || totalDuration <= 0) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        const step = 0.05 * state.speed * (state.isReversed ? -1 : 1);
        const next = prev + step;
        if (!state.isReversed && next >= totalDuration) {
          setIsPlaying(false);
          return totalDuration;
        }
        if (state.isReversed && next <= 0) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
    }, 50);
    return () => clearInterval(interval);
  }, [isPlaying, totalDuration, state.speed, state.isReversed]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoUrl) return;
    vid.volume = activeOrigAudio && !activeOrigAudio.muted ? activeOrigAudio.volume / 100 : 0;
    if (!activeVideoClip) {
      vid.pause();
      return;
    }
    vid.playbackRate = state.speed;
    const span = Math.max(activeVideoClip.endSec - activeVideoClip.startSec, 0.05);
    const localProgress = (currentTime - activeVideoClip.startSec) / span;
    const targetSrcTime =
      activeVideoClip.sourceStartSec + localProgress * (activeVideoClip.sourceEndSec - activeVideoClip.sourceStartSec);
    if (Math.abs(vid.currentTime - targetSrcTime) > 0.2) {
      vid.currentTime = Math.max(0, Math.min(targetSrcTime, baseVideoDur || 100));
    }
    if (isPlaying && !state.isReversed) {
      if (vid.paused) vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [activeVideoClip, activeOrigAudio, currentTime, isPlaying, state.isReversed, state.speed, videoUrl, baseVideoDur]);

  useEffect(() => {
    const bgm = bgmRef.current;
    if (!bgm) return;
    if (!activeBgmClip || activeBgmClip.muted) {
      bgm.pause();
      bgm.volume = 0;
      return;
    }
    bgm.volume = activeBgmClip.volume / 100;
    if (isPlaying) {
      if (bgm.paused) bgm.play().catch(() => {});
    } else {
      bgm.pause();
    }
  }, [activeBgmClip, isPlaying]);

  // Preview Canvas Dragging
  useEffect(() => {
    if (!draggingTarget) return;
    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - draggingTarget.startX;
      const dy = e.clientY - draggingTarget.startY;
      if (draggingTarget.kind === "video") {
        setState((prev) => ({
          ...prev,
          posX: Math.round(draggingTarget.origX + dx),
          posY: Math.round(draggingTarget.origY + dy),
        }));
      } else if (draggingTarget.kind === "text" && draggingTarget.id) {
        setTextOverlays((prev) =>
          prev.map((t) =>
            t.id === draggingTarget.id ? { ...t, x: Math.round(draggingTarget.origX + dx), y: Math.round(draggingTarget.origY + dy) } : t
          )
        );
      } else if (draggingTarget.kind === "image" && draggingTarget.id) {
        setImageOverlays((prev) =>
          prev.map((img) =>
            img.id === draggingTarget.id ? { ...img, x: Math.round(draggingTarget.origX + dx), y: Math.round(draggingTarget.origY + dy) } : img
          )
        );
      }
    };
    const onUp = () => setDraggingTarget(null);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [draggingTarget]);

  // Timeline Dragging (Horizontal Move + Vertical Track Switching + Universal Left/Right Trim!)
  useEffect(() => {
    if (!draggingClip || !timelineTrackRef.current || totalDuration <= 0) return;
    const trackWidth = timelineTrackRef.current.getBoundingClientRect().width || 500;

    const findHoveredTrack = (clientY: number, group: "video" | "audio"): string | null => {
      const els = document.elementsFromPoint(draggingClip.startClientX, clientY);
      for (const el of els) {
        const tid = el.getAttribute("data-track-id");
        const tgroup = el.getAttribute("data-track-group");
        if (tid && tgroup === group) return tid;
      }
      return null;
    };

    const onMove = (e: PointerEvent) => {
      const deltaSec = ((e.clientX - draggingClip.startClientX) / trackWidth) * totalDuration;
      const span = draggingClip.origEndSec - draggingClip.origStartSec;

      if (draggingClip.mode === "move") {
        const nextStart = Math.max(0, Number((draggingClip.origStartSec + deltaSec).toFixed(2)));
        const nextEnd = Number((nextStart + span).toFixed(2));
        const isVideoSide = ["video", "image", "text"].includes(draggingClip.kind);
        const isAudioSide = ["original", "bgm", "sfx"].includes(draggingClip.kind);
        const hoveredVideoTrack = isVideoSide ? findHoveredTrack(e.clientY, "video") : null;
        const hoveredAudioTrack = isAudioSide ? findHoveredTrack(e.clientY, "audio") : null;

        if (draggingClip.kind === "video") {
          setClips((prev) =>
            prev.map((c) =>
              c.id === draggingClip.id
                ? { ...c, startSec: nextStart, endSec: nextEnd, trackId: hoveredVideoTrack || c.trackId }
                : c
            )
          );
        } else if (draggingClip.kind === "original") {
          setOriginalAudioClips((prev) =>
            prev.map((a) =>
              a.id === draggingClip.id
                ? { ...a, startSec: nextStart, endSec: nextEnd, trackId: hoveredAudioTrack || a.trackId }
                : a
            )
          );
        } else if (draggingClip.kind === "bgm") {
          setBgmClips((prev) =>
            prev.map((b) =>
              b.id === draggingClip.id
                ? { ...b, startSec: nextStart, endSec: nextEnd, trackId: hoveredAudioTrack || b.trackId }
                : b
            )
          );
        } else if (draggingClip.kind === "sfx") {
          setSfxClips((prev) =>
            prev.map((s) =>
              s.id === draggingClip.id
                ? { ...s, startSec: nextStart, endSec: nextEnd, trackId: hoveredAudioTrack || s.trackId }
                : s
            )
          );
        } else if (draggingClip.kind === "image") {
          setImageOverlays((prev) =>
            prev.map((i) =>
              i.id === draggingClip.id
                ? { ...i, startSec: nextStart, endSec: nextEnd, trackId: hoveredVideoTrack || i.trackId }
                : i
            )
          );
        } else if (draggingClip.kind === "text") {
          setTextOverlays((prev) =>
            prev.map((t) =>
              t.id === draggingClip.id
                ? { ...t, startSec: nextStart, endSec: nextEnd, trackId: hoveredVideoTrack || t.trackId }
                : t
            )
          );
        } else if (draggingClip.kind === "subtitle") {
          setSubtitles((prev) =>
            prev.map((s) => (s.id === draggingClip.id ? { ...s, startSec: nextStart, endSec: nextEnd } : s))
          );
        }
      } else if (draggingClip.mode === "trim-left") {
        const nextStart = Math.max(0, Math.min(draggingClip.origEndSec - 0.3, Number((draggingClip.origStartSec + deltaSec).toFixed(2))));
        const trimmedDelta = nextStart - draggingClip.origStartSec;
        if (draggingClip.kind === "video") {
          const nextSrcStart = Math.max(0, (draggingClip.origSrcStart || 0) + trimmedDelta);
          setClips((prev) =>
            prev.map((c) => (c.id === draggingClip.id ? { ...c, startSec: nextStart, sourceStartSec: nextSrcStart } : c))
          );
          setCurrentTime(nextStart);
          if (videoRef.current) videoRef.current.currentTime = nextSrcStart;
        } else if (draggingClip.kind === "original") {
          setOriginalAudioClips((prev) => prev.map((a) => (a.id === draggingClip.id ? { ...a, startSec: nextStart } : a)));
        } else if (draggingClip.kind === "bgm") {
          setBgmClips((prev) => prev.map((b) => (b.id === draggingClip.id ? { ...b, startSec: nextStart } : b)));
        } else if (draggingClip.kind === "sfx") {
          setSfxClips((prev) => prev.map((s) => (s.id === draggingClip.id ? { ...s, startSec: nextStart } : s)));
        } else if (draggingClip.kind === "subtitle") {
          setSubtitles((prev) => prev.map((s) => (s.id === draggingClip.id ? { ...s, startSec: nextStart } : s)));
        } else if (draggingClip.kind === "image") {
          setImageOverlays((prev) => prev.map((i) => (i.id === draggingClip.id ? { ...i, startSec: nextStart } : i)));
        } else if (draggingClip.kind === "text") {
          setTextOverlays((prev) => prev.map((t) => (t.id === draggingClip.id ? { ...t, startSec: nextStart } : t)));
        }
      } else if (draggingClip.mode === "trim-right") {
        const nextEnd = Math.max(draggingClip.origStartSec + 0.3, Number((draggingClip.origEndSec + deltaSec).toFixed(2)));
        const trimmedDelta = nextEnd - draggingClip.origEndSec;
        if (draggingClip.kind === "video") {
          const nextSrcEnd = Math.max((draggingClip.origSrcStart || 0) + 0.3, (draggingClip.origSrcEnd || span) + trimmedDelta);
          setClips((prev) =>
            prev.map((c) => (c.id === draggingClip.id ? { ...c, endSec: nextEnd, sourceEndSec: nextSrcEnd } : c))
          );
          setCurrentTime(nextEnd);
          if (videoRef.current) videoRef.current.currentTime = nextSrcEnd;
        } else if (draggingClip.kind === "original") {
          setOriginalAudioClips((prev) => prev.map((a) => (a.id === draggingClip.id ? { ...a, endSec: nextEnd } : a)));
        } else if (draggingClip.kind === "bgm") {
          setBgmClips((prev) => prev.map((b) => (b.id === draggingClip.id ? { ...b, endSec: nextEnd } : b)));
        } else if (draggingClip.kind === "sfx") {
          setSfxClips((prev) => prev.map((s) => (s.id === draggingClip.id ? { ...s, endSec: nextEnd } : s)));
        } else if (draggingClip.kind === "subtitle") {
          setSubtitles((prev) => prev.map((s) => (s.id === draggingClip.id ? { ...s, endSec: nextEnd } : s)));
        } else if (draggingClip.kind === "image") {
          setImageOverlays((prev) => prev.map((i) => (i.id === draggingClip.id ? { ...i, endSec: nextEnd } : i)));
        } else if (draggingClip.kind === "text") {
          setTextOverlays((prev) => prev.map((t) => (t.id === draggingClip.id ? { ...t, endSec: nextEnd } : t)));
        }
      }
    };
    const onUp = () => setDraggingClip(null);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [draggingClip, totalDuration]);

  const scrubFromPointer = useCallback(
    (clientX: number) => {
      if (!timelineTrackRef.current || totalDuration <= 0) return;
      const rect = timelineTrackRef.current.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      setCurrentTime(pct * totalDuration);
    },
    [totalDuration]
  );

  useEffect(() => {
    if (!isScrubbing) return;
    const onMove = (e: PointerEvent) => scrubFromPointer(e.clientX);
    const onUp = () => setIsScrubbing(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [isScrubbing, scrubFromPointer]);

  const handleUploadVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setVideoName(file.name);
    setProjectTitle(file.name.replace(/\.[^/.]+$/, ""));
    setIsPlaying(false);
    setCurrentTime(0);
    setBaseVideoDur(15);

    const initVideoClip: VideoClipSegment = {
      id: `clip-${Date.now()}`,
      label: file.name,
      startSec: 0,
      endSec: 15,
      sourceStartSec: 0,
      sourceEndSec: 15,
      transitionAfter: "none",
      trackId: "main-video",
    };
    const initAudioClip: AudioClipSegment = {
      id: `orig-aud-${Date.now()}`,
      name: `Audio: ${file.name}`,
      kind: "original",
      startSec: 0,
      endSec: 15,
      sourceStartSec: 0,
      sourceEndSec: 15,
      volume: 100,
      muted: false,
      trackId: "orig-audio",
    };
    setClips([initVideoClip]);
    setOriginalAudioClips([initAudioClip]);
    setSelectedItem({ kind: "video", id: initVideoClip.id });
    setHistory([]);
    showToast(`Loaded "${file.name}"`);
    e.target.value = "";
  };

  const handleUploadAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    pushSnapshot();
    const url = URL.createObjectURL(file);
    const dur = totalDuration || 12;
    const newBgm: AudioClipSegment = {
      id: `bgm-${Date.now()}`,
      name: file.name,
      kind: "bgm",
      url,
      startSec: 0,
      endSec: dur,
      sourceStartSec: 0,
      sourceEndSec: dur,
      volume: 70,
      muted: false,
      trackId: "bgm",
    };
    setBgmClips((prev) => [...prev, newBgm]);
    setSelectedItem({ kind: "bgm", id: newBgm.id });
    showToast(`Added BG Music "${file.name}"`);
    e.target.value = "";
  };

  const handleAddSfx = (name: string, dur: number, url?: string) => {
    pushSnapshot();
    const newSfx: AudioClipSegment = {
      id: `sfx-${Date.now()}`,
      name,
      kind: "sfx",
      url,
      startSec: Number(currentTime.toFixed(2)),
      endSec: Number((currentTime + dur).toFixed(2)),
      sourceStartSec: 0,
      sourceEndSec: dur,
      volume: 85,
      muted: false,
      trackId: "sfx-default",
    };
    setSfxClips((prev) => [...prev, newSfx]);
    setSelectedItem({ kind: "sfx", id: newSfx.id });
    showToast(`Added SFX "${name}" below Original Audio`);
  };

  const handleUploadOverlayImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    pushSnapshot();
    const url = URL.createObjectURL(file);
    const trackId = extraVideoTracks[0]?.id ?? "main-video";
    const dur = totalDuration || 10;
    const newImg: ImageOverlay = {
      id: `img-${Date.now()}`,
      name: file.name,
      url,
      x: 35,
      y: 35,
      width: 90,
      opacity: 100,
      visible: true,
      startSec: 0,
      endSec: dur,
      trackId,
    };
    setImageOverlays((prev) => [...prev, newImg]);
    setSelectedItem({ kind: "image", id: newImg.id });
    setActiveTab("text");
    showToast(`Added image "${file.name}"`);
    e.target.value = "";
  };

  const handleAddCustomText = () => {
    pushSnapshot();
    const dur = totalDuration || 10;
    const trackId = extraVideoTracks[0]?.id ?? "main-video";
    const newText: TextOverlay = {
      id: `txt-${Date.now()}`,
      text: "Your Custom Text",
      x: 40,
      y: 45,
      size: 20,
      color: "#FFFFFF",
      effect: "shadow",
      animation: "fade",
      visible: true,
      startSec: 0,
      endSec: dur,
      trackId,
    };
    setTextOverlays((prev) => [...prev, newText]);
    setSelectedItem({ kind: "text", id: newText.id });
    setActiveTab("text");
    showToast("Added custom text");
  };

  // Universal Cut / Split for ANY Selected Timeline Element!
  const handleSplitSelected = () => {
    if (!selectedItem) return;
    const { kind, id } = selectedItem;
    const canCut = (start: number, end: number) => currentTime > start + 0.25 && currentTime < end - 0.25;

    if (kind === "video") {
      const target = clips.find((c) => c.id === id);
      if (target && canCut(target.startSec, target.endSec)) {
        pushSnapshot();
        const r = (currentTime - target.startSec) / (target.endSec - target.startSec);
        const splitSrc = target.sourceStartSec + r * (target.sourceEndSec - target.sourceStartSec);
        const left: VideoClipSegment = { ...target, id: `${id}-a-${Date.now()}`, label: `${target.label} (1)`, endSec: Number(currentTime.toFixed(2)), sourceEndSec: splitSrc, transitionAfter: "fade" };
        const right: VideoClipSegment = { ...target, id: `${id}-b-${Date.now()}`, label: `${target.label} (2)`, startSec: Number(currentTime.toFixed(2)), sourceStartSec: splitSrc };
        setClips((prev) => prev.flatMap((c) => (c.id === id ? [left, right] : [c])));
        setSelectedItem({ kind: "video", id: right.id });
        showToast(`Cut video at ${formatTime(currentTime)}`);
        return;
      }
    } else if (kind === "original") {
      const target = originalAudioClips.find((a) => a.id === id);
      if (target && canCut(target.startSec, target.endSec)) {
        pushSnapshot();
        const left = { ...target, id: `${id}-a-${Date.now()}`, endSec: Number(currentTime.toFixed(2)) };
        const right = { ...target, id: `${id}-b-${Date.now()}`, startSec: Number(currentTime.toFixed(2)) };
        setOriginalAudioClips((prev) => prev.flatMap((a) => (a.id === id ? [left, right] : [a])));
        setSelectedItem({ kind: "original", id: right.id });
        showToast(`Cut original audio`);
        return;
      }
    } else if (kind === "bgm") {
      const target = bgmClips.find((b) => b.id === id);
      if (target && canCut(target.startSec, target.endSec)) {
        pushSnapshot();
        const left = { ...target, id: `${id}-a-${Date.now()}`, endSec: Number(currentTime.toFixed(2)) };
        const right = { ...target, id: `${id}-b-${Date.now()}`, startSec: Number(currentTime.toFixed(2)) };
        setBgmClips((prev) => prev.flatMap((b) => (b.id === id ? [left, right] : [b])));
        setSelectedItem({ kind: "bgm", id: right.id });
        showToast(`Cut BG music`);
        return;
      }
    } else if (kind === "sfx") {
      const target = sfxClips.find((s) => s.id === id);
      if (target && canCut(target.startSec, target.endSec)) {
        pushSnapshot();
        const left = { ...target, id: `${id}-a-${Date.now()}`, endSec: Number(currentTime.toFixed(2)) };
        const right = { ...target, id: `${id}-b-${Date.now()}`, startSec: Number(currentTime.toFixed(2)) };
        setSfxClips((prev) => prev.flatMap((s) => (s.id === id ? [left, right] : [s])));
        setSelectedItem({ kind: "sfx", id: right.id });
        showToast(`Cut SFX`);
        return;
      }
    } else if (kind === "subtitle") {
      const target = subtitles.find((s) => s.id === id);
      if (target && canCut(target.startSec, target.endSec)) {
        pushSnapshot();
        const left = { ...target, id: `${id}-a-${Date.now()}`, endSec: Number(currentTime.toFixed(2)) };
        const right = { ...target, id: `${id}-b-${Date.now()}`, startSec: Number(currentTime.toFixed(2)) };
        setSubtitles((prev) => prev.flatMap((s) => (s.id === id ? [left, right] : [s])));
        setSelectedItem({ kind: "subtitle", id: right.id });
        showToast(`Cut subtitle`);
        return;
      }
    } else if (kind === "image") {
      const target = imageOverlays.find((i) => i.id === id);
      if (target && canCut(target.startSec, target.endSec)) {
        pushSnapshot();
        const left = { ...target, id: `${id}-a-${Date.now()}`, endSec: Number(currentTime.toFixed(2)) };
        const right = { ...target, id: `${id}-b-${Date.now()}`, startSec: Number(currentTime.toFixed(2)) };
        setImageOverlays((prev) => prev.flatMap((i) => (i.id === id ? [left, right] : [i])));
        setSelectedItem({ kind: "image", id: right.id });
        showToast(`Cut image layer`);
        return;
      }
    } else if (kind === "text") {
      const target = textOverlays.find((t) => t.id === id);
      if (target && canCut(target.startSec, target.endSec)) {
        pushSnapshot();
        const left = { ...target, id: `${id}-a-${Date.now()}`, endSec: Number(currentTime.toFixed(2)) };
        const right = { ...target, id: `${id}-b-${Date.now()}`, startSec: Number(currentTime.toFixed(2)) };
        setTextOverlays((prev) => prev.flatMap((t) => (t.id === id ? [left, right] : [t])));
        setSelectedItem({ kind: "text", id: right.id });
        showToast(`Cut text layer`);
        return;
      }
    }
    showToast("Move playhead inside the selected element to cut");
  };

  const handleAutoGenerateSubtitles = () => {
    if (!videoUrl) {
      showToast("Open a video first");
      return;
    }
    pushSnapshot();
    setIsGeneratingSubs(true);
    const dur = totalDuration || 12;
    setTimeout(() => {
      const seg = Math.max(dur / 4, 1.5);
      const gen: SubtitleItem[] = [
        { id: `s-${Date.now()}-1`, startSec: 0.2, endSec: Number((seg * 0.95).toFixed(1)), text: "Welcome to your creative vision." },
        { id: `s-${Date.now()}-2`, startSec: Number(seg.toFixed(1)), endSec: Number((seg * 1.95).toFixed(1)), text: "Designed with bold clarity and motion." },
        { id: `s-${Date.now()}-3`, startSec: Number((seg * 2).toFixed(1)), endSec: Number((seg * 2.95).toFixed(1)), text: "Every detail speaks your brand language." },
        { id: `s-${Date.now()}-4`, startSec: Number((seg * 3).toFixed(1)), endSec: Number(dur.toFixed(1)), text: "Create beyond the ordinary." },
      ];
      setSubtitles(gen);
      setSelectedItem({ kind: "subtitle", id: gen[0].id });
      updateState({ subtitlesEnabled: true });
      setIsGeneratingSubs(false);
      showToast("Subtitles added above video track");
    }, 800);
  };

  const activePreset = ASPECT_PRESETS.find((p) => p.id === state.aspectId) || ASPECT_PRESETS[0];
  const targetW = activePreset.id === "original" ? naturalSize.w : activePreset.width;
  const targetH = activePreset.id === "original" ? naturalSize.h : activePreset.height;
  const maxBox = 300;
  const ratio = targetW / targetH;
  const previewW = ratio >= 1 ? maxBox : Math.round(maxBox * ratio);
  const previewH = ratio >= 1 ? Math.round(maxBox / ratio) : maxBox;

  const selectedLut = LUT_PRESETS.find((l) => l.id === state.activeLutId);
  const lutFilter =
    state.activeLutId === "custom"
      ? "contrast(1.14) saturate(1.2) sepia(0.12)"
      : selectedLut && selectedLut.id !== "none"
      ? selectedLut.filter
      : "";

  const combinedFilter = [
    `brightness(${state.brightness}%)`,
    `contrast(${state.contrast}%)`,
    `saturate(${state.saturation}%)`,
    state.warmth !== 0 ? `sepia(${Math.abs(state.warmth) * 0.4}%) hue-rotate(${state.warmth > 0 ? -8 : 12}deg)` : "",
    state.blur > 0 ? `blur(${state.blur}px)` : "",
    lutFilter,
  ]
    .filter(Boolean)
    .join(" ");

  const activeSubtitle = state.subtitlesEnabled
    ? subtitles.find((s) => currentTime >= s.startSec && currentTime <= s.endSec)
    : undefined;

  const getSubtitleClass = (effect: SubtitleEffect) => {
    switch (effect) {
      case "bold-pop":
        return "font-extrabold uppercase tracking-wide drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]";
      case "neon":
        return "font-bold tracking-wider drop-shadow-[0_0_12px_rgba(45,212,191,0.95)]";
      case "karaoke":
        return "font-bold bg-amber-400 text-black px-3 py-1 rounded-lg shadow-lg";
      case "cinematic":
        return "font-serif tracking-[0.14em] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]";
      case "boxed":
        return "font-semibold bg-black/75 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/15";
      default:
        return "font-medium drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]";
    }
  };

  const getTextEffectClass = (eff: TextEffect) => {
    switch (eff) {
      case "shadow":
        return "drop-shadow-[0_4px_10px_rgba(0,0,0,0.95)]";
      case "neon":
        return "drop-shadow-[0_0_12px_rgba(45,212,191,0.95)]";
      case "glass":
        return "bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1 rounded-xl";
      case "outline":
        return "[text-shadow:_-1px_-1px_0_#000,_1px_-1px_0_#000,_-1px_1px_0_#000,_1px_1px_0_#000]";
      default:
        return "";
    }
  };

  const getTextAnimProps = (anim: TextAnimation) => {
    switch (anim) {
      case "fade":
        return { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.6 } };
      case "slide-up":
        return { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5 } };
      case "zoom":
        return { initial: { opacity: 0, scale: 0.6 }, animate: { opacity: 1, scale: 1 }, transition: { type: "spring" as const, stiffness: 260, damping: 18 } };
      case "float":
        return { animate: { y: [0, -6, 0] }, transition: { repeat: Infinity, duration: 2.4 } };
      default:
        return {};
    }
  };

  const toPct = (sec: number) => (totalDuration > 0 ? (sec / totalDuration) * 100 : 0);
  const playheadPct = toPct(currentTime);
  const videoGaps = computeSecGaps(clips.filter((c) => c.trackId === "main-video"));

  const selectedText = selectedItem?.kind === "text" ? textOverlays.find((t) => t.id === selectedItem.id) || null : null;
  const selectedImage = selectedItem?.kind === "image" ? imageOverlays.find((i) => i.id === selectedItem.id) || null : null;
  const selectedSubtitle = selectedItem?.kind === "subtitle" ? subtitles.find((s) => s.id === selectedItem.id) || null : null;

  // Helper to render Left/Right Trim Handles on ANY timeline element
  const renderTrimHandles = (
    kind: NonNullable<SelectedTimelineItem>["kind"],
    id: string,
    startSec: number,
    endSec: number,
    srcStart?: number,
    srcEnd?: number
  ) => {
    const isSel = selectedItem?.kind === kind && selectedItem?.id === id;
    if (!trimMode && !isSel) return null;
    return (
      <>
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
            pushSnapshot();
            setDraggingClip({
              kind,
              id,
              mode: "trim-left",
              startClientX: e.clientX,
              origStartSec: startSec,
              origEndSec: endSec,
              origSrcStart: srcStart,
              origSrcEnd: srcEnd,
            });
          }}
          className="absolute bottom-0 left-0 top-0 z-10 w-2 cursor-ew-resize rounded-l-lg bg-amber-400/85 hover:bg-amber-300"
          title="Drag to trim start"
        />
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
            pushSnapshot();
            setDraggingClip({
              kind,
              id,
              mode: "trim-right",
              startClientX: e.clientX,
              origStartSec: startSec,
              origEndSec: endSec,
              origSrcStart: srcStart,
              origSrcEnd: srcEnd,
            });
          }}
          className="absolute bottom-0 right-0 top-0 z-10 w-2 cursor-ew-resize rounded-r-lg bg-amber-400/85 hover:bg-amber-300"
          title="Drag to trim end"
        />
      </>
    );
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0c0a09] text-white selection:bg-teal-500/30">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-[480px] w-[480px] rounded-full bg-amber-900/15 blur-[140px]" />
        <div className="absolute -bottom-40 right-0 h-[520px] w-[520px] rounded-full bg-teal-900/15 blur-[150px]" />
      </div>

      {/* Hidden Inputs */}
      <input ref={videoInputRef} type="file" accept="video/*" className="hidden" onChange={handleUploadVideo} />
      <input ref={audioInputRef} type="file" accept="audio/*" className="hidden" onChange={handleUploadAudio} />
      <input
        ref={sfxInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          handleAddSfx(f.name, 2.0, URL.createObjectURL(f));
          e.target.value = "";
        }}
      />
      <input ref={overlayImageInputRef} type="file" accept="image/*" className="hidden" onChange={handleUploadOverlayImage} />
      <input
        ref={bgImageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          updateState({ customBgType: "image", customBgImage: URL.createObjectURL(f), bgRemoved: true });
          showToast("Custom background applied");
        }}
      />
      <input
        ref={lutInputRef}
        type="file"
        accept=".cube,.3dl"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          updateState({ customLutName: f.name, activeLutId: "custom" });
          showToast(`LUT "${f.name}" loaded`);
        }}
      />
      {bgmClips[0]?.url && <audio ref={bgmRef} src={bgmClips[0].url} loop />}

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-black/80 px-4 py-2 text-xs font-medium text-white backdrop-blur-xl shadow-2xl"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 flex min-h-screen pt-20">
        {/* Sidebar (Closed by Default) */}
        <aside
          className={`fixed bottom-0 left-0 top-20 z-30 border-r border-white/10 bg-black/60 backdrop-blur-2xl transition-all duration-300 md:static md:h-[calc(100vh-5rem)] ${
            sidebarOpen ? "w-[250px]" : "w-0 overflow-hidden border-r-0"
          }`}
        >
          <div className="flex h-full w-[250px] flex-col p-4">
            <div className="mb-4 flex items-center justify-between">
              <button
                onClick={() => videoInputRef.current?.click()}
                className="flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
              >
                <Plus className="h-3.5 w-3.5" /> New Video
              </button>
              <button onClick={() => setSidebarOpen(false)} className="ml-2 rounded-full border border-white/10 p-2 text-white/70">
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-white/40">Recent Video Projects</p>
            <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
              {projects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setActiveProjectId(p.id);
                    updateState({ aspectId: p.aspect });
                    showToast(`Selected "${p.title}"`);
                  }}
                  className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-xs ${
                    activeProjectId === p.id ? "border border-white/15 bg-white/10 text-white" : "text-white/65 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.title}</p>
                    <p className="text-[10px] text-white/40">
                      {p.aspect} • {p.updatedAt}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Studio */}
        <main className="flex flex-1 flex-col overflow-hidden px-4 pb-6 pt-2 md:px-6">
          {/* Top Bar */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 backdrop-blur-2xl">
            <div className="flex items-center gap-2.5">
              {!sidebarOpen && (
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="rounded-full border border-white/10 bg-white/[0.05] p-2 text-white/75 hover:bg-white/10"
                >
                  <PanelLeftOpen className="h-4 w-4" />
                </button>
              )}
              <Film className="h-4 w-4 text-teal-400" />
              <span className="font-serif text-base tracking-wide text-white">Video Studio</span>
              <span className="hidden rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[11px] text-white/60 sm:inline-block">
                {videoName}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => videoInputRef.current?.click()}
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/15"
              >
                <Upload className="h-3.5 w-3.5" /> Open Video
              </button>
              <button
                onClick={handleUndo}
                disabled={history.length === 0}
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/80 hover:bg-white/10 disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" /> Undo
              </button>
              <button
                onClick={() => setSaveModalOpen(true)}
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white/90 hover:bg-white/15"
              >
                <Save className="h-3.5 w-3.5 text-teal-400" /> Save
              </button>
              <button
                onClick={() => setExportModalOpen(true)}
                disabled={!videoUrl}
                className="flex items-center gap-1.5 rounded-full bg-teal-500 px-4 py-1.5 text-xs font-semibold text-black hover:bg-teal-400 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" /> Export
              </button>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left/Center: Animated Preview + Multi-Track Timeline */}
            <div className="flex flex-col gap-3 lg:col-span-8">
              <div className="relative flex min-h-[330px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-2xl">
                {!videoUrl ? (
                  <div className="flex flex-col items-center justify-center py-6 text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.05]">
                      <Film className="h-6 w-6 text-teal-400" />
                    </div>
                    <h2 className="font-serif text-xl text-white">Start Your Video Project</h2>
                    <p className="mt-1 max-w-xs text-xs text-white/55">
                      Open a video to edit, drag across tracks, trim any element, add SFX, transitions, and LUTs.
                    </p>
                    <button
                      onClick={() => videoInputRef.current?.click()}
                      className="mt-4 flex items-center gap-2 rounded-full bg-teal-500 px-5 py-2.5 text-xs font-semibold text-black hover:bg-teal-400"
                    >
                      <Upload className="h-4 w-4" /> Open Video
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mb-2 flex items-center gap-2 text-[11px] text-white/60">
                      <span className="rounded-full border border-white/10 bg-black/40 px-2.5 py-0.5">
                        {activePreset.label} • {targetW}×{targetH}
                      </span>
                      {trimMode && (
                        <span className="rounded-full border border-amber-400/50 bg-amber-500/20 px-2.5 py-0.5 text-amber-200">
                          Trim Mode: Drag Edges
                        </span>
                      )}
                    </div>

                    <motion.div
                      animate={{ width: previewW, height: previewH }}
                      transition={{ type: "spring", stiffness: 260, damping: 24 }}
                      style={{
                        background:
                          state.bgRemoved && !isInVideoGap
                            ? state.customBgType === "color"
                              ? state.customBgColor
                              : state.customBgType === "gradient"
                              ? state.customBgGradient
                              : state.customBgImage
                              ? `url(${state.customBgImage}) center/cover no-repeat`
                              : "#000"
                            : "#000",
                      }}
                      onPointerDown={(e) => {
                        setDraggingTarget({
                          kind: "video",
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: state.posX,
                          origY: state.posY,
                        });
                      }}
                      className="relative cursor-move overflow-hidden rounded-2xl border border-white/20 shadow-2xl select-none"
                    >
                      <video
                        ref={videoRef}
                        src={videoUrl}
                        playsInline
                        onLoadedMetadata={(e) => {
                          const v = e.currentTarget;
                          const vidDur = v.duration && isFinite(v.duration) ? v.duration : 15;
                          setBaseVideoDur(vidDur);
                          setClips((prev) =>
                            prev.map((c) => (c.endSec === 15 && c.sourceEndSec === 15 ? { ...c, endSec: vidDur, sourceEndSec: vidDur } : c))
                          );
                          setOriginalAudioClips((prev) =>
                            prev.map((a) => (a.endSec === 15 && a.sourceEndSec === 15 ? { ...a, endSec: vidDur, sourceEndSec: vidDur } : a))
                          );
                          if (v.videoWidth && v.videoHeight) setNaturalSize({ w: v.videoWidth, h: v.videoHeight });
                        }}
                        style={{
                          opacity: isInVideoGap ? 0 : 1,
                          transform: `translate(${state.posX}px, ${state.posY}px) scale(${state.scale}) rotate(${state.rotation}deg) scaleX(${
                            state.flipH ? -1 : 1
                          }) scaleY(${state.flipV ? -1 : 1})`,
                          filter: combinedFilter,
                          objectFit: state.fitMode,
                          maskImage: state.bgRemoved
                            ? `radial-gradient(ellipse 68% 82% at 50% 48%, black ${100 - state.bgFeather}%, transparent 100%)`
                            : undefined,
                          WebkitMaskImage: state.bgRemoved
                            ? `radial-gradient(ellipse 68% 82% at 50% 48%, black ${100 - state.bgFeather}%, transparent 100%)`
                            : undefined,
                        }}
                        className="h-full w-full"
                      />

                      {imageOverlays
                        .filter((img) => img.visible && currentTime >= img.startSec && currentTime <= img.endSec)
                        .map((img) => (
                          <img
                            key={img.id}
                            src={img.url}
                            alt={img.name}
                            draggable={false}
                            onDragStart={(e) => e.preventDefault()}
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              setSelectedItem({ kind: "image", id: img.id });
                              setActiveTab("text");
                              setDraggingTarget({
                                kind: "image",
                                id: img.id,
                                startX: e.clientX,
                                startY: e.clientY,
                                origX: img.x,
                                origY: img.y,
                              });
                            }}
                            style={{
                              left: `${img.x}px`,
                              top: `${img.y}px`,
                              width: `${img.width}px`,
                              opacity: img.opacity / 100,
                              touchAction: "none",
                            }}
                            className={`absolute z-10 cursor-grab rounded-md object-contain select-none ${
                              selectedImage?.id === img.id ? "ring-2 ring-teal-400" : ""
                            }`}
                          />
                        ))}

                      {textOverlays
                        .filter((t) => t.visible && currentTime >= t.startSec && currentTime <= t.endSec)
                        .map((t) => (
                          <motion.div
                            key={`${t.id}-${t.animation}`}
                            {...getTextAnimProps(t.animation)}
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              setSelectedItem({ kind: "text", id: t.id });
                              setActiveTab("text");
                              setDraggingTarget({
                                kind: "text",
                                id: t.id,
                                startX: e.clientX,
                                startY: e.clientY,
                                origX: t.x,
                                origY: t.y,
                              });
                            }}
                            style={{
                              left: `${t.x}px`,
                              top: `${t.y}px`,
                              fontSize: `${t.size}px`,
                              color: t.color,
                              touchAction: "none",
                            }}
                            className={`absolute z-10 cursor-grab font-bold leading-tight select-none ${getTextEffectClass(
                              t.effect
                            )} ${selectedText?.id === t.id ? "ring-1 ring-teal-400/70 rounded px-1" : ""}`}
                          >
                            {t.text}
                          </motion.div>
                        ))}

                      {state.vignette > 0 && (
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background: `radial-gradient(circle, transparent 45%, rgba(0,0,0,${state.vignette / 100}) 100%)`,
                          }}
                        />
                      )}

                      {activeSubtitle && !isInVideoGap && (
                        <div
                          className={`pointer-events-none absolute inset-x-3 z-10 flex justify-center text-center ${
                            state.subtitlePosition === "top"
                              ? "top-4"
                              : state.subtitlePosition === "middle"
                              ? "top-1/2 -translate-y-1/2"
                              : "bottom-4"
                          }`}
                        >
                          <span
                            style={{
                              color: state.subtitleEffect === "karaoke" ? "#000000" : state.subtitleColor,
                              fontSize: `${state.subtitleSize}px`,
                            }}
                            className={`max-w-[92%] leading-snug ${getSubtitleClass(state.subtitleEffect)}`}
                          >
                            {activeSubtitle.text}
                          </span>
                        </div>
                      )}
                    </motion.div>

                    <div className="mt-3 flex w-full max-w-md items-center gap-3">
                      <button
                        onClick={togglePlay}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
                      >
                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
                      </button>
                      <span className="w-10 text-right text-[11px] tabular-nums text-white/70">{formatTime(currentTime)}</span>
                      <input
                        type="range"
                        min={0}
                        max={totalDuration || 1}
                        step={0.05}
                        value={Math.min(currentTime, totalDuration || 1)}
                        onChange={(e) => setCurrentTime(Number(e.target.value))}
                        className="h-1.5 flex-1 cursor-pointer accent-teal-400"
                      />
                      <span className="w-10 text-[11px] tabular-nums text-white/50">{formatTime(totalDuration)}</span>
                    </div>
                  </>
                )}
              </div>

              {/* MULTI-TRACK TIMELINE */}
              <div className="relative rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-2xl">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-white/85">
                    <Scissors className="h-3.5 w-3.5 text-teal-400" />
                    <span>Timeline</span>
                    {selectedItem && (
                      <span className="rounded-full border border-teal-400/30 bg-teal-500/15 px-2 py-0.5 text-[10px] capitalize text-teal-200">
                        Selected: {selectedItem.kind}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      onClick={handleSplitSelected}
                      disabled={!selectedItem}
                      className="flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[11px] text-white hover:bg-white/15 disabled:opacity-35"
                    >
                      <SplitSquareHorizontal className="h-3 w-3" /> Cut / Split
                    </button>
                    <button
                      onClick={() => setTrimMode((t) => !t)}
                      disabled={!selectedItem}
                      className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] transition disabled:opacity-35 ${
                        trimMode
                          ? "border-amber-400 bg-amber-500/25 text-amber-100"
                          : "border-white/15 bg-white/[0.06] text-white/85 hover:bg-white/15"
                      }`}
                    >
                      <Crop className="h-3 w-3" /> {trimMode ? "Trim: ON" : "Trim"}
                    </button>
                    <button
                      onClick={handleDeleteSelected}
                      disabled={!selectedItem && !selectedGap}
                      className="flex items-center gap-1 rounded-full border border-red-400/25 bg-red-500/10 px-2.5 py-1 text-[11px] text-red-300 hover:bg-red-500/20 disabled:opacity-35"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>

                {/* Tracks Layout */}
                <div className="flex gap-3">
                  {/* Left Track Headers */}
                  <div className="flex w-24 shrink-0 flex-col gap-2 pt-6 text-[10px] font-medium text-white/60">
                    {subtitles.length > 0 && <div className="flex h-8 items-center text-violet-300">Subtitles</div>}

                    {/* Extra Video Tracks ABOVE Main Video */}
                    {extraVideoTracks.map((vt) => (
                      <div key={vt.id} className="flex h-8 items-center text-sky-300">
                        <span className="truncate">{vt.name}</span>
                      </div>
                    ))}

                    <div className="flex h-10 items-center justify-between">
                      <span>Main Video</span>
                      <button
                        onClick={() =>
                          setExtraVideoTracks((prev) => [
                            { id: `vtrack-${Date.now()}`, name: `Video ${prev.length + 2}` },
                            ...prev,
                          ])
                        }
                        className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[9px] text-teal-300 hover:bg-white/15"
                        title="Add Video Track Above"
                      >
                        +Track
                      </button>
                    </div>

                    <div className="flex h-9 items-center justify-between">
                      <span>Orig Audio</span>
                      <button
                        onClick={() =>
                          setExtraAudioTracks((prev) => [
                            ...prev,
                            { id: `atrack-${Date.now()}`, name: `Audio ${prev.length + 2}` },
                          ])
                        }
                        className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[9px] text-teal-300 hover:bg-white/15"
                        title="Add Audio Track Below"
                      >
                        +Track
                      </button>
                    </div>

                    {/* Sound Effects BELOW Main Original Audio */}
                    {sfxClips.length > 0 && <div className="flex h-8 items-center text-amber-300">Sound FX</div>}

                    {bgmClips.length > 0 && <div className="flex h-8 items-center text-teal-300">BG Music</div>}

                    {extraAudioTracks.map((at) => (
                      <div key={at.id} className="flex h-8 items-center text-emerald-300">
                        <span className="truncate">{at.name}</span>
                      </div>
                    ))}
                  </div>

                  {/* Right Scrubbable Tracks */}
                  <div ref={timelineTrackRef} className="relative flex-1 space-y-2 select-none">
                    {/* Time Ruler */}
                    <div
                      onPointerDown={(e) => {
                        setIsScrubbing(true);
                        scrubFromPointer(e.clientX);
                      }}
                      className="relative flex h-5 cursor-ew-resize items-center justify-between border-b border-white/10 px-1 text-[10px] tabular-nums text-white/45"
                    >
                      <span>00:00</span>
                      <span>{formatTime(totalDuration * 0.25)}</span>
                      <span>{formatTime(totalDuration * 0.5)}</span>
                      <span>{formatTime(totalDuration * 0.75)}</span>
                      <span>{formatTime(totalDuration)}</span>
                    </div>

                    {/* Playhead */}
                    {totalDuration > 0 && (videoUrl || bgmClips.length > 0 || sfxClips.length > 0) && (
                      <div
                        style={{ left: `${playheadPct}%` }}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          setIsScrubbing(true);
                        }}
                        className="absolute bottom-0 top-0 z-20 -ml-1.5 flex w-3 cursor-ew-resize flex-col items-center"
                      >
                        <div className="h-3 w-3 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.95)] ring-2 ring-black" />
                        <div className="w-0.5 flex-1 bg-teal-400" />
                      </div>
                    )}

                    {/* SUBTITLES TRACK (ABOVE ALL VIDEO TRACKS) */}
                    {subtitles.length > 0 && (
                      <div className="relative h-8 overflow-hidden rounded-xl border border-violet-400/20 bg-black/45">
                        {subtitles.map((sub) => {
                          const isSel = selectedItem?.kind === "subtitle" && selectedItem?.id === sub.id;
                          return (
                            <div
                              key={sub.id}
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                setSelectedItem({ kind: "subtitle", id: sub.id });
                                setActiveTab("subtitles");
                                pushSnapshot();
                                setDraggingClip({
                                  kind: "subtitle",
                                  id: sub.id,
                                  mode: "move",
                                  startClientX: e.clientX,
                                  origStartSec: sub.startSec,
                                  origEndSec: sub.endSec,
                                });
                              }}
                              style={{ left: `${toPct(sub.startSec)}%`, width: `${Math.max(toPct(sub.endSec - sub.startSec), 5)}%` }}
                              className={`absolute inset-y-1 cursor-grab truncate rounded-lg px-2.5 text-[10px] leading-5 ${
                                isSel ? "border-2 border-violet-300 bg-violet-500/45 text-white" : "border border-violet-400/40 bg-violet-500/25 text-violet-100"
                              }`}
                            >
                              {renderTrimHandles("subtitle", sub.id, sub.startSec, sub.endSec)}
                              <span className="pl-1">{sub.text}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* EXTRA VIDEO TRACKS ABOVE MAIN VIDEO */}
                    {extraVideoTracks.map((vt) => (
                      <div
                        key={vt.id}
                        data-track-id={vt.id}
                        data-track-group="video"
                        className="relative h-8 overflow-hidden rounded-xl border border-sky-400/20 bg-black/40"
                      >
                        {clips
                          .filter((c) => c.trackId === vt.id)
                          .map((clip) => (
                            <div
                              key={clip.id}
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                setSelectedItem({ kind: "video", id: clip.id });
                                pushSnapshot();
                                setDraggingClip({
                                  kind: "video",
                                  id: clip.id,
                                  mode: "move",
                                  startClientX: e.clientX,
                                  origStartSec: clip.startSec,
                                  origEndSec: clip.endSec,
                                });
                              }}
                              style={{ left: `${toPct(clip.startSec)}%`, width: `${Math.max(toPct(clip.endSec - clip.startSec), 4)}%` }}
                              className="absolute inset-y-1 flex cursor-grab items-center rounded-lg border border-teal-400/50 bg-teal-500/25 px-2 text-[10px]"
                            >
                              {renderTrimHandles("video", clip.id, clip.startSec, clip.endSec, clip.sourceStartSec, clip.sourceEndSec)}
                              <span className="truncate pl-1">{clip.label}</span>
                            </div>
                          ))}
                        {imageOverlays
                          .filter((img) => img.trackId === vt.id)
                          .map((img) => (
                            <div
                              key={img.id}
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                setSelectedItem({ kind: "image", id: img.id });
                                setActiveTab("text");
                                pushSnapshot();
                                setDraggingClip({
                                  kind: "image",
                                  id: img.id,
                                  mode: "move",
                                  startClientX: e.clientX,
                                  origStartSec: img.startSec,
                                  origEndSec: img.endSec,
                                });
                              }}
                              style={{ left: `${toPct(img.startSec)}%`, width: `${Math.max(toPct(img.endSec - img.startSec), 5)}%` }}
                              className="absolute inset-y-1 flex cursor-grab items-center rounded-lg border border-amber-400/40 bg-amber-500/20 px-2 text-[10px]"
                            >
                              {renderTrimHandles("image", img.id, img.startSec, img.endSec)}
                              <span className="truncate pl-1">{img.name}</span>
                            </div>
                          ))}
                        {textOverlays
                          .filter((t) => t.trackId === vt.id)
                          .map((t) => (
                            <div
                              key={t.id}
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                setSelectedItem({ kind: "text", id: t.id });
                                setActiveTab("text");
                                pushSnapshot();
                                setDraggingClip({
                                  kind: "text",
                                  id: t.id,
                                  mode: "move",
                                  startClientX: e.clientX,
                                  origStartSec: t.startSec,
                                  origEndSec: t.endSec,
                                });
                              }}
                              style={{ left: `${toPct(t.startSec)}%`, width: `${Math.max(toPct(t.endSec - t.startSec), 5)}%` }}
                              className="absolute inset-y-1 flex cursor-grab items-center rounded-lg border border-sky-400/40 bg-sky-500/20 px-2 text-[10px]"
                            >
                              {renderTrimHandles("text", t.id, t.startSec, t.endSec)}
                              <span className="truncate pl-1">T: {t.text}</span>
                            </div>
                          ))}
                      </div>
                    ))}

                    {/* MAIN VIDEO TRACK */}
                    <div
                      data-track-id="main-video"
                      data-track-group="video"
                      className="relative h-10 overflow-hidden rounded-xl border border-white/10 bg-black/45"
                    >
                      {videoGaps.map((gap, i) => (
                        <div
                          key={`vg-${i}`}
                          onClick={() => {
                            setSelectedGap({ track: "video", startSec: gap.startSec, endSec: gap.endSec });
                            setSelectedItem(null);
                          }}
                          style={{ left: `${toPct(gap.startSec)}%`, width: `${toPct(gap.endSec - gap.startSec)}%` }}
                          className="absolute inset-y-1 flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-white/20 text-[9px] text-white/40 hover:border-amber-400"
                        >
                          Gap
                        </div>
                      ))}

                      {clips
                        .filter((c) => c.trackId === "main-video")
                        .map((clip, idx, arr) => {
                          const isSel = selectedItem?.kind === "video" && selectedItem?.id === clip.id;
                          return (
                            <React.Fragment key={clip.id}>
                              <div
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  setSelectedItem({ kind: "video", id: clip.id });
                                  setSelectedGap(null);
                                  pushSnapshot();
                                  setDraggingClip({
                                    kind: "video",
                                    id: clip.id,
                                    mode: "move",
                                    startClientX: e.clientX,
                                    origStartSec: clip.startSec,
                                    origEndSec: clip.endSec,
                                  });
                                }}
                                style={{ left: `${toPct(clip.startSec)}%`, width: `${Math.max(toPct(clip.endSec - clip.startSec), 4)}%` }}
                                className={`absolute inset-y-1 flex cursor-grab items-center justify-between rounded-lg px-2.5 text-[11px] ${
                                  isSel ? "border-2 border-teal-400 bg-teal-500/25 text-white" : "border border-white/20 bg-white/10 text-white/80"
                                }`}
                              >
                                {renderTrimHandles("video", clip.id, clip.startSec, clip.endSec, clip.sourceStartSec, clip.sourceEndSec)}
                                <span className="truncate pl-1 font-medium">{clip.label}</span>
                              </div>
                              {idx < arr.length - 1 && (
                                <div
                                  onDragOver={(e) => e.preventDefault()}
                                  onDrop={(e) => {
                                    e.preventDefault();
                                    const tr = e.dataTransfer.getData("text/transition") as ClipTransition;
                                    if (tr) {
                                      pushSnapshot();
                                      setClips((prev) => prev.map((c) => (c.id === clip.id ? { ...c, transitionAfter: tr } : c)));
                                      showToast(`Applied "${tr}" transition`);
                                    }
                                  }}
                                  style={{ left: `${toPct(clip.endSec)}%` }}
                                  className="absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-md border border-amber-400/70 bg-black/90 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-amber-300"
                                >
                                  {clip.transitionAfter === "none" ? "+T" : clip.transitionAfter}
                                </div>
                              )}
                            </React.Fragment>
                          );
                        })}

                      {imageOverlays
                        .filter((img) => img.trackId === "main-video")
                        .map((img) => (
                          <div
                            key={img.id}
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              setSelectedItem({ kind: "image", id: img.id });
                              setActiveTab("text");
                              pushSnapshot();
                              setDraggingClip({
                                kind: "image",
                                id: img.id,
                                mode: "move",
                                startClientX: e.clientX,
                                origStartSec: img.startSec,
                                origEndSec: img.endSec,
                              });
                            }}
                            style={{ left: `${toPct(img.startSec)}%`, width: `${Math.max(toPct(img.endSec - img.startSec), 5)}%` }}
                            className="absolute inset-y-1 flex cursor-grab items-center rounded-lg border border-amber-400/50 bg-amber-500/25 px-2 text-[10px]"
                          >
                            {renderTrimHandles("image", img.id, img.startSec, img.endSec)}
                            <span className="truncate pl-1">🖼️ {img.name}</span>
                          </div>
                        ))}
                      {textOverlays
                        .filter((t) => t.trackId === "main-video")
                        .map((t) => (
                          <div
                            key={t.id}
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              setSelectedItem({ kind: "text", id: t.id });
                              setActiveTab("text");
                              pushSnapshot();
                              setDraggingClip({
                                kind: "text",
                                id: t.id,
                                mode: "move",
                                startClientX: e.clientX,
                                origStartSec: t.startSec,
                                origEndSec: t.endSec,
                              });
                            }}
                            style={{ left: `${toPct(t.startSec)}%`, width: `${Math.max(toPct(t.endSec - t.startSec), 5)}%` }}
                            className="absolute inset-y-1 flex cursor-grab items-center rounded-lg border border-sky-400/50 bg-sky-500/25 px-2 text-[10px]"
                          >
                            {renderTrimHandles("text", t.id, t.startSec, t.endSec)}
                            <span className="truncate pl-1">T: {t.text}</span>
                          </div>
                        ))}
                    </div>

                    {/* SEPARATE ORIGINAL AUDIO TRACK */}
                    <div
                      data-track-id="orig-audio"
                      data-track-group="audio"
                      className="relative h-9 overflow-hidden rounded-xl border border-white/10 bg-black/45"
                    >
                      {originalAudioClips
                        .filter((a) => a.trackId === "orig-audio")
                        .map((aud) => {
                          const isSel = selectedItem?.kind === "original" && selectedItem?.id === aud.id;
                          return (
                            <div
                              key={aud.id}
                              onClick={() => setAudioPopoverId(audioPopoverId === aud.id ? null : aud.id)}
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                setSelectedItem({ kind: "original", id: aud.id });
                                pushSnapshot();
                                setDraggingClip({
                                  kind: "original",
                                  id: aud.id,
                                  mode: "move",
                                  startClientX: e.clientX,
                                  origStartSec: aud.startSec,
                                  origEndSec: aud.endSec,
                                });
                              }}
                              style={{ left: `${toPct(aud.startSec)}%`, width: `${Math.max(toPct(aud.endSec - aud.startSec), 5)}%` }}
                              className={`absolute inset-y-1 flex cursor-grab items-center justify-between rounded-lg px-2.5 text-[10px] ${
                                isSel ? "border-2 border-amber-400 bg-amber-500/25 text-white" : "border border-amber-400/30 bg-amber-500/15 text-amber-100"
                              }`}
                            >
                              {renderTrimHandles("original", aud.id, aud.startSec, aud.endSec)}
                              <span className="truncate pl-1">♪ {aud.name}</span>
                              <span>{aud.muted ? "Muted" : `${aud.volume}%`}</span>
                            </div>
                          );
                        })}
                    </div>

                    {audioPopoverId && originalAudioClips.some((a) => a.id === audioPopoverId) && (
                      <div className="rounded-xl border border-white/15 bg-black/85 p-2.5 text-[11px]">
                        {(() => {
                          const target = originalAudioClips.find((a) => a.id === audioPopoverId)!;
                          return (
                            <div className="flex items-center gap-3">
                              <span className="text-white/80">Orig Audio ({target.muted ? 0 : target.volume}%)</span>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                value={target.muted ? 0 : target.volume}
                                onChange={(e) => {
                                  const v = Number(e.target.value);
                                  setOriginalAudioClips((prev) =>
                                    prev.map((a) => (a.id === target.id ? { ...a, volume: v, muted: v === 0 } : a))
                                  );
                                }}
                                className="flex-1 accent-amber-400"
                              />
                              <button onClick={() => setAudioPopoverId(null)} className="text-white/50 hover:text-white">
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {/* SOUND EFFECTS TRACK (BELOW MAIN AUDIO!) */}
                    {sfxClips.length > 0 && (
                      <div
                        data-track-id="sfx-default"
                        data-track-group="audio"
                        className="relative h-8 overflow-hidden rounded-xl border border-amber-400/20 bg-black/45"
                      >
                        {sfxClips
                          .filter((s) => s.trackId === "sfx-default")
                          .map((sfx) => {
                            const isSel = selectedItem?.kind === "sfx" && selectedItem?.id === sfx.id;
                            return (
                              <div
                                key={sfx.id}
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  setSelectedItem({ kind: "sfx", id: sfx.id });
                                  pushSnapshot();
                                  setDraggingClip({
                                    kind: "sfx",
                                    id: sfx.id,
                                    mode: "move",
                                    startClientX: e.clientX,
                                    origStartSec: sfx.startSec,
                                    origEndSec: sfx.endSec,
                                  });
                                }}
                                style={{ left: `${toPct(sfx.startSec)}%`, width: `${Math.max(toPct(sfx.endSec - sfx.startSec), 5)}%` }}
                                className={`absolute inset-y-1 flex cursor-grab items-center rounded-lg px-2 text-[10px] ${
                                  isSel ? "border-2 border-amber-300 bg-amber-500/35 text-white" : "border border-amber-400/50 bg-amber-500/20 text-amber-100"
                                }`}
                              >
                                {renderTrimHandles("sfx", sfx.id, sfx.startSec, sfx.endSec)}
                                <span className="truncate pl-1">⚡ {sfx.name}</span>
                              </div>
                            );
                          })}
                      </div>
                    )}

                    {/* BG MUSIC TRACK */}
                    {bgmClips.length > 0 && (
                      <div
                        data-track-id="bgm"
                        data-track-group="audio"
                        className="relative h-8 overflow-hidden rounded-xl border border-teal-400/20 bg-black/45"
                      >
                        {bgmClips
                          .filter((b) => b.trackId === "bgm")
                          .map((b) => {
                            const isSel = selectedItem?.kind === "bgm" && selectedItem?.id === b.id;
                            return (
                              <div
                                key={b.id}
                                onPointerDown={(e) => {
                                  e.stopPropagation();
                                  setSelectedItem({ kind: "bgm", id: b.id });
                                  pushSnapshot();
                                  setDraggingClip({
                                    kind: "bgm",
                                    id: b.id,
                                    mode: "move",
                                    startClientX: e.clientX,
                                    origStartSec: b.startSec,
                                    origEndSec: b.endSec,
                                  });
                                }}
                                style={{ left: `${toPct(b.startSec)}%`, width: `${Math.max(toPct(b.endSec - b.startSec), 5)}%` }}
                                className={`absolute inset-y-1 flex cursor-grab items-center justify-between rounded-lg px-2.5 text-[10px] ${
                                  isSel ? "border-2 border-teal-300 bg-teal-500/35 text-white" : "border border-teal-400/40 bg-teal-500/20"
                                }`}
                              >
                                {renderTrimHandles("bgm", b.id, b.startSec, b.endSec)}
                                <span className="truncate pl-1">♪ {b.name}</span>
                                <span>{b.volume}%</span>
                              </div>
                            );
                          })}
                      </div>
                    )}

                    {/* EXTRA AUDIO TRACKS */}
                    {extraAudioTracks.map((at) => (
                      <div
                        key={at.id}
                        data-track-id={at.id}
                        data-track-group="audio"
                        className="relative h-8 overflow-hidden rounded-xl border border-emerald-400/20 bg-black/40"
                      >
                        {[...originalAudioClips, ...sfxClips, ...bgmClips]
                          .filter((item) => item.trackId === at.id)
                          .map((item) => (
                            <div
                              key={item.id}
                              onPointerDown={(e) => {
                                e.stopPropagation();
                                setSelectedItem({ kind: item.kind, id: item.id });
                                pushSnapshot();
                                setDraggingClip({
                                  kind: item.kind,
                                  id: item.id,
                                  mode: "move",
                                  startClientX: e.clientX,
                                  origStartSec: item.startSec,
                                  origEndSec: item.endSec,
                                });
                              }}
                              style={{ left: `${toPct(item.startSec)}%`, width: `${Math.max(toPct(item.endSec - item.startSec), 5)}%` }}
                              className="absolute inset-y-1 flex cursor-grab items-center rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-2 text-[10px]"
                            >
                              {renderTrimHandles(item.kind, item.id, item.startSec, item.endSec)}
                              <span className="truncate pl-1">♪ {item.name}</span>
                            </div>
                          ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Inspector */}
            <div className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-2xl lg:col-span-4">
              <div className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-black/30 p-1.5">
                {[
                  { id: "size", label: "Sizes", icon: Maximize2 },
                  { id: "text", label: "Text/Img", icon: Type },
                  { id: "transitions", label: "Transitions", icon: Blend },
                  { id: "layers", label: "Layers", icon: Layers },
                  { id: "motion", label: "Motion", icon: Gauge },
                  { id: "subtitles", label: "Subtitles", icon: Captions },
                  { id: "audio", label: "Audio/SFX", icon: Music },
                  { id: "background", label: "BG Cut", icon: Wand2 },
                  { id: "color", label: "Color/LUT", icon: Sliders },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as EditorTab)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[10px] font-medium transition ${
                        active ? "border border-white/15 bg-white/15 text-white" : "text-white/55 hover:bg-white/[0.05]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto pr-1 text-xs">
                {activeTab === "transitions" && (
                  <div className="space-y-3">
                    <p className="font-medium text-white/90">Drag & Drop Transitions</p>
                    <p className="text-[11px] text-white/50">Drag any transition onto a cut (+T) on the timeline.</p>
                    <div className="space-y-2">
                      {TRANSITION_PRESETS.map((tr) => (
                        <div
                          key={tr.id}
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData("text/transition", tr.id)}
                          className="flex cursor-grab items-center justify-between rounded-xl border border-white/15 bg-black/35 p-3 hover:border-amber-400/50"
                        >
                          <div>
                            <p className="font-semibold text-white">{tr.label}</p>
                            <p className="text-[10px] text-white/50">{tr.desc}</p>
                          </div>
                          <Blend className="h-4 w-4 text-amber-300" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "layers" && (
                  <div className="space-y-4">
                    <div>
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-teal-300">Video Layers</p>
                      <div className="space-y-1.5">
                        {clips.map((c) => (
                          <div
                            key={c.id}
                            onClick={() => setSelectedItem({ kind: "video", id: c.id })}
                            className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2"
                          >
                            <span className="truncate font-medium text-white">🎬 {c.label}</span>
                            <span className="text-[10px] text-white/45">
                              {c.startSec.toFixed(1)}s–{c.endSec.toFixed(1)}s
                            </span>
                          </div>
                        ))}
                        {textOverlays.map((t) => (
                          <div
                            key={t.id}
                            onClick={() => {
                              setSelectedItem({ kind: "text", id: t.id });
                              setActiveTab("text");
                            }}
                            className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2"
                          >
                            <span className="truncate">T: {t.text}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setTextOverlays((prev) => prev.map((x) => (x.id === t.id ? { ...x, visible: !x.visible } : x)));
                              }}
                            >
                              {t.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5 text-white/30" />}
                            </button>
                          </div>
                        ))}
                        {imageOverlays.map((img) => (
                          <div
                            key={img.id}
                            onClick={() => {
                              setSelectedItem({ kind: "image", id: img.id });
                              setActiveTab("text");
                            }}
                            className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2"
                          >
                            <span className="truncate">🖼️ {img.name}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setImageOverlays((prev) => prev.map((x) => (x.id === img.id ? { ...x, visible: !x.visible } : x)));
                              }}
                            >
                              {img.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5 text-white/30" />}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-amber-300">Audio Layers</p>
                      <div className="space-y-1.5">
                        {originalAudioClips.map((a) => (
                          <div key={a.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2">
                            <span className="truncate">🔊 {a.name}</span>
                            <span className="text-[10px] text-white/50">{a.muted ? "Muted" : `${a.volume}%`}</span>
                          </div>
                        ))}
                        {sfxClips.map((s) => (
                          <div key={s.id} className="flex items-center justify-between rounded-xl border border-amber-400/20 bg-amber-500/10 px-3 py-2">
                            <span className="truncate">⚡ {s.name}</span>
                            <span className="text-[10px] text-white/50">{s.startSec.toFixed(1)}s</span>
                          </div>
                        ))}
                        {bgmClips.map((b) => (
                          <div key={b.id} className="flex items-center justify-between rounded-xl border border-teal-400/20 bg-teal-500/10 px-3 py-2">
                            <span className="truncate">🎵 {b.name}</span>
                            <span className="text-[10px] text-white/50">{b.volume}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "audio" && (
                  <div className="space-y-4">
                    <button
                      onClick={() => audioInputRef.current?.click()}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/[0.03] py-3 text-xs text-white/80 hover:bg-white/[0.07]"
                    >
                      <Music className="h-4 w-4 text-teal-400" /> Add Background Music
                    </button>
                    <div className="rounded-2xl border border-white/10 bg-black/25 p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 font-medium text-white/90">
                          <Zap className="h-3.5 w-3.5 text-amber-300" /> Add Sound Effects
                        </span>
                        <button
                          onClick={() => sfxInputRef.current?.click()}
                          className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px]"
                        >
                          + Upload SFX
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {SFX_PRESETS.map((sfx) => (
                          <button
                            key={sfx.id}
                            onClick={() => handleAddSfx(sfx.name, sfx.dur)}
                            className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2 text-left text-[11px] text-white/80 hover:border-amber-400/50"
                          >
                            + {sfx.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "text" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={handleAddCustomText}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-teal-400/40 bg-teal-500/15 py-2.5 font-medium text-teal-200"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Text
                      </button>
                      <button
                        onClick={() => overlayImageInputRef.current?.click()}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] py-2.5 font-medium text-white"
                      >
                        <ImageIcon className="h-3.5 w-3.5 text-amber-300" /> Add Image
                      </button>
                    </div>

                    {selectedText && (
                      <div className="space-y-3 rounded-2xl border border-white/10 bg-black/30 p-3">
                        <input
                          type="text"
                          value={selectedText.text}
                          onChange={(e) =>
                            setTextOverlays((prev) =>
                              prev.map((t) => (t.id === selectedText.id ? { ...t, text: e.target.value } : t))
                            )
                          }
                          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-white focus:outline-none"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="range"
                            min={12}
                            max={48}
                            value={selectedText.size}
                            onChange={(e) =>
                              setTextOverlays((prev) =>
                                prev.map((t) => (t.id === selectedText.id ? { ...t, size: Number(e.target.value) } : t))
                              )
                            }
                            className="w-full accent-teal-400"
                          />
                          <input
                            type="color"
                            value={selectedText.color}
                            onChange={(e) =>
                              setTextOverlays((prev) =>
                                prev.map((t) => (t.id === selectedText.id ? { ...t, color: e.target.value } : t))
                              )
                            }
                            className="h-7 w-full cursor-pointer rounded-lg border border-white/15 bg-transparent"
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(["none", "shadow", "neon", "glass", "outline"] as const).map((eff) => (
                            <button
                              key={eff}
                              onClick={() =>
                                setTextOverlays((prev) =>
                                  prev.map((t) => (t.id === selectedText.id ? { ...t, effect: eff } : t))
                                )
                              }
                              className={`rounded-lg border py-1 text-[11px] capitalize ${
                                selectedText.effect === eff ? "border-teal-400/60 bg-teal-500/20" : "border-white/10 bg-white/5"
                              }`}
                            >
                              {eff}
                            </button>
                          ))}
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(["none", "fade", "slide-up", "zoom", "float"] as const).map((anim) => (
                            <button
                              key={anim}
                              onClick={() =>
                                setTextOverlays((prev) =>
                                  prev.map((t) => (t.id === selectedText.id ? { ...t, animation: anim } : t))
                                )
                              }
                              className={`rounded-lg border py-1 text-[11px] capitalize ${
                                selectedText.animation === anim ? "border-amber-400/60 bg-amber-500/20" : "border-white/10 bg-white/5"
                              }`}
                            >
                              {anim}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedImage && (
                      <div className="space-y-3 rounded-2xl border border-white/10 bg-black/30 p-3">
                        <span className="block truncate font-medium text-white">Image: {selectedImage.name}</span>
                        <input
                          type="range"
                          min={30}
                          max={260}
                          value={selectedImage.width}
                          onChange={(e) =>
                            setImageOverlays((prev) =>
                              prev.map((i) => (i.id === selectedImage.id ? { ...i, width: Number(e.target.value) } : i))
                            )
                          }
                          className="w-full accent-teal-400"
                        />
                        <input
                          type="range"
                          min={10}
                          max={100}
                          value={selectedImage.opacity}
                          onChange={(e) =>
                            setImageOverlays((prev) =>
                              prev.map((i) => (i.id === selectedImage.id ? { ...i, opacity: Number(e.target.value) } : i))
                            )
                          }
                          className="w-full accent-teal-400"
                        />
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "subtitles" && (
                  <div className="space-y-4">
                    <button
                      onClick={handleAutoGenerateSubtitles}
                      disabled={isGeneratingSubs}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl border border-teal-400/40 bg-teal-500/15 py-2.5 font-medium text-teal-200"
                    >
                      <Sparkles className={`h-4 w-4 ${isGeneratingSubs ? "animate-spin" : ""}`} />
                      {isGeneratingSubs ? "Generating..." : "Auto Generate Subtitles (AI)"}
                    </button>

                    <div className="grid grid-cols-3 gap-1.5">
                      {(["minimal", "bold-pop", "neon", "karaoke", "cinematic", "boxed"] as const).map((eff) => (
                        <button
                          key={eff}
                          onClick={() => updateState({ subtitleEffect: eff })}
                          className={`rounded-xl border py-1.5 text-[11px] capitalize ${
                            state.subtitleEffect === eff ? "border-teal-400/60 bg-teal-500/20" : "border-white/10 bg-white/[0.03]"
                          }`}
                        >
                          {eff}
                        </button>
                      ))}
                    </div>

                    {selectedSubtitle && (
                      <div className="rounded-2xl border border-violet-400/40 bg-violet-500/10 p-3 space-y-2">
                        <p className="font-medium text-violet-200">Editing Selected Subtitle</p>
                        <input
                          type="text"
                          value={selectedSubtitle.text}
                          onChange={(e) =>
                            setSubtitles((prev) =>
                              prev.map((s) => (s.id === selectedSubtitle.id ? { ...s, text: e.target.value } : s))
                            )
                          }
                          className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-white"
                        />
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <p className="font-medium text-white/80">Subtitles & Timestamps</p>
                      {subtitles.map((sub) => (
                        <div
                          key={sub.id}
                          onClick={() => setSelectedItem({ kind: "subtitle", id: sub.id })}
                          className={`cursor-pointer rounded-xl border p-2.5 ${
                            selectedSubtitle?.id === sub.id ? "border-violet-400 bg-violet-500/15" : "border-white/10 bg-black/30"
                          }`}
                        >
                          <span className="text-[10px] text-violet-300">
                            {formatTime(sub.startSec)} → {formatTime(sub.endSec)}
                          </span>
                          <p className="mt-1 truncate text-white">{sub.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "size" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      {ASPECT_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          onClick={() => updateState({ aspectId: preset.id })}
                          className={`rounded-xl border p-2.5 text-left ${
                            state.aspectId === preset.id ? "border-teal-400/60 bg-teal-500/15 text-white" : "border-white/10 bg-white/[0.03] text-white/70"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">{preset.label}</span>
                            <span className="text-[10px] text-white/45">{preset.ratioLabel}</span>
                          </div>
                          <p className="mt-0.5 truncate text-[10px] text-white/50">{preset.platform}</p>
                        </button>
                      ))}
                    </div>
                    <div className="space-y-3 rounded-2xl border border-white/10 bg-black/25 p-3">
                      <div className="flex justify-between text-white/70">
                        <span>Zoom / Scale</span>
                        <span>{state.scale.toFixed(2)}x</span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={2.5}
                        step={0.05}
                        value={state.scale}
                        onChange={(e) => updateState({ scale: Number(e.target.value) })}
                        className="w-full accent-teal-400"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateState({ flipH: !state.flipH })}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-1.5"
                        >
                          <FlipHorizontal className="h-3.5 w-3.5" /> Flip H
                        </button>
                        <button
                          onClick={() => updateState({ flipV: !state.flipV })}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-1.5"
                        >
                          <FlipVertical className="h-3.5 w-3.5" /> Flip V
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "motion" && (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-white/10 bg-black/25 p-3 space-y-3">
                      <p className="font-medium text-white/90">Speed (Slow Motion / High Motion)</p>
                      <div className="grid grid-cols-5 gap-1.5">
                        {[0.25, 0.5, 1, 1.5, 2].map((spd) => (
                          <button
                            key={spd}
                            onClick={() => updateState({ speed: spd })}
                            className={`rounded-xl border py-2 text-[11px] ${
                              state.speed === spd ? "border-teal-400/60 bg-teal-500/20 text-teal-200" : "border-white/10 bg-white/[0.03]"
                            }`}
                          >
                            {spd}x
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-black/25 p-3 flex items-center justify-between">
                      <span className="font-medium text-white/90">Reverse Video</span>
                      <button
                        onClick={() => updateState({ isReversed: !state.isReversed })}
                        className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs ${
                          state.isReversed ? "border-amber-400/60 bg-amber-500/20 text-amber-200" : "border-white/10 bg-white/5"
                        }`}
                      >
                        <ArrowLeftRight className="h-3.5 w-3.5" /> {state.isReversed ? "Reversed" : "Normal"}
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "background" && (
                  <div className="space-y-4">
                    <button
                      onClick={() => {
                        if (!videoUrl) return;
                        setIsRemovingBg(true);
                        setTimeout(() => {
                          updateState({ bgRemoved: !state.bgRemoved });
                          setIsRemovingBg(false);
                        }, 700);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] py-2.5 font-medium"
                    >
                      <Wand2 className={`h-4 w-4 ${isRemovingBg ? "animate-spin" : ""}`} />
                      {state.bgRemoved ? "Restore Original Background" : "Remove Video Background (AI)"}
                    </button>
                  </div>
                )}

                {activeTab === "color" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      {LUT_PRESETS.map((lut) => (
                        <button
                          key={lut.id}
                          onClick={() => updateState({ activeLutId: lut.id })}
                          className={`flex items-center gap-2 rounded-xl border p-2 text-left ${
                            state.activeLutId === lut.id ? "border-teal-400/60 bg-teal-500/15" : "border-white/10 bg-white/[0.03]"
                          }`}
                        >
                          <span className={`h-5 w-5 shrink-0 rounded-full bg-gradient-to-br ${lut.accent}`} />
                          <span className="truncate text-[11px] font-medium">{lut.name}</span>
                        </button>
                      ))}
                    </div>
                    <div className="space-y-3 rounded-2xl border border-white/10 bg-black/25 p-3">
                      <p className="font-medium text-white/90">Basic Color Adjustments</p>
                      {[
                        { label: "Brightness", key: "brightness" as const, min: 50, max: 160, unit: "%" },
                        { label: "Contrast", key: "contrast" as const, min: 50, max: 160, unit: "%" },
                        { label: "Saturation", key: "saturation" as const, min: 0, max: 200, unit: "%" },
                        { label: "Warmth", key: "warmth" as const, min: -50, max: 50, unit: "" },
                        { label: "Vignette", key: "vignette" as const, min: 0, max: 85, unit: "%" },
                        { label: "Blur", key: "blur" as const, min: 0, max: 12, unit: "px" },
                      ].map((ctrl) => (
                        <div key={ctrl.key}>
                          <div className="mb-1 flex justify-between text-white/65">
                            <span>{ctrl.label}</span>
                            <span>
                              {state[ctrl.key]}
                              {ctrl.unit}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={ctrl.min}
                            max={ctrl.max}
                            value={state[ctrl.key]}
                            onChange={(e) => updateState({ [ctrl.key]: Number(e.target.value) })}
                            className="w-full accent-teal-400"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Save Modal */}
      <AnimatePresence>
        {saveModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div className="w-full max-w-sm rounded-3xl border border-white/15 bg-[#141210]/95 p-6 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-serif text-lg text-white">Save Video Project</h3>
                <button onClick={() => setSaveModalOpen(false)} className="text-white/60 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="mb-4 w-full rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2.5 text-xs text-white focus:outline-none"
              />
              <button
                onClick={() => {
                  const id = activeProjectId || `vp-${Date.now()}`;
                  setProjects((prev) => [
                    { id, title: projectTitle || "Untitled", aspect: state.aspectId, updatedAt: "Just now" },
                    ...prev.filter((p) => p.id !== id),
                  ]);
                  setActiveProjectId(id);
                  setSaveModalOpen(false);
                  showToast(`Saved "${projectTitle}"`);
                }}
                className="w-full rounded-full bg-teal-500 py-2.5 text-xs font-semibold text-black hover:bg-teal-400"
              >
                Save to Recent Projects
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Export Modal */}
      <AnimatePresence>
        {exportModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#141210]/95 p-6 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-serif text-xl text-white">Export Video</h3>
                <button onClick={() => setExportModalOpen(false)} className="text-white/60 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-4 gap-2">
                  {(["MP4", "MOV", "WebM", "GIF"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setExportFormat(fmt)}
                      className={`rounded-xl border py-2 font-medium ${
                        exportFormat === fmt ? "border-teal-400 bg-teal-500/20 text-white" : "border-white/10 bg-white/5"
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(["720p", "1080p", "4K"] as const).map((res) => (
                    <button
                      key={res}
                      onClick={() => setExportRes(res)}
                      className={`rounded-xl border py-2 font-medium ${
                        exportRes === res ? "border-teal-400 bg-teal-500/20 text-white" : "border-white/10 bg-white/5"
                      }`}
                    >
                      {res}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {([24, 30, 60] as const).map((fps) => (
                    <button
                      key={fps}
                      onClick={() => setExportFps(fps)}
                      className={`rounded-xl border py-2 font-medium ${
                        exportFps === fps ? "border-teal-400 bg-teal-500/20 text-white" : "border-white/10 bg-white/5"
                      }`}
                    >
                      {fps} FPS
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    setIsExporting(true);
                    setTimeout(() => {
                      setIsExporting(false);
                      setExportModalOpen(false);
                      showToast(`Exported ${projectTitle}.${exportFormat.toLowerCase()}`);
                    }, 1200);
                  }}
                  disabled={isExporting}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-teal-500 py-3 text-sm font-semibold text-black hover:bg-teal-400"
                >
                  {isExporting ? "Rendering Video..." : "Download Rendered Video"}
                  {!isExporting && <ChevronRight className="h-4 w-4" />}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}