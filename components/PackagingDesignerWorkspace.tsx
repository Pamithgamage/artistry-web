"use client";

import React, {
  useState,
  useRef,
  useMemo,
  useEffect,
  useCallback,
} from "react";
import Link from "next/link";
import { Reorder, motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  Download,
  Undo2,
  Redo2,
  Type,
  Image as ImageIcon,
  Square,
  Circle,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Layers,
  Grid3X3,
  Plus,
  Info,
  X,
  Check,
  Wand2,
  Box,
  AlertTriangle,
  SlidersHorizontal,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Palette,
  RefreshCw,
  Shapes,
  Copy,
  ZoomIn,
  ZoomOut,
  Crop,
  Eraser,
  BookmarkCheck,
  Upload,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
} from "lucide-react";
import {
  PACKAGING_TYPES,
  type PackagingTypeId,
} from "@/lib/packaging-data";

// ---------------------------------------------------------------------------
// Types & Constants
// ---------------------------------------------------------------------------

type Unit = "mm" | "cm" | "px" | "in";

const MM_PER_UNIT: Record<Unit, number> = {
  mm: 1,
  cm: 10,
  in: 25.4,
  px: 25.4 / 96,
};

const UNIT_DECIMALS: Record<Unit, number> = {
  mm: 0,
  cm: 1,
  in: 2,
  px: 0,
};

const FONT_FAMILIES = [
  { label: "Inter / Modern Sans", value: "Inter, ui-sans-serif, system-ui, sans-serif" },
  { label: "Frank Ruhl Libre / Serif", value: "'Frank Ruhl Libre', Georgia, serif" },
  { label: "Georgia Editorial", value: "Georgia, Cambria, serif" },
  { label: "Helvetica Clean", value: "'Helvetica Neue', Arial, sans-serif" },
  { label: "Courier Mono", value: "'Courier New', ui-monospace, monospace" },
  { label: "Impact Display", value: "Impact, 'Arial Black', sans-serif" },
];

interface DielinePanel {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
  isFold?: boolean;
}

interface PanelStyle {
  bgColor: string;
  useGradient: boolean;
  gradientEnd: string;
  gradientAngle: number;
  borderColor: string;
  borderWidth: number;
  showSafeZone: boolean;
}

const DEFAULT_PANEL_STYLE: PanelStyle = {
  bgColor: "#ffffff",
  useGradient: false,
  gradientEnd: "#e2e8f0",
  gradientAngle: 135,
  borderColor: "#0f172a",
  borderWidth: 0,
  showSafeZone: true,
};

type GradientScope = "single" | "all-individual" | "all-unified" | "group";

interface GroupGradientConfig {
  enabled: boolean;
  mode: "individual" | "unified";
  panelIds: string[];
  startColor: string;
  endColor: string;
  angle: number;
}

type BlendMode = "normal" | "multiply" | "screen" | "overlay" | "darken" | "lighten";
type LayerType = "text" | "image" | "vector" | "shape";
type ShapeKind = "rect" | "circle";

interface ImageAdjustments {
  brightness: number;
  contrast: number;
  saturation: number;
  hueRotate: number;
  blur: number;
  grayscale: number;
  sepia: number;
  invert: number;
}

const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hueRotate: 0,
  blur: 0,
  grayscale: 0,
  sepia: 0,
  invert: 0,
};

interface CropInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const DEFAULT_CROP: CropInsets = { top: 0, right: 0, bottom: 0, left: 0 };

interface PackagingLayer {
  id: string;
  name: string;
  type: LayerType;
  panelId: string | "all";
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  flipX: boolean;
  flipY: boolean;
  lockAspect: boolean;
  borderRadius: number;
  blendMode: BlendMode;
  shadow: boolean;
  // Text
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  align?: "left" | "center" | "right" | "justify";
  letterSpacing?: number;
  lineHeight?: number;
  // Image
  src?: string;
  originalSrc?: string;
  bgRemoved?: boolean;
  fitMode?: "contain" | "cover";
  vectorized?: boolean;
  adjustments?: ImageAdjustments;
  crop?: CropInsets;
  // Shape
  shapeKind?: ShapeKind;
  strokeColor?: string;
  strokeWidth?: number;
  // Vector
  vectorSvg?: string;
  vectorFill?: string;
  vectorStroke?: string;
  vectorBlur?: number;
}

interface GuideLine {
  id: string;
  orientation: "h" | "v";
  position: number;
}

interface AiSuggestion {
  id: string;
  title: string;
  category: "Palette" | "Typography" | "Vector Accent" | "Print Finish";
  description: string;
  swatches?: string[];
  applied: boolean;
  apply: () => void;
}

interface DesignSnapshot {
  dims: { width: number; height: number; depth: number; lidHeight: number };
  unit: Unit;
  panelStyles: Record<string, PanelStyle>;
  unifiedAllGradient: {
    enabled: boolean;
    startColor: string;
    endColor: string;
    angle: number;
  };
  groupGradient: GroupGradientConfig;
  layers: PackagingLayer[];
  guides: GuideLine[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatUnit(mm: number, unit: Unit): string {
  return (mm / MM_PER_UNIT[unit]).toFixed(UNIT_DECIMALS[unit]);
}

function buildDielinePanels(
  type: PackagingTypeId,
  dims: { width: number; height: number; depth: number; lidHeight: number }
): { panels: DielinePanel[]; totalW: number; totalH: number } {
  const { width: W, height: H, depth: D, lidHeight: L } = dims;
  const safeD = Math.max(20, D || 40);
  const safeL = Math.max(20, L || 30);

  if (type === "box" || type === "rigid-box") {
    const flap = Math.min(safeD, H * 0.65);
    const panels: DielinePanel[] = [
      { id: "top", label: "Top Flap", x: safeD, y: 0, w: W, h: flap, isFold: true },
      { id: "left", label: "Left Side", x: 0, y: flap, w: safeD, h: H },
      { id: "front", label: "Front", x: safeD, y: flap, w: W, h: H },
      { id: "right", label: "Right Side", x: safeD + W, y: flap, w: safeD, h: H },
      { id: "back", label: "Back", x: safeD * 2 + W, y: flap, w: W, h: H },
      { id: "bottom", label: "Bottom Flap", x: safeD, y: flap + H, w: W, h: flap, isFold: true },
    ];
    if (type === "rigid-box") {
      panels.push({
        id: "lid",
        label: "Lid Front",
        x: safeD * 2 + W * 2 + 12,
        y: flap + (H - safeL) / 2,
        w: W,
        h: safeL,
      });
      return { panels, totalW: safeD * 2 + W * 3 + 12, totalH: H + flap * 2 };
    }
    return { panels, totalW: safeD * 2 + W * 2, totalH: H + flap * 2 };
  }

  if (type === "pillow-box") {
    return {
      panels: [
        { id: "left-flap", label: "Left Arch", x: 0, y: 0, w: safeD, h: H, rx: safeD * 0.4, isFold: true },
        { id: "front", label: "Front Face", x: safeD, y: 0, w: W, h: H, rx: 14 },
        { id: "back", label: "Back Face", x: safeD + W, y: 0, w: W, h: H, rx: 14 },
        { id: "right-flap", label: "Right Arch", x: safeD + W * 2, y: 0, w: safeD, h: H, rx: safeD * 0.4, isFold: true },
      ],
      totalW: safeD * 2 + W * 2,
      totalH: H,
    };
  }

  if (type === "tin" || type === "canister") {
    const wrapW = Math.round(W * Math.PI * 0.65);
    return {
      panels: [
        { id: "lid-top", label: "Top Lid", x: (wrapW - W) / 2, y: 0, w: W, h: W, rx: W / 2 },
        { id: "body", label: "Body Wrap", x: 0, y: W + 14, w: wrapW, h: H },
        { id: "lid-rim", label: "Lid Rim", x: 0, y: W + H + 28, w: wrapW, h: safeL, isFold: true },
      ],
      totalW: Math.max(wrapW, W),
      totalH: W + H + safeL + 28,
    };
  }

  if (type === "bottle-label") {
    const halfW = W / 2;
    return {
      panels: [
        { id: "front", label: "Front Label", x: 0, y: 0, w: halfW, h: H },
        { id: "back", label: "Back Label", x: halfW, y: 0, w: halfW, h: H },
      ],
      totalW: W,
      totalH: H,
    };
  }

  if (type === "sleeve") {
    return {
      panels: [
        { id: "left", label: "Left Edge", x: 0, y: 0, w: safeD, h: H },
        { id: "front", label: "Top / Front", x: safeD, y: 0, w: W, h: H },
        { id: "right", label: "Right Edge", x: safeD + W, y: 0, w: safeD, h: H },
        { id: "back", label: "Bottom / Back", x: safeD * 2 + W, y: 0, w: W, h: H },
      ],
      totalW: safeD * 2 + W * 2,
      totalH: H,
    };
  }

  if (type === "standup-pouch") {
    const gusset = Math.max(30, safeD);
    return {
      panels: [
        { id: "front", label: "Front Pouch", x: 0, y: 0, w: W, h: H, rx: 10 },
        { id: "back", label: "Back Pouch", x: W + 12, y: 0, w: W, h: H, rx: 10 },
        { id: "bottom", label: "Bottom Gusset", x: 0, y: H + 12, w: W, h: gusset, isFold: true },
      ],
      totalW: W * 2 + 12,
      totalH: H + gusset + 12,
    };
  }

  return {
    panels: [
      { id: "left", label: "Left Gusset", x: 0, y: 0, w: safeD, h: H },
      { id: "front", label: "Front Bag", x: safeD, y: 0, w: W, h: H },
      { id: "right", label: "Right Gusset", x: safeD + W, y: 0, w: safeD, h: H },
      { id: "back", label: "Back Bag", x: safeD * 2 + W, y: 0, w: W, h: H },
    ],
    totalW: safeD * 2 + W * 2,
    totalH: H,
  };
}

/** Recolor SVG markup dynamically by overriding fill / stroke colors */
function recolorSvg(rawSvg: string, fill?: string, stroke?: string): string {
  let out = rawSvg;
  if (fill) {
    out = out.replace(/fill="(?!none|transparent)[^"]*"/gi, `fill="${fill}"`);
  }
  if (stroke) {
    out = out.replace(/stroke="(?!none|transparent)[^"]*"/gi, `stroke="${stroke}"`);
  }
  return out;
}

function buildImageFilter(adj?: ImageAdjustments, vectorized?: boolean): string {
  const a = adj || DEFAULT_ADJUSTMENTS;
  const parts = [
    `brightness(${a.brightness}%)`,
    `contrast(${a.contrast}%)`,
    `saturate(${a.saturation}%)`,
    `hue-rotate(${a.hueRotate}deg)`,
    `blur(${a.blur}px)`,
    `grayscale(${a.grayscale}%)`,
    `sepia(${a.sepia}%)`,
    `invert(${a.invert}%)`,
  ];
  if (vectorized) {
    parts.push("grayscale(100%)", "contrast(320%)", "brightness(110%)");
  }
  return parts.join(" ");
}

function removeImageBackground(imageUrl: string, tolerance = 38): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas unavailable"));
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;

      const corners = [
        0,
        (canvas.width - 1) * 4,
        (canvas.height - 1) * canvas.width * 4,
        (canvas.width * canvas.height - 1) * 4,
      ];
      let sr = 0,
        sg = 0,
        sb = 0;
      for (const idx of corners) {
        sr += d[idx];
        sg += d[idx + 1];
        sb += d[idx + 2];
      }
      sr /= 4;
      sg /= 4;
      sb /= 4;

      const tolSq = tolerance * tolerance * 3;
      for (let i = 0; i < d.length; i += 4) {
        const dr = d[i] - sr;
        const dg = d[i + 1] - sg;
        const db = d[i + 2] - sb;
        const distSq = dr * dr + dg * dg + db * db;
        if (distSq <= tolSq) d[i + 3] = 0;
        else if (distSq <= tolSq * 1.6) {
          d[i + 3] = Math.round(d[i + 3] * ((distSq - tolSq) / (tolSq * 0.6)));
        }
      }
      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => reject(new Error("Load error"));
    img.src = imageUrl;
  });
}

// ---------------------------------------------------------------------------
// Scalable SVG Vector Generator
// (TODO: Connect live AI SVG / Recraft / Potrace API)
// ---------------------------------------------------------------------------

type VectorStyle =
  | "Botanical"
  | "Geometric Badge"
  | "Line Art"
  | "Abstract Pattern"
  | "Emblem";

function generateVectorVariants(
  prompt: string,
  style: VectorStyle,
  primary: string,
  stroke: string
): Array<{ id: string; title: string; svg: string }> {
  const seed = prompt.trim().toLowerCase() || "artystry";
  const wrap = (inner: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">${inner}</svg>`;

  if (style === "Botanical" || seed.includes("leaf") || seed.includes("tea")) {
    return [
      {
        id: "bot-1",
        title: "Twin Sprig",
        svg: wrap(
          `<path d="M100 175 V25" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/><path d="M100 135 C65 130 48 100 62 78 C84 82 98 105 100 135 Z" fill="${primary}" stroke="${stroke}" stroke-width="3"/><path d="M100 115 C135 110 152 80 138 58 C116 62 102 85 100 115 Z" fill="${primary}" stroke="${stroke}" stroke-width="3"/>`
        ),
      },
      {
        id: "bot-2",
        title: "Leaf Crest",
        svg: wrap(
          `<circle cx="100" cy="100" r="78" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-dasharray="6 5"/><path d="M100 155 C52 135 52 65 100 42 C148 65 148 135 100 155 Z" fill="${primary}" stroke="${stroke}" stroke-width="4"/><path d="M100 150 V52" fill="none" stroke="${stroke}" stroke-width="3"/>`
        ),
      },
      {
        id: "bot-3",
        title: "Organic Arch",
        svg: wrap(
          `<rect x="28" y="28" width="144" height="144" rx="72" fill="none" stroke="${stroke}" stroke-width="3.5"/><ellipse cx="100" cy="100" rx="24" ry="44" fill="${primary}" stroke="${stroke}" stroke-width="3"/>`
        ),
      },
      {
        id: "bot-4",
        title: "Branch Accent",
        svg: wrap(
          `<path d="M25 170 Q95 140 168 35" fill="none" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round"/><circle cx="65" cy="142" r="14" fill="${primary}"/><circle cx="108" cy="108" r="18" fill="${primary}"/><circle cx="142" cy="70" r="12" fill="${primary}"/>`
        ),
      },
    ];
  }

  return [
    {
      id: "geo-1",
      title: "Hex Seal",
      svg: wrap(
        `<polygon points="100,18 174,60 174,140 100,182 26,140 26,60" fill="none" stroke="${stroke}" stroke-width="4"/><circle cx="100" cy="100" r="28" fill="${primary}" stroke="${stroke}" stroke-width="3"/>`
      ),
    },
    {
      id: "geo-2",
      title: "Sunburst Stamp",
      svg: wrap(
        `<circle cx="100" cy="100" r="76" fill="none" stroke="${stroke}" stroke-width="3" stroke-dasharray="10 6"/><polygon points="100,52 114,86 148,100 114,114 100,148 86,114 52,100 86,86" fill="${primary}" stroke="${stroke}" stroke-width="2.5"/>`
      ),
    },
    {
      id: "geo-3",
      title: "Diamond Crest",
      svg: wrap(
        `<rect x="44" y="44" width="112" height="112" rx="8" transform="rotate(45 100 100)" fill="none" stroke="${stroke}" stroke-width="4"/><circle cx="100" cy="100" r="20" fill="${primary}"/>`
      ),
    },
    {
      id: "geo-4",
      title: "Arch Emblem",
      svg: wrap(
        `<path d="M40 164 V92 A60 60 0 0 1 160 92 V164 Z" fill="none" stroke="${stroke}" stroke-width="4"/><circle cx="100" cy="92" r="24" fill="${primary}" stroke="${stroke}" stroke-width="3"/>`
      ),
    },
  ];
}

// ---------------------------------------------------------------------------
// Main Workspace Component
// ---------------------------------------------------------------------------

export default function PackagingDesignerWorkspace({
  initialType = "box",
}: {
  initialType?: PackagingTypeId;
}) {
  const pkgMeta = useMemo(
    () => PACKAGING_TYPES.find((p) => p.id === initialType) || PACKAGING_TYPES[0],
    [initialType]
  );

  const [unit, setUnit] = useState<Unit>("mm");
  const [dims, setDims] = useState(pkgMeta.defaultDims);
  const [activePanelId, setActivePanelId] = useState<string>("front");
  const [viewMode, setViewMode] = useState<"full" | "single">("full");
  const [zoom, setZoom] = useState<number>(1);

  const [panelStyles, setPanelStyles] = useState<Record<string, PanelStyle>>({
    front: { ...DEFAULT_PANEL_STYLE, bgColor: "#f8fafc" },
  });
  const [gradientScope, setGradientScope] = useState<GradientScope>("single");
  const [unifiedAllGradient, setUnifiedAllGradient] = useState({
    enabled: false,
    startColor: "#0f766e",
    endColor: "#0f172a",
    angle: 135,
  });
  const [groupGradient, setGroupGradient] = useState<GroupGradientConfig>({
    enabled: false,
    mode: "unified",
    panelIds: ["front", "back"],
    startColor: "#0f766e",
    endColor: "#064e3b",
    angle: 135,
  });

  const [layers, setLayers] = useState<PackagingLayer[]>([
    {
      id: "layer-brand",
      name: "Brand Title",
      type: "text",
      panelId: "front",
      x: 50,
      y: 38,
      width: 78,
      height: 18,
      rotation: 0,
      opacity: 100,
      visible: true,
      locked: false,
      flipX: false,
      flipY: false,
      lockAspect: false,
      borderRadius: 0,
      blendMode: "normal",
      shadow: false,
      text: "ARTYSTRY",
      fontFamily: FONT_FAMILIES[1].value,
      fontSize: 24,
      fontWeight: 700,
      color: "#0f172a",
      align: "center",
      letterSpacing: 3,
      lineHeight: 1.15,
    },
    {
      id: "layer-sub",
      name: "Tagline",
      type: "text",
      panelId: "front",
      x: 50,
      y: 52,
      width: 72,
      height: 12,
      rotation: 0,
      opacity: 85,
      visible: true,
      locked: false,
      flipX: false,
      flipY: false,
      lockAspect: false,
      borderRadius: 0,
      blendMode: "normal",
      shadow: false,
      text: "CRAFTED EDITION",
      fontFamily: FONT_FAMILIES[0].value,
      fontSize: 10,
      fontWeight: 500,
      color: "#475569",
      align: "center",
      letterSpacing: 2,
      lineHeight: 1.3,
    },
  ]);

  // Start with null so user sees side background controls immediately until clicking a layer
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  // Copy/Paste Clipboard + Right-Click Context Menu + Toast
  const [clipboardLayer, setClipboardLayer] = useState<PackagingLayer | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    layerId: string | null;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 1800);
  }, []);

  const [showGrid, setShowGrid] = useState(false);
  const [guides, setGuides] = useState<GuideLine[]>([]);
  const [activeGuideDrag, setActiveGuideDrag] = useState<string | null>(null);

  // Undo / Redo
  const [undoStack, setUndoStack] = useState<DesignSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<DesignSnapshot[]>([]);

  // UI feedback & modals
  const [savedNotice, setSavedNotice] = useState(false);
  const [showVectorInfo, setShowVectorInfo] = useState(false);
  const [showVectorGenModal, setShowVectorGenModal] = useState(false);
  const [showCropModal, setShowCropModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSeed, setAiSeed] = useState(0);
  const [aiSuggestions, setAiSuggestions] = useState<AiSuggestion[]>([]);
  const [showMockupModal, setShowMockupModal] = useState(false);
  const [mockupLoading, setMockupLoading] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const [bgTolerance, setBgTolerance] = useState(38);
  const [bgRemoving, setBgRemoving] = useState(false);

  // Vector generator
  const [vecPrompt, setVecPrompt] = useState("minimal botanical leaf emblem");
  const [vecStyle, setVecStyle] = useState<VectorStyle>("Botanical");
  const [vecPrimary, setVecPrimary] = useState("#0f766e");
  const [vecStroke, setVecStroke] = useState("#0f172a");
  const [vecTargetPanels, setVecTargetPanels] = useState<string[]>(["front"]);
  const [vecSelectedVariantId, setVecSelectedVariantId] = useState<string>("");

  const imageInputRef = useRef<HTMLInputElement>(null);
  const svgInputRef = useRef<HTMLInputElement>(null);
  const canvasStageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDims(pkgMeta.defaultDims);
  }, [pkgMeta]);

  const dieline = useMemo(
    () => buildDielinePanels(pkgMeta.id, dims),
    [pkgMeta.id, dims]
  );

  useEffect(() => {
    if (!dieline.panels.some((p) => p.id === activePanelId)) {
      const firstMain = dieline.panels.find((p) => !p.isFold) || dieline.panels[0];
      if (firstMain) setActivePanelId(firstMain.id);
    }
  }, [dieline.panels, activePanelId]);

  const activePanel = useMemo(
    () => dieline.panels.find((p) => p.id === activePanelId) || dieline.panels[0],
    [dieline.panels, activePanelId]
  );

  const activePanelStyle: PanelStyle =
    panelStyles[activePanel.id] || DEFAULT_PANEL_STYLE;

  const selectedLayer = useMemo(
    () => layers.find((l) => l.id === selectedLayerId) || null,
    [layers, selectedLayerId]
  );

  const hasDimWarning =
    (pkgMeta.hasDepth && dims.depth > dims.height) ||
    (pkgMeta.hasLid && dims.lidHeight > dims.height);

  const vectorVariants = useMemo(
    () => generateVectorVariants(vecPrompt, vecStyle, vecPrimary, vecStroke),
    [vecPrompt, vecStyle, vecPrimary, vecStroke]
  );

  useEffect(() => {
    if (
      vectorVariants.length > 0 &&
      !vectorVariants.some((v) => v.id === vecSelectedVariantId)
    ) {
      setVecSelectedVariantId(vectorVariants[0].id);
    }
  }, [vectorVariants, vecSelectedVariantId]);

  // -------------------------------------------------------------------------
  // Undo / Redo + Copy / Paste + Delete Key Handler
  // -------------------------------------------------------------------------

  const getSnapshot = useCallback(
    (): DesignSnapshot => ({
      dims: { ...dims },
      unit,
      panelStyles: JSON.parse(JSON.stringify(panelStyles)),
      unifiedAllGradient: { ...unifiedAllGradient },
      groupGradient: { ...groupGradient, panelIds: [...groupGradient.panelIds] },
      layers: JSON.parse(JSON.stringify(layers)),
      guides: JSON.parse(JSON.stringify(guides)),
    }),
    [dims, unit, panelStyles, unifiedAllGradient, groupGradient, layers, guides]
  );

  const applySnapshot = useCallback((snap: DesignSnapshot) => {
    setDims(snap.dims);
    setUnit(snap.unit);
    setPanelStyles(snap.panelStyles);
    setUnifiedAllGradient(snap.unifiedAllGradient);
    setGroupGradient(snap.groupGradient);
    setLayers(snap.layers);
    setGuides(snap.guides);
  }, []);

  const pushHistory = useCallback(() => {
    setUndoStack((prev) => [...prev.slice(-39), getSnapshot()]);
    setRedoStack([]);
  }, [getSnapshot]);

  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [...r.slice(-39), getSnapshot()]);
      applySnapshot(last);
      return prev.slice(0, -1);
    });
  }, [applySnapshot, getSnapshot]);

  const handleRedo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[prev.length - 1];
      setUndoStack((u) => [...u.slice(-39), getSnapshot()]);
      applySnapshot(next);
      return prev.slice(0, -1);
    });
  }, [applySnapshot, getSnapshot]);

  const deleteLayer = useCallback(
    (id: string) => {
      pushHistory();
      setLayers((prev) => prev.filter((l) => l.id !== id));
      if (selectedLayerId === id) setSelectedLayerId(null);
    },
    [pushHistory, selectedLayerId]
  );

  const copyLayer = useCallback(
    (layerId: string) => {
      const found = layers.find((l) => l.id === layerId);
      if (!found) return;
      setClipboardLayer(JSON.parse(JSON.stringify(found)));
      showToast(`Copied "${found.name}"`);
    },
    [layers, showToast]
  );

  const pasteLayer = useCallback(
    (targetPanelId?: string) => {
      if (!clipboardLayer) return;
      pushHistory();
      const destPanel = targetPanelId || activePanel.id;
      const samePanel = clipboardLayer.panelId === destPanel;
      const pasted: PackagingLayer = {
        ...JSON.parse(JSON.stringify(clipboardLayer)),
        id: `layer-paste-${Date.now()}`,
        name: `${clipboardLayer.name} Copy`,
        panelId: destPanel,
        x: samePanel ? Math.min(88, clipboardLayer.x + 5) : 50,
        y: samePanel ? Math.min(88, clipboardLayer.y + 5) : 50,
      };
      setLayers((prev) => [pasted, ...prev]);
      setSelectedLayerId(pasted.id);
      showToast(
        `Pasted onto ${
          destPanel === "all"
            ? "Full Dieline"
            : dieline.panels.find((p) => p.id === destPanel)?.label || destPanel
        }`
      );
    },
    [clipboardLayer, activePanel.id, dieline.panels, pushHistory, showToast]
  );

  // Close context menu when clicking anywhere outside
  useEffect(() => {
    const closeMenu = () => setContextMenu(null);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "Escape") {
        setContextMenu(null);
        return;
      }

      // Delete / Backspace deletes selected layer
      if ((e.key === "Delete" || e.key === "Backspace") && selectedLayerId) {
        e.preventDefault();
        deleteLayer(selectedLayerId);
        return;
      }

      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();

      if (key === "c" && selectedLayerId) {
        e.preventDefault();
        copyLayer(selectedLayerId);
        return;
      }
      if (key === "v" && clipboardLayer) {
        e.preventDefault();
        pasteLayer(activePanel.id);
        return;
      }
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    handleUndo,
    handleRedo,
    deleteLayer,
    copyLayer,
    pasteLayer,
    clipboardLayer,
    activePanel.id,
    selectedLayerId,
  ]);

  const handleStageWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      setZoom((z) =>
        Number(Math.max(0.4, Math.min(2.6, z + (e.deltaY < 0 ? 0.1 : -0.1))).toFixed(2))
      );
    }
  };

  // -------------------------------------------------------------------------
  // Save to My Assets (localStorage)
  // -------------------------------------------------------------------------

  const handleSaveToAssets = () => {
    try {
      const key = "artystry_my_assets";
      const existing = JSON.parse(localStorage.getItem(key) || "[]");
      const asset = {
        id: `pkg-${Date.now()}`,
        title: `${pkgMeta.name} (${formatUnit(dims.width, unit)}×${formatUnit(
          dims.height,
          unit
        )} ${unit})`,
        type: "packaging",
        packagingType: pkgMeta.id,
        createdAt: new Date().toISOString(),
        snapshot: getSnapshot(),
      };
      // TODO: Replace with backend API POST /api/assets
      localStorage.setItem(key, JSON.stringify([asset, ...existing].slice(0, 30)));
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2400);
    } catch {
      alert("Could not save to local assets.");
    }
  };

  // -------------------------------------------------------------------------
  // Gradient Resolver
  // -------------------------------------------------------------------------

  const groupBounds = useMemo(() => {
    const selected = dieline.panels.filter((p) =>
      groupGradient.panelIds.includes(p.id)
    );
    if (selected.length === 0) return null;
    const minX = Math.min(...selected.map((p) => p.x));
    const minY = Math.min(...selected.map((p) => p.y));
    const maxX = Math.max(...selected.map((p) => p.x + p.w));
    const maxY = Math.max(...selected.map((p) => p.y + p.h));
    return {
      minX,
      minY,
      w: Math.max(1, maxX - minX),
      h: Math.max(1, maxY - minY),
    };
  }, [dieline.panels, groupGradient.panelIds]);

  const computePanelBackgroundCSS = (panel: DielinePanel): React.CSSProperties => {
    if (groupGradient.enabled && groupGradient.panelIds.includes(panel.id)) {
      if (groupGradient.mode === "individual") {
        return {
          backgroundImage: `linear-gradient(${groupGradient.angle}deg, ${groupGradient.startColor}, ${groupGradient.endColor})`,
        };
      }
      if (groupBounds) {
        return {
          backgroundImage: `linear-gradient(${groupGradient.angle}deg, ${groupGradient.startColor}, ${groupGradient.endColor})`,
          backgroundSize: `${(groupBounds.w / panel.w) * 100}% ${
            (groupBounds.h / panel.h) * 100
          }%`,
          backgroundPosition: `${
            groupBounds.w === panel.w
              ? 0
              : ((panel.x - groupBounds.minX) / (groupBounds.w - panel.w)) * 100
          }% ${
            groupBounds.h === panel.h
              ? 0
              : ((panel.y - groupBounds.minY) / (groupBounds.h - panel.h)) * 100
          }%`,
        };
      }
    }

    if (unifiedAllGradient.enabled) {
      return {
        backgroundImage: `linear-gradient(${unifiedAllGradient.angle}deg, ${unifiedAllGradient.startColor}, ${unifiedAllGradient.endColor})`,
        backgroundSize: `${(dieline.totalW / panel.w) * 100}% ${
          (dieline.totalH / panel.h) * 100
        }%`,
        backgroundPosition: `${
          dieline.totalW === panel.w
            ? 0
            : (panel.x / (dieline.totalW - panel.w)) * 100
        }% ${
          dieline.totalH === panel.h
            ? 0
            : (panel.y / (dieline.totalH - panel.h)) * 100
        }%`,
      };
    }

    const st = panelStyles[panel.id] || DEFAULT_PANEL_STYLE;
    if (st.useGradient) {
      return {
        backgroundImage: `linear-gradient(${st.gradientAngle}deg, ${st.bgColor}, ${st.gradientEnd})`,
      };
    }
    return { backgroundColor: st.bgColor };
  };

  // -------------------------------------------------------------------------
  // Mutators
  // -------------------------------------------------------------------------

  const updateActivePanelStyle = (patch: Partial<PanelStyle>) => {
    pushHistory();
    setUnifiedAllGradient((prev) => ({ ...prev, enabled: false }));
    setPanelStyles((prev) => ({
      ...prev,
      [activePanel.id]: {
        ...(prev[activePanel.id] || DEFAULT_PANEL_STYLE),
        ...patch,
      },
    }));
  };

  const applyGradientAction = () => {
    pushHistory();
    if (gradientScope === "single") {
      setUnifiedAllGradient((prev) => ({ ...prev, enabled: false }));
      setGroupGradient((prev) => ({ ...prev, enabled: false }));
      setPanelStyles((prev) => ({
        ...prev,
        [activePanel.id]: {
          ...(prev[activePanel.id] || DEFAULT_PANEL_STYLE),
          useGradient: true,
        },
      }));
      return;
    }
    if (gradientScope === "all-individual") {
      setUnifiedAllGradient((prev) => ({ ...prev, enabled: false }));
      setGroupGradient((prev) => ({ ...prev, enabled: false }));
      setPanelStyles((prev) => {
        const next = { ...prev };
        for (const p of dieline.panels) {
          next[p.id] = {
            ...(next[p.id] || DEFAULT_PANEL_STYLE),
            bgColor: activePanelStyle.bgColor,
            gradientEnd: activePanelStyle.gradientEnd,
            gradientAngle: activePanelStyle.gradientAngle,
            useGradient: true,
          };
        }
        return next;
      });
      return;
    }
    if (gradientScope === "all-unified") {
      setGroupGradient((prev) => ({ ...prev, enabled: false }));
      setUnifiedAllGradient({
        enabled: true,
        startColor: activePanelStyle.bgColor,
        endColor: activePanelStyle.gradientEnd,
        angle: activePanelStyle.gradientAngle,
      });
      return;
    }
    setUnifiedAllGradient((prev) => ({ ...prev, enabled: false }));
    setGroupGradient((prev) => ({
      ...prev,
      enabled: true,
      startColor: activePanelStyle.bgColor,
      endColor: activePanelStyle.gradientEnd,
      angle: activePanelStyle.gradientAngle,
    }));
  };

  const updateLayer = (
    id: string,
    patch: Partial<PackagingLayer>,
    saveUndo = false
  ) => {
    if (saveUndo) pushHistory();
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  const updateImageAdjustment = (
    id: string,
    key: keyof ImageAdjustments,
    value: number
  ) => {
    setLayers((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              adjustments: {
                ...(l.adjustments || DEFAULT_ADJUSTMENTS),
                [key]: value,
              },
            }
          : l
      )
    );
  };

  const addTextPreset = (
    kind: "title" | "subtitle" | "paragraph" | "label"
  ) => {
    pushHistory();
    const presets = {
      title: {
        name: "Title",
        text: "PRODUCT TITLE",
        fontSize: 24,
        fontWeight: 800,
        letterSpacing: 2,
        lineHeight: 1.15,
        width: 80,
        fontFamily: FONT_FAMILIES[1].value,
      },
      subtitle: {
        name: "Subtitle",
        text: "Premium Botanical Blend",
        fontSize: 13,
        fontWeight: 600,
        letterSpacing: 1,
        lineHeight: 1.25,
        width: 72,
        fontFamily: FONT_FAMILIES[0].value,
      },
      paragraph: {
        name: "Paragraph",
        text: "Crafted in small batches using sustainably sourced natural ingredients. Store in a cool, dry place.",
        fontSize: 10,
        fontWeight: 400,
        letterSpacing: 0,
        lineHeight: 1.45,
        width: 82,
        fontFamily: FONT_FAMILIES[0].value,
      },
      label: {
        name: "Label",
        text: "NET WT. 250G / 8.8 OZ",
        fontSize: 9,
        fontWeight: 700,
        letterSpacing: 2,
        lineHeight: 1.2,
        width: 60,
        fontFamily: FONT_FAMILIES[4].value,
      },
    }[kind];

    const newLayer: PackagingLayer = {
      id: `layer-text-${Date.now()}`,
      type: "text",
      panelId: activePanel.id,
      x: 50,
      y: 50,
      height: 16,
      rotation: 0,
      opacity: 100,
      visible: true,
      locked: false,
      flipX: false,
      flipY: false,
      lockAspect: false,
      borderRadius: 0,
      blendMode: "normal",
      shadow: false,
      color: "#0f172a",
      align: kind === "paragraph" ? "left" : "center",
      ...presets,
    };
    setLayers((prev) => [newLayer, ...prev]);
    setSelectedLayerId(newLayer.id);
  };

  const addShapeLayer = (shapeKind: ShapeKind) => {
    pushHistory();
    const newLayer: PackagingLayer = {
      id: `layer-shape-${Date.now()}`,
      name: shapeKind === "circle" ? "Circle" : "Rectangle",
      type: "shape",
      panelId: activePanel.id,
      x: 50,
      y: 50,
      width: 32,
      height: 24,
      rotation: 0,
      opacity: 100,
      visible: true,
      locked: false,
      flipX: false,
      flipY: false,
      lockAspect: shapeKind === "circle",
      borderRadius: shapeKind === "circle" ? 999 : 6,
      blendMode: "normal",
      shadow: false,
      shapeKind,
      color: "#0f766e",
      strokeColor: "#0f172a",
      strokeWidth: 0,
    };
    setLayers((prev) => [newLayer, ...prev]);
    setSelectedLayerId(newLayer.id);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === "string" ? reader.result : "";
      if (!src) return;
      pushHistory();
      const newLayer: PackagingLayer = {
        id: `layer-img-${Date.now()}`,
        name: file.name.slice(0, 18),
        type: "image",
        panelId: activePanel.id,
        x: 50,
        y: 50,
        width: 55,
        height: 40,
        rotation: 0,
        opacity: 100,
        visible: true,
        locked: false,
        flipX: false,
        flipY: false,
        lockAspect: true,
        borderRadius: 0,
        blendMode: "normal",
        shadow: false,
        src,
        originalSrc: src,
        bgRemoved: false,
        fitMode: "contain",
        vectorized: false,
        adjustments: { ...DEFAULT_ADJUSTMENTS },
        crop: { ...DEFAULT_CROP },
      };
      setLayers((prev) => [newLayer, ...prev]);
      setSelectedLayerId(newLayer.id);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSvgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const svgText = typeof reader.result === "string" ? reader.result : "";
      if (!svgText.includes("<svg")) {
        alert("Please upload a valid .svg vector file.");
        return;
      }
      pushHistory();
      const newLayer: PackagingLayer = {
        id: `layer-svg-${Date.now()}`,
        name: file.name.replace(/\.svg$/i, "").slice(0, 18),
        type: "vector",
        panelId: activePanel.id,
        x: 50,
        y: 50,
        width: 48,
        height: 40,
        rotation: 0,
        opacity: 100,
        visible: true,
        locked: false,
        flipX: false,
        flipY: false,
        lockAspect: true,
        borderRadius: 0,
        blendMode: "normal",
        shadow: false,
        vectorSvg: svgText,
        vectorFill: "#0f766e",
        vectorStroke: "#0f172a",
        vectorBlur: 0,
      };
      setLayers((prev) => [newLayer, ...prev]);
      setSelectedLayerId(newLayer.id);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleRemoveBg = async () => {
    if (!selectedLayer || selectedLayer.type !== "image" || !selectedLayer.src)
      return;
    setBgRemoving(true);
    try {
      const source = selectedLayer.originalSrc || selectedLayer.src;
      const result = await removeImageBackground(source, bgTolerance);
      updateLayer(selectedLayer.id, { src: result, bgRemoved: true }, true);
    } catch {
      alert("Could not remove background on this image.");
    } finally {
      setBgRemoving(false);
    }
  };

  const insertGeneratedVector = () => {
    const variant =
      vectorVariants.find((v) => v.id === vecSelectedVariantId) ||
      vectorVariants[0];
    if (!variant || vecTargetPanels.length === 0) return;

    pushHistory();
    const created: PackagingLayer[] = vecTargetPanels.map((pid, idx) => ({
      id: `layer-vec-${Date.now()}-${idx}`,
      name: variant.title,
      type: "vector",
      panelId: pid,
      x: 50,
      y: 50,
      width: 48,
      height: 40,
      rotation: 0,
      opacity: 100,
      visible: true,
      locked: false,
      flipX: false,
      flipY: false,
      lockAspect: true,
      borderRadius: 0,
      blendMode: "normal",
      shadow: false,
      vectorSvg: variant.svg,
      vectorFill: vecPrimary,
      vectorStroke: vecStroke,
      vectorBlur: 0,
    }));
    setLayers((prev) => [...created, ...prev]);
    setSelectedLayerId(created[0].id);
    setShowVectorGenModal(false);
  };

  // AI Suggestions
  const generateAiSuggestions = useCallback(
    (seed: number) => {
      const palettes = [
        { name: "Emerald Luxury", primary: "#064e3b", secondary: "#0f766e", accent: "#d9f99d", text: "#f8fafc" },
        { name: "Obsidian & Gold", primary: "#09090b", secondary: "#27272a", accent: "#d4af37", text: "#fafafa" },
        { name: "Cream & Terracotta", primary: "#faf6f0", secondary: "#f3e8d8", accent: "#c2410c", text: "#292524" },
      ];
      const pal = palettes[seed % palettes.length];
      const frontId =
        dieline.panels.find((p) => p.id === "front")?.id || dieline.panels[0].id;

      return [
        {
          id: `ai-pal-${seed}`,
          title: `Unified "${pal.name}" Gradient`,
          category: "Palette" as const,
          description: `Applies a seamless gradient across all ${pkgMeta.name} panels.`,
          swatches: [pal.primary, pal.secondary, pal.accent],
          applied: false,
          apply: () => {
            pushHistory();
            setGroupGradient((prev) => ({ ...prev, enabled: false }));
            setUnifiedAllGradient({
              enabled: true,
              startColor: pal.primary,
              endColor: pal.secondary,
              angle: 135,
            });
            setLayers((prev) =>
              prev.map((l) => (l.type === "text" ? { ...l, color: pal.text } : l))
            );
            setAiSuggestions((prev) =>
              prev.map((s) => (s.id === `ai-pal-${seed}` ? { ...s, applied: true } : s))
            );
          },
        },
        {
          id: `ai-vec-${seed}`,
          title: "Add Focal Vector Seal",
          category: "Vector Accent" as const,
          description: "Places a clean geometric seal on the Front panel.",
          swatches: [pal.accent, pal.text],
          applied: false,
          apply: () => {
            pushHistory();
            const vars = generateVectorVariants(
              pkgMeta.name,
              "Geometric Badge",
              pal.accent,
              pal.text
            );
            const crest: PackagingLayer = {
              id: `layer-ai-crest-${Date.now()}`,
              name: "AI Focal Seal",
              type: "vector",
              panelId: frontId,
              x: 50,
              y: 72,
              width: 34,
              height: 28,
              rotation: 0,
              opacity: 95,
              visible: true,
              locked: false,
              flipX: false,
              flipY: false,
              lockAspect: true,
              borderRadius: 0,
              blendMode: "normal",
              shadow: false,
              vectorSvg: vars[0].svg,
              vectorFill: pal.accent,
              vectorStroke: pal.text,
              vectorBlur: 0,
            };
            setLayers((prev) => [crest, ...prev]);
            setSelectedLayerId(crest.id);
            setAiSuggestions((prev) =>
              prev.map((s) => (s.id === `ai-vec-${seed}` ? { ...s, applied: true } : s))
            );
          },
        },
      ];
    },
    [dieline.panels, pkgMeta.name, pushHistory]
  );

  // Drag & Resize
  const startLayerMove = (
    e: React.PointerEvent,
    layer: PackagingLayer,
    containerEl: HTMLElement | null
  ) => {
    if (layer.locked || !containerEl) return;
    e.stopPropagation();
    setSelectedLayerId(layer.id);
    const rect = containerEl.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = layer.x;
    const origY = layer.y;
    let moved = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ((ev.clientX - startX) / rect.width) * 100;
      const dy = ((ev.clientY - startY) / rect.height) * 100;
      if (!moved && (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3)) {
        moved = true;
        pushHistory();
      }
      updateLayer(layer.id, {
        x: Number(Math.max(2, Math.min(98, origX + dx)).toFixed(1)),
        y: Number(Math.max(2, Math.min(98, origY + dy)).toFixed(1)),
      });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const startLayerResize = (
    e: React.PointerEvent,
    layer: PackagingLayer,
    corner: "nw" | "ne" | "sw" | "se",
    containerEl: HTMLElement | null
  ) => {
    if (layer.locked || !containerEl) return;
    e.stopPropagation();
    pushHistory();
    const rect = containerEl.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origW = layer.width;
    const origH = layer.height;
    const aspect = origH > 0 ? origW / origH : 1;
    const dirX = corner === "ne" || corner === "se" ? 1 : -1;
    const dirY = corner === "sw" || corner === "se" ? 1 : -1;

    const onMove = (ev: PointerEvent) => {
      const dx = ((ev.clientX - startX) / rect.width) * 100 * dirX * 2;
      const dy = ((ev.clientY - startY) / rect.height) * 100 * dirY * 2;
      let nextW = Math.max(8, Math.min(180, origW + dx));
      let nextH = Math.max(6, Math.min(180, origH + dy));
      if (layer.lockAspect) {
        if (Math.abs(dx) >= Math.abs(dy)) nextH = Math.max(6, nextW / aspect);
        else nextW = Math.max(8, nextH * aspect);
      }
      updateLayer(layer.id, {
        width: Number(nextW.toFixed(1)),
        height: Number(nextH.toFixed(1)),
      });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  useEffect(() => {
    if (!activeGuideDrag) return;
    const onMove = (e: PointerEvent) => {
      const stage = canvasStageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      setGuides((prev) =>
        prev.map((g) => {
          if (g.id !== activeGuideDrag) return g;
          const pos =
            g.orientation === "h"
              ? ((e.clientY - rect.top + stage.scrollTop) / Math.max(rect.height, stage.scrollHeight)) * 100
              : ((e.clientX - rect.left + stage.scrollLeft) / Math.max(rect.width, stage.scrollWidth)) * 100;
          return { ...g, position: Math.max(0, Math.min(100, pos)) };
        })
      );
    };
    const onUp = () => setActiveGuideDrag(null);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [activeGuideDrag]);

  const addGuide = (orientation: "h" | "v") => {
    pushHistory();
    setGuides((prev) => [
      ...prev,
      { id: `guide-${Date.now()}`, orientation, position: 50 },
    ]);
  };

  const handleExport = (fmt: "PDF" | "EPS" | "AI") => {
    const rects = dieline.panels
      .map((p) => {
        const st = panelStyles[p.id] || DEFAULT_PANEL_STYLE;
        return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${p.rx || 0}" fill="${st.bgColor}" stroke="#0f172a" stroke-width="0.6" ${p.isFold ? 'stroke-dasharray="3 2"' : ""} />`;
      })
      .join("\n");
    const svg = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dieline.totalW} ${dieline.totalH}" width="${dieline.totalW}mm" height="${dieline.totalH}mm">${rects}</svg>`;
    if (fmt === "PDF") {
      const w = window.open("", "_blank");
      if (!w) return;
      w.document.write(
        `<!doctype html><html><body>${svg}<script>setTimeout(()=>window.print(),300)</script></body></html>`
      );
      w.document.close();
      return;
    }
    const blob = new Blob([fmt === "EPS" ? `%!PS-Adobe-3.0 EPSF-3.0\nshowpage\n%%EOF` : svg], {
      type: fmt === "EPS" ? "application/postscript" : "application/illustrator",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${pkgMeta.id}-dieline.${fmt.toLowerCase()}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // -------------------------------------------------------------------------
  // Layer & Panel Renderers
  // -------------------------------------------------------------------------

  const renderLayerItem = (
    layer: PackagingLayer,
    containerRefFn: () => HTMLElement | null
  ) => {
    if (!layer.visible) return null;
    const isSelected = selectedLayerId === layer.id;
    const crop = layer.crop || DEFAULT_CROP;
    const renderedSvg =
      layer.type === "vector" && layer.vectorSvg
        ? recolorSvg(layer.vectorSvg, layer.vectorFill, layer.vectorStroke)
        : "";

    return (
      <div
        key={layer.id}
        onPointerDown={(e) => {
          if (e.button !== 0) return; // Don't drag on right click
          e.stopPropagation();
          setContextMenu(null);
          startLayerMove(e, layer, containerRefFn());
        }}
        onClick={(e) => {
          e.stopPropagation();
          setContextMenu(null);
          setSelectedLayerId(layer.id);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setSelectedLayerId(layer.id);
          setContextMenu({
            x: e.clientX,
            y: e.clientY,
            layerId: layer.id,
          });
        }}
        style={{
          position: "absolute",
          left: `${layer.x}%`,
          top: `${layer.y}%`,
          width: `${layer.width}%`,
          height: layer.type === "text" ? "auto" : `${layer.height}%`,
          transform: `translate(-50%, -50%) rotate(${layer.rotation}deg) scaleX(${
            layer.flipX ? -1 : 1
          }) scaleY(${layer.flipY ? -1 : 1})`,
          opacity: layer.opacity / 100,
          mixBlendMode: layer.blendMode,
          touchAction: "none",
          cursor: layer.locked ? "not-allowed" : "move",
          zIndex: isSelected ? 40 : 10,
        }}
        className={`select-none ${
          isSelected
            ? "ring-2 ring-teal-500 rounded-sm"
            : "hover:ring-1 hover:ring-teal-400/70 rounded-sm"
        }`}
      >
        {layer.type === "text" && (
          <div
            style={{
              fontFamily: layer.fontFamily || FONT_FAMILIES[0].value,
              fontSize: `${layer.fontSize || 16}px`,
              fontWeight: layer.fontWeight || 600,
              color: layer.color || "#0f172a",
              textAlign: layer.align || "center",
              letterSpacing: `${layer.letterSpacing || 0}px`,
              lineHeight: layer.lineHeight || 1.25,
              textShadow: layer.shadow ? "0 3px 10px rgba(0,0,0,0.28)" : undefined,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
            className="w-full px-1 py-0.5 pointer-events-none"
          >
            {layer.text}
          </div>
        )}

        {layer.type === "image" && layer.src && (
          <img
            src={layer.src}
            alt={layer.name}
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            style={{
              width: "100%",
              height: "100%",
              objectFit: layer.fitMode || "contain",
              filter: buildImageFilter(layer.adjustments, layer.vectorized),
              clipPath: `inset(${crop.top}% ${crop.right}% ${crop.bottom}% ${crop.left}%)`,
              borderRadius: `${layer.borderRadius}px`,
              boxShadow: layer.shadow ? "0 8px 20px rgba(0,0,0,0.25)" : undefined,
            }}
            className="pointer-events-none block"
          />
        )}

        {layer.type === "vector" && renderedSvg && (
          <div
            style={{
              width: "100%",
              height: "100%",
              filter:
                (layer.vectorBlur || 0) > 0
                  ? `blur(${layer.vectorBlur}px)`
                  : undefined,
            }}
            className="pointer-events-none [&>svg]:w-full [&>svg]:h-full"
            dangerouslySetInnerHTML={{ __html: renderedSvg }}
          />
        )}

        {layer.type === "shape" && (
          <div
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: layer.color || "#0f766e",
              borderRadius:
                layer.shapeKind === "circle" ? "9999px" : `${layer.borderRadius}px`,
              border:
                (layer.strokeWidth || 0) > 0
                  ? `${layer.strokeWidth}px solid ${layer.strokeColor || "#0f172a"}`
                  : undefined,
            }}
            className="pointer-events-none"
          />
        )}

        {isSelected &&
          !layer.locked &&
          (["nw", "ne", "sw", "se"] as const).map((corner) => (
            <div
              key={corner}
              onPointerDown={(e) =>
                startLayerResize(e, layer, corner, containerRefFn())
              }
              className={`absolute w-3 h-3 rounded-full bg-white border-2 border-teal-600 shadow-sm ${
                corner === "nw"
                  ? "-top-1.5 -left-1.5 cursor-nwse-resize"
                  : corner === "ne"
                  ? "-top-1.5 -right-1.5 cursor-nesw-resize"
                  : corner === "sw"
                  ? "-bottom-1.5 -left-1.5 cursor-nesw-resize"
                  : "-bottom-1.5 -right-1.5 cursor-nwse-resize"
              }`}
              style={{ touchAction: "none" }}
            />
          ))}
      </div>
    );
  };

  const renderPanelSurface = (panel: DielinePanel, isFocused: boolean) => {
    const st = panelStyles[panel.id] || DEFAULT_PANEL_STYLE;
    const isActive = panel.id === activePanel.id;
    const bgCss = computePanelBackgroundCSS(panel);
    const panelLayers = [...layers]
      .reverse()
      .filter((l) => l.panelId === panel.id);
    const refId = `panel-${isFocused ? "focus" : "full"}-${panel.id}`;

    return (
      <div
        id={refId}
        key={panel.id}
        onClick={(e) => {
          e.stopPropagation();
          setContextMenu(null);
          setSelectedLayerId(null);
          setActivePanelId(panel.id);
          if (!isFocused) setViewMode("single");
        }}
        onContextMenu={(e) => {
          if (!clipboardLayer) return;
          e.preventDefault();
          e.stopPropagation();
          setActivePanelId(panel.id);
          setContextMenu({
            x: e.clientX,
            y: e.clientY,
            layerId: null,
          });
        }}
        style={
          isFocused
            ? {
                width: "100%",
                height: "100%",
                ...bgCss,
                borderRadius: panel.rx ? `${Math.min(48, panel.rx)}px` : "4px",
                border:
                  st.borderWidth > 0
                    ? `${st.borderWidth}px solid ${st.borderColor}`
                    : "1.5px solid #0f172a",
                position: "relative",
                overflow: "hidden",
              }
            : {
                position: "absolute",
                left: `${(panel.x / dieline.totalW) * 100}%`,
                top: `${(panel.y / dieline.totalH) * 100}%`,
                width: `${(panel.w / dieline.totalW) * 100}%`,
                height: `${(panel.h / dieline.totalH) * 100}%`,
                ...bgCss,
                borderRadius: panel.rx ? `${(panel.rx / panel.w) * 100}%` : "2px",
                border: panel.isFold
                  ? "1.5px dashed rgba(15,23,42,0.55)"
                  : st.borderWidth > 0
                  ? `${st.borderWidth}px solid ${st.borderColor}`
                  : isActive
                  ? "2px solid #0d9488"
                  : "1.5px solid rgba(15,23,42,0.7)",
                overflow: "hidden",
              }
        }
        className="cursor-pointer transition-shadow hover:ring-2 hover:ring-teal-400/50"
      >
        {st.showSafeZone && (
          <div className="pointer-events-none absolute inset-[6%] border border-dashed border-sky-500/35 rounded-[2px]" />
        )}
        <span
          className={`pointer-events-none absolute top-1.5 left-2 text-[9px] font-medium uppercase tracking-wider px-1.5 py-0.5 rounded ${
            isActive ? "bg-teal-600 text-white" : "bg-slate-900/15 text-slate-700"
          }`}
        >
          {panel.label}
        </span>
        {!isFocused && (
          <span className="pointer-events-none absolute bottom-1 right-1.5 text-[8px] font-mono text-slate-600 bg-white/75 px-1 rounded">
            {formatUnit(panel.w, unit)}×{formatUnit(panel.h, unit)}
          </span>
        )}
        {panelLayers.map((l) =>
          renderLayerItem(l, () => document.getElementById(refId))
        )}
      </div>
    );
  };

  const globalLayers = [...layers].reverse().filter((l) => l.panelId === "all");

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="pt-20 pb-8 text-slate-900 relative z-10">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />
      <input
        ref={svgInputRef}
        type="file"
        accept=".svg,image/svg+xml"
        onChange={handleSvgUpload}
        className="hidden"
      />

      {/* Save Toast */}
      <AnimatePresence>
        {savedNotice && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-24 right-6 z-50 px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-medium shadow-xl flex items-center gap-2"
          >
            <BookmarkCheck className="w-4 h-4 text-emerald-400" />
            Saved to My Assets!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Studio Sub-Header */}
      <div className="sticky top-16 z-30 px-4 md:px-6 py-2.5 bg-white/85 backdrop-blur-xl border-b border-black/8">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Link
              href="/packaging-designer"
              className="h-9 px-3 rounded-xl bg-white border border-black/10 text-xs font-medium flex items-center gap-1.5 hover:bg-slate-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Types
            </Link>
            <div>
              <h1 className="font-serif text-base md:text-lg font-semibold leading-tight">
                {pkgMeta.name}
              </h1>
              <p className="text-[11px] text-slate-500">
                Side: <span className="font-semibold text-teal-700">{activePanel.label}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className="h-9 px-2.5 rounded-xl bg-white border border-black/10 text-xs font-medium flex items-center gap-1 disabled:opacity-35"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className="h-9 px-2.5 rounded-xl bg-white border border-black/10 text-xs font-medium flex items-center gap-1 disabled:opacity-35"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={handleSaveToAssets}
              className="h-9 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5"
            >
              <BookmarkCheck className="w-3.5 h-3.5" /> Save to My Assets
            </button>

            <button
              onClick={() => {
                setShowAiModal(true);
                setAiLoading(true);
                setTimeout(() => {
                  setAiSuggestions(generateAiSuggestions(aiSeed));
                  setAiLoading(false);
                }, 450);
              }}
              className="h-9 px-3 rounded-xl bg-slate-900 text-white text-xs font-medium flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Improve with AI
            </button>
            <button
              onClick={() => {
                setShowMockupModal(true);
                setMockupLoading(true);
                setTimeout(() => setMockupLoading(false), 900);
              }}
              className="h-9 px-3 rounded-xl bg-teal-600 text-white text-xs font-medium flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" /> Mockup
            </button>
            <button
              onClick={() => setShowExportModal(true)}
              className="h-9 px-3 rounded-xl bg-white border border-black/15 text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Column Workspace */}
      <main className="max-w-[1600px] mx-auto px-4 md:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT */}
        <aside className="lg:col-span-3 space-y-3 order-2 lg:order-1">
          <section className="rounded-2xl bg-white/85 backdrop-blur-xl border border-black/8 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Dimensions
              </h2>
              <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg">
                {(["mm", "cm", "px", "in"] as Unit[]).map((u) => (
                  <button
                    key={u}
                    onClick={() => {
                      pushHistory();
                      setUnit(u);
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                      unit === u ? "bg-white shadow-xs" : "text-slate-500"
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { key: "width", label: "Width", show: true },
                  { key: "height", label: "Height", show: true },
                  { key: "depth", label: "Depth", show: pkgMeta.hasDepth },
                  { key: "lidHeight", label: "Lid Height", show: pkgMeta.hasLid },
                ] as const
              )
                .filter((f) => f.show)
                .map((field) => (
                  <label key={field.key} className="block space-y-1">
                    <span className="text-[10px] text-slate-500">
                      {field.label} ({unit})
                    </span>
                    <input
                      type="number"
                      step={unit === "mm" || unit === "px" ? 1 : 0.1}
                      value={Number(formatUnit(dims[field.key], unit))}
                      onFocus={() => pushHistory()}
                      onChange={(e) => {
                        const raw = parseFloat(e.target.value);
                        if (Number.isNaN(raw)) return;
                        setDims((prev) => ({
                          ...prev,
                          [field.key]: Math.max(10, raw * MM_PER_UNIT[unit]),
                        }));
                      }}
                      className="w-full h-8 px-2 rounded-lg bg-white border border-black/10 text-xs font-mono"
                    />
                  </label>
                ))}
            </div>
            {hasDimWarning && (
              <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-2 text-[11px] text-amber-800">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                <span>Depth or Lid Height exceeds Main Height.</span>
              </div>
            )}
          </section>

          {/* Add Elements */}
          <section className="rounded-2xl bg-white/85 backdrop-blur-xl border border-black/8 p-4 shadow-sm space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Add Text
            </h2>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: "title", label: "+ Title" },
                  { id: "subtitle", label: "+ Subtitle" },
                  { id: "paragraph", label: "+ Paragraph" },
                  { id: "label", label: "+ Label" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => addTextPreset(t.id)}
                  className="h-8 rounded-xl bg-slate-50 hover:bg-slate-100 border border-black/8 text-[11px] font-medium flex items-center justify-center gap-1"
                >
                  <Type className="w-3 h-3" /> {t.label}
                </button>
              ))}
            </div>

            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600 pt-1">
              Media & Vectors
            </h2>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => imageInputRef.current?.click()}
                className="h-9 rounded-xl bg-slate-50 hover:bg-slate-100 border border-black/8 text-xs font-medium flex items-center justify-center gap-1.5"
              >
                <ImageIcon className="w-3.5 h-3.5" /> Photo
              </button>
              <button
                onClick={() => svgInputRef.current?.click()}
                className="h-9 rounded-xl bg-slate-50 hover:bg-slate-100 border border-black/8 text-xs font-medium flex items-center justify-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" /> Upload SVG
              </button>
              <button
                onClick={() => addShapeLayer("rect")}
                className="h-8 rounded-xl bg-slate-50 hover:bg-slate-100 border border-black/8 text-xs flex items-center justify-center gap-1"
              >
                <Square className="w-3.5 h-3.5" /> Rect
              </button>
              <button
                onClick={() => addShapeLayer("circle")}
                className="h-8 rounded-xl bg-slate-50 hover:bg-slate-100 border border-black/8 text-xs flex items-center justify-center gap-1"
              >
                <Circle className="w-3.5 h-3.5" /> Circle
              </button>
            </div>
            <button
              onClick={() => {
                setVecTargetPanels([activePanel.id]);
                setShowVectorGenModal(true);
              }}
              className="w-full h-9 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Shapes className="w-3.5 h-3.5" /> Generate Vector Image
            </button>

            <div className="pt-2 border-t border-black/6 flex items-center justify-between text-[11px]">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showGrid}
                  onChange={(e) => setShowGrid(e.target.checked)}
                  className="accent-teal-600"
                />
                <Grid3X3 className="w-3.5 h-3.5" /> Grid
              </label>
              <div className="flex gap-1">
                <button
                  onClick={() => addGuide("h")}
                  className="px-2 py-1 rounded bg-slate-100 text-[10px]"
                >
                  + H
                </button>
                <button
                  onClick={() => addGuide("v")}
                  className="px-2 py-1 rounded bg-slate-100 text-[10px]"
                >
                  + V
                </button>
              </div>
            </div>
          </section>

          {/* Layers */}
          <section className="rounded-2xl bg-white/85 backdrop-blur-xl border border-black/8 p-4 shadow-sm space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Layers ({layers.length})
            </h2>
            <Reorder.Group
              axis="y"
              values={layers}
              onReorder={(next) => {
                pushHistory();
                setLayers(next);
              }}
              className="space-y-1.5 max-h-56 overflow-y-auto pr-1"
            >
              {layers.map((layer) => (
                <Reorder.Item
                  key={layer.id}
                  value={layer}
                  onClick={() => {
                    setSelectedLayerId(layer.id);
                    if (layer.panelId !== "all") {
                      setActivePanelId(layer.panelId);
                    }
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedLayerId(layer.id);
                    setContextMenu({
                      x: e.clientX,
                      y: e.clientY,
                      layerId: layer.id,
                    });
                  }}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs cursor-pointer ${
                    selectedLayerId === layer.id
                      ? "bg-teal-50 border-teal-400"
                      : "bg-white border-black/6"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{layer.name}</p>
                    <p className="text-[10px] text-slate-500 capitalize">
                      {layer.type} •{" "}
                      {layer.panelId === "all"
                        ? "All"
                        : dieline.panels.find((p) => p.id === layer.panelId)?.label}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      updateLayer(layer.id, { visible: !layer.visible }, true);
                    }}
                    className="p-1 text-slate-500"
                  >
                    {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      updateLayer(layer.id, { locked: !layer.locked }, true);
                    }}
                    className="p-1 text-slate-500"
                  >
                    {layer.locked ? <Lock className="w-3.5 h-3.5 text-amber-600" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteLayer(layer.id);
                    }}
                    className="p-1 text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </section>
        </aside>

        {/* CENTER: Instant Side Tabs + 4-Way Scrollable Zoomable Artboard */}
        <section className="lg:col-span-6 space-y-3 order-1 lg:order-2">
          <div className="rounded-2xl bg-white/85 backdrop-blur-xl border border-black/8 p-2 flex flex-wrap items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5">
              <button
                onClick={() => {
                  setViewMode("full");
                  setSelectedLayerId(null);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap ${
                  viewMode === "full"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Full Dieline
              </button>
              {dieline.panels.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setActivePanelId(p.id);
                    setViewMode("single");
                    setSelectedLayerId(null);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap transition ${
                    activePanel.id === p.id && viewMode === "single"
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 bg-slate-100 px-1.5 py-1 rounded-xl shrink-0">
              <button
                onClick={() => setZoom((z) => Number(Math.max(0.4, z - 0.15).toFixed(2)))}
                className="p-1 rounded hover:bg-white"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="px-1.5 text-[10px] font-mono font-semibold"
                title="Reset Zoom"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                onClick={() => setZoom((z) => Number(Math.min(2.6, z + 0.15).toFixed(2)))}
                className="p-1 rounded hover:bg-white"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  const idx = dieline.panels.findIndex((p) => p.id === activePanel.id);
                  setActivePanelId(
                    dieline.panels[(idx - 1 + dieline.panels.length) % dieline.panels.length].id
                  );
                  setViewMode("single");
                }}
                className="p-1 rounded hover:bg-white ml-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  const idx = dieline.panels.findIndex((p) => p.id === activePanel.id);
                  setActivePanelId(dieline.panels[(idx + 1) % dieline.panels.length].id);
                  setViewMode("single");
                }}
                className="p-1 rounded hover:bg-white"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4-Way Scrollable Artboard Viewport */}
          <div
            ref={canvasStageRef}
            onWheel={handleStageWheel}
            onClick={() => {
              setSelectedLayerId(null);
              setContextMenu(null);
            }}
            onContextMenu={(e) => {
              if (!clipboardLayer) return;
              e.preventDefault();
              setContextMenu({ x: e.clientX, y: e.clientY, layerId: null });
            }}
            className="relative w-full h-[560px] rounded-3xl bg-white border border-black/8 shadow-inner overflow-auto"
            style={
              showGrid
                ? {
                    backgroundImage:
                      "linear-gradient(to right, rgba(15,23,42,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.06) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }
                : undefined
            }
          >
            {/* Explicit sizing wrapper guarantees Up/Down/Left/Right scrolling without clipping */}
            <div
              className="relative flex items-center justify-center p-12"
              style={{
                minWidth: "100%",
                minHeight: "100%",
                width: `${Math.max(100, zoom * 100)}%`,
                height: `${Math.max(100, zoom * 100)}%`,
              }}
            >
              {guides.map((g) => (
                <div
                  key={g.id}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setActiveGuideDrag(g.id);
                  }}
                  style={
                    g.orientation === "h"
                      ? { top: `${g.position}%`, left: 0, right: 0, height: "1px" }
                      : { left: `${g.position}%`, top: 0, bottom: 0, width: "1px" }
                  }
                  className={`absolute z-50 bg-cyan-500/80 ${
                    g.orientation === "h" ? "cursor-row-resize" : "cursor-col-resize"
                  }`}
                />
              ))}

              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "center center",
                  transition: "transform 120ms ease-out",
                  width: "100%",
                  maxWidth: viewMode === "single" ? "440px" : "860px",
                  margin: "auto",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                {viewMode === "full" ? (
                  <div
                    id="full-dieline-stage"
                    className="relative w-full"
                    style={{
                      aspectRatio: `${dieline.totalW} / ${dieline.totalH}`,
                      maxHeight: "460px",
                    }}
                  >
                    <div className="pointer-events-none absolute -top-6 inset-x-0 text-center text-[10px] font-mono text-slate-500">
                      Total Width: {formatUnit(dieline.totalW, unit)} {unit} — Click any side to open its editor
                    </div>
                    {dieline.panels.map((p) => renderPanelSurface(p, false))}
                    {globalLayers.map((l) =>
                      renderLayerItem(l, () =>
                        document.getElementById("full-dieline-stage")
                      )
                    )}
                  </div>
                ) : (
                  <div className="relative flex flex-col items-center w-full max-w-[440px]">
                    <div className="mb-2 text-xs font-mono text-slate-600">
                      {activePanel.label} • {formatUnit(activePanel.w, unit)} ×{" "}
                      {formatUnit(activePanel.h, unit)} {unit}
                    </div>
                    <div
                      className="relative w-full"
                      style={{
                        aspectRatio: `${activePanel.w} / ${activePanel.h}`,
                        maxHeight: "430px",
                      }}
                    >
                      {renderPanelSurface(activePanel, true)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT: CONTEXTUAL PROPERTY PANEL */}
        <aside className="lg:col-span-3 space-y-3 order-3">
          {!selectedLayer ? (
            <section className="rounded-2xl bg-white/85 backdrop-blur-xl border border-black/8 p-4 shadow-sm space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-teal-600" />
                {activePanel.label} Background
              </h2>

              <div className="grid grid-cols-2 gap-2">
                <label className="text-[10px] text-slate-500">
                  Start / Solid Color
                  <input
                    type="color"
                    value={activePanelStyle.bgColor}
                    onChange={(e) =>
                      updateActivePanelStyle({ bgColor: e.target.value })
                    }
                    className="w-full h-8 mt-0.5 rounded border border-black/10 cursor-pointer"
                  />
                </label>
                <label className="text-[10px] text-slate-500">
                  Gradient End
                  <input
                    type="color"
                    value={activePanelStyle.gradientEnd}
                    onChange={(e) =>
                      updateActivePanelStyle({ gradientEnd: e.target.value })
                    }
                    className="w-full h-8 mt-0.5 rounded border border-black/10 cursor-pointer"
                  />
                </label>
              </div>

              <label className="block text-[10px] text-slate-600">
                Angle:{" "}
                <span className="font-mono">{activePanelStyle.gradientAngle}°</span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={activePanelStyle.gradientAngle}
                  onChange={(e) =>
                    updateActivePanelStyle({
                      gradientAngle: Number(e.target.value),
                    })
                  }
                  className="w-full accent-teal-600"
                />
              </label>

              <div className="space-y-1.5 pt-2 border-t border-black/6">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Gradient Apply Mode
                </span>
                <select
                  value={gradientScope}
                  onChange={(e) =>
                    setGradientScope(e.target.value as GradientScope)
                  }
                  className="w-full h-8 px-2 rounded-lg bg-white border border-black/10 text-xs"
                >
                  <option value="single">Selected Side Only</option>
                  <option value="all-individual">All Sides (Repeat on Each)</option>
                  <option value="all-unified">All Sides (Unified Continuous)</option>
                  <option value="group">Selected Sides Group</option>
                </select>

                {gradientScope === "group" && (
                  <div className="rounded-xl bg-slate-50 border border-black/8 p-2.5 space-y-2">
                    <div className="flex gap-1">
                      {(["individual", "unified"] as const).map((m) => (
                        <button
                          key={m}
                          onClick={() =>
                            setGroupGradient((prev) => ({ ...prev, mode: m }))
                          }
                          className={`flex-1 h-7 rounded-lg text-[10px] font-semibold capitalize ${
                            groupGradient.mode === m
                              ? "bg-slate-900 text-white"
                              : "bg-white border border-black/10"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {dieline.panels.map((p) => {
                        const active = groupGradient.panelIds.includes(p.id);
                        return (
                          <button
                            key={p.id}
                            onClick={() =>
                              setGroupGradient((prev) => ({
                                ...prev,
                                panelIds: active
                                  ? prev.panelIds.filter((id) => id !== p.id)
                                  : [...prev.panelIds, p.id],
                              }))
                            }
                            className={`px-2 py-0.5 rounded-full text-[10px] border ${
                              active
                                ? "bg-teal-600 text-white border-teal-600"
                                : "bg-white border-black/10"
                            }`}
                          >
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button
                  onClick={applyGradientAction}
                  className="w-full h-8 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                >
                  Apply Gradient
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/6 items-center">
                <label className="text-[10px] text-slate-500">
                  Border px
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={activePanelStyle.borderWidth}
                    onChange={(e) =>
                      updateActivePanelStyle({
                        borderWidth: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="w-full h-7 px-2 mt-0.5 rounded bg-white border border-black/10 text-xs font-mono"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-[11px] pt-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activePanelStyle.showSafeZone}
                    onChange={(e) =>
                      updateActivePanelStyle({ showSafeZone: e.target.checked })
                    }
                    className="accent-teal-600"
                  />
                  Safe Zone
                </label>
              </div>
            </section>
          ) : (
            <section className="rounded-2xl bg-white/85 backdrop-blur-xl border border-black/8 p-4 shadow-sm space-y-3 max-h-[680px] overflow-y-auto">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 truncate">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  {selectedLayer.name}
                </h2>
                <button
                  onClick={() => setSelectedLayerId(null)}
                  className="text-[10px] text-slate-500 hover:text-slate-900 underline shrink-0"
                >
                  Edit Side BG
                </button>
              </div>

              <div className="flex gap-1.5">
                <select
                  value={selectedLayer.panelId}
                  onChange={(e) =>
                    updateLayer(selectedLayer.id, { panelId: e.target.value }, true)
                  }
                  className="flex-1 h-8 px-2 rounded-lg bg-white border border-black/10 text-xs"
                >
                  <option value="all">All / Full Dieline</option>
                  {dieline.panels.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label} Only
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => copyLayer(selectedLayer.id)}
                  className="px-2 rounded-lg bg-slate-100 hover:bg-slate-200"
                  title="Copy (Ctrl+C)"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteLayer(selectedLayer.id)}
                  className="px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                  title="Delete (Del)"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="text-[10px] text-slate-500">
                  Width %
                  <input
                    type="number"
                    min={5}
                    max={200}
                    value={selectedLayer.width}
                    onFocus={() => pushHistory()}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, {
                        width: Math.max(5, Number(e.target.value)),
                      })
                    }
                    className="w-full h-7 px-2 mt-0.5 rounded bg-white border border-black/10 text-xs font-mono"
                  />
                </label>
                <label className="text-[10px] text-slate-500">
                  Height %
                  <input
                    type="number"
                    min={5}
                    max={200}
                    value={selectedLayer.height}
                    onFocus={() => pushHistory()}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, {
                        height: Math.max(5, Number(e.target.value)),
                      })
                    }
                    className="w-full h-7 px-2 mt-0.5 rounded bg-white border border-black/10 text-xs font-mono"
                  />
                </label>
              </div>

              {/* TEXT */}
              {selectedLayer.type === "text" && (
                <div className="space-y-2.5 pt-2 border-t border-black/6">
                  <textarea
                    rows={3}
                    value={selectedLayer.text || ""}
                    onFocus={() => pushHistory()}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { text: e.target.value })
                    }
                    className="w-full p-2 rounded-lg bg-white border border-black/10 text-xs"
                  />

                  <label className="block text-[10px] text-slate-500">
                    Font Family
                    <select
                      value={selectedLayer.fontFamily || FONT_FAMILIES[0].value}
                      onChange={(e) =>
                        updateLayer(
                          selectedLayer.id,
                          { fontFamily: e.target.value },
                          true
                        )
                      }
                      className="w-full h-8 px-2 mt-0.5 rounded-lg bg-white border border-black/10 text-xs"
                    >
                      {FONT_FAMILIES.map((f) => (
                        <option key={f.label} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="grid grid-cols-3 gap-1.5">
                    <label className="text-[10px] text-slate-500">
                      Size
                      <input
                        type="number"
                        min={6}
                        max={96}
                        value={selectedLayer.fontSize || 16}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            fontSize: Number(e.target.value),
                          })
                        }
                        className="w-full h-7 px-1.5 mt-0.5 rounded bg-white border border-black/10 text-xs font-mono"
                      />
                    </label>
                    <label className="text-[10px] text-slate-500">
                      Weight
                      <select
                        value={selectedLayer.fontWeight || 600}
                        onChange={(e) =>
                          updateLayer(
                            selectedLayer.id,
                            { fontWeight: Number(e.target.value) },
                            true
                          )
                        }
                        className="w-full h-7 px-1 mt-0.5 rounded bg-white border border-black/10 text-[11px]"
                      >
                        {[300, 400, 500, 600, 700, 800].map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[10px] text-slate-500">
                      Color
                      <input
                        type="color"
                        value={selectedLayer.color || "#0f172a"}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, { color: e.target.value })
                        }
                        className="w-full h-7 mt-0.5 rounded border border-black/10"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-4 gap-1">
                    {(
                      [
                        { id: "left", Icon: AlignLeft },
                        { id: "center", Icon: AlignCenter },
                        { id: "right", Icon: AlignRight },
                        { id: "justify", Icon: AlignJustify },
                      ] as const
                    ).map(({ id, Icon }) => (
                      <button
                        key={id}
                        onClick={() =>
                          updateLayer(selectedLayer.id, { align: id }, true)
                        }
                        className={`h-7 rounded border flex items-center justify-center ${
                          (selectedLayer.align || "center") === id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 border-black/10"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-[10px] text-slate-500">
                      Spacing: {selectedLayer.letterSpacing || 0}px
                      <input
                        type="range"
                        min={-2}
                        max={12}
                        step={0.5}
                        value={selectedLayer.letterSpacing || 0}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            letterSpacing: Number(e.target.value),
                          })
                        }
                        className="w-full accent-teal-600"
                      />
                    </label>
                    <label className="text-[10px] text-slate-500">
                      Line H: {(selectedLayer.lineHeight || 1.25).toFixed(2)}
                      <input
                        type="range"
                        min={0.8}
                        max={2.4}
                        step={0.05}
                        value={selectedLayer.lineHeight || 1.25}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            lineHeight: Number(e.target.value),
                          })
                        }
                        className="w-full accent-teal-600"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* VECTOR (Fill / Stroke + Blur ONLY) */}
              {selectedLayer.type === "vector" && (
                <div className="space-y-2.5 pt-2 border-t border-black/6">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-[10px] text-slate-500">
                      Vector Fill Color
                      <input
                        type="color"
                        value={selectedLayer.vectorFill || "#0f766e"}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            vectorFill: e.target.value,
                          })
                        }
                        className="w-full h-8 mt-0.5 rounded border border-black/10 cursor-pointer"
                      />
                    </label>
                    <label className="text-[10px] text-slate-500">
                      Vector Stroke Color
                      <input
                        type="color"
                        value={selectedLayer.vectorStroke || "#0f172a"}
                        onChange={(e) =>
                          updateLayer(selectedLayer.id, {
                            vectorStroke: e.target.value,
                          })
                        }
                        className="w-full h-8 mt-0.5 rounded border border-black/10 cursor-pointer"
                      />
                    </label>
                  </div>
                  <label className="block text-[10px] text-slate-600">
                    Blur: <span className="font-mono">{selectedLayer.vectorBlur || 0}px</span>
                    <input
                      type="range"
                      min={0}
                      max={16}
                      step={0.5}
                      value={selectedLayer.vectorBlur || 0}
                      onPointerDown={() => pushHistory()}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          vectorBlur: Number(e.target.value),
                        })
                      }
                      className="w-full accent-teal-600"
                    />
                  </label>
                </div>
              )}

              {/* IMAGE */}
              {selectedLayer.type === "image" && (
                <div className="space-y-2.5 pt-2 border-t border-black/6">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setShowCropModal(true)}
                      className="h-8 rounded-lg bg-slate-900 text-white text-[11px] font-semibold flex items-center justify-center gap-1"
                    >
                      <Crop className="w-3.5 h-3.5" /> Crop Photo
                    </button>
                    <button
                      onClick={handleRemoveBg}
                      disabled={bgRemoving}
                      className="h-8 rounded-lg bg-teal-600 text-white text-[11px] font-semibold flex items-center justify-center gap-1 disabled:opacity-50"
                    >
                      <Eraser className="w-3.5 h-3.5" />{" "}
                      {bgRemoving ? "Working..." : "Remove BG"}
                    </button>
                  </div>
                  <label className="block text-[10px] text-slate-500">
                    BG Tolerance: <span className="font-mono">{bgTolerance}</span>
                    <input
                      type="range"
                      min={10}
                      max={95}
                      value={bgTolerance}
                      onChange={(e) => setBgTolerance(Number(e.target.value))}
                      className="w-full accent-teal-600"
                    />
                  </label>
                  {selectedLayer.bgRemoved && (
                    <button
                      onClick={() =>
                        updateLayer(
                          selectedLayer.id,
                          { src: selectedLayer.originalSrc, bgRemoved: false },
                          true
                        )
                      }
                      className="w-full h-7 rounded-lg bg-slate-100 text-[10px] font-medium"
                    >
                      Restore Original Photo
                    </button>
                  )}

                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-semibold">Adjustments</span>
                      <button
                        onClick={() =>
                          updateLayer(
                            selectedLayer.id,
                            { adjustments: { ...DEFAULT_ADJUSTMENTS }, vectorized: false },
                            true
                          )
                        }
                        className="text-[10px] text-teal-700 flex items-center gap-0.5"
                      >
                        <RotateCcw className="w-3 h-3" /> Reset
                      </button>
                    </div>
                    {(
                      [
                        { key: "brightness", label: "Brightness", min: 0, max: 200 },
                        { key: "contrast", label: "Contrast", min: 0, max: 200 },
                        { key: "saturation", label: "Saturation", min: 0, max: 200 },
                        { key: "hueRotate", label: "Hue", min: 0, max: 360 },
                        { key: "blur", label: "Blur", min: 0, max: 16 },
                      ] as const
                    ).map((s) => (
                      <label key={s.key} className="block text-[10px] text-slate-600">
                        {s.label}: {(selectedLayer.adjustments || DEFAULT_ADJUSTMENTS)[s.key]}
                        <input
                          type="range"
                          min={s.min}
                          max={s.max}
                          onPointerDown={() => pushHistory()}
                          value={(selectedLayer.adjustments || DEFAULT_ADJUSTMENTS)[s.key]}
                          onChange={(e) =>
                            updateImageAdjustment(
                              selectedLayer.id,
                              s.key,
                              Number(e.target.value)
                            )
                          }
                          className="w-full accent-teal-600"
                        />
                      </label>
                    ))}
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      onClick={() =>
                        updateLayer(
                          selectedLayer.id,
                          { vectorized: !selectedLayer.vectorized },
                          true
                        )
                      }
                      className="flex-1 h-8 rounded-lg bg-slate-100 text-[11px] font-medium flex items-center justify-center gap-1"
                    >
                      <Wand2 className="w-3.5 h-3.5" /> Vectorize 2D
                    </button>
                    <button
                      onClick={() => setShowVectorInfo(true)}
                      className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* SHAPE */}
              {selectedLayer.type === "shape" && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/6">
                  <label className="text-[10px] text-slate-500">
                    Fill
                    <input
                      type="color"
                      value={selectedLayer.color || "#0f766e"}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { color: e.target.value })
                      }
                      className="w-full h-7 mt-0.5 rounded border border-black/10"
                    />
                  </label>
                  <label className="text-[10px] text-slate-500">
                    Stroke px
                    <input
                      type="number"
                      min={0}
                      max={12}
                      value={selectedLayer.strokeWidth || 0}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          strokeWidth: Number(e.target.value),
                        })
                      }
                      className="w-full h-7 px-2 mt-0.5 rounded bg-white border border-black/10 text-xs font-mono"
                    />
                  </label>
                </div>
              )}

              {/* Common Transform Row */}
              <div className="space-y-2 pt-2 border-t border-black/6">
                <label className="block text-[10px] text-slate-600">
                  Opacity: {selectedLayer.opacity}%
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={selectedLayer.opacity}
                    onPointerDown={() => pushHistory()}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { opacity: Number(e.target.value) })
                    }
                    className="w-full accent-teal-600"
                  />
                </label>
                <label className="block text-[10px] text-slate-600">
                  Rotation: {selectedLayer.rotation}°
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={selectedLayer.rotation}
                    onPointerDown={() => pushHistory()}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { rotation: Number(e.target.value) })
                    }
                    className="w-full accent-teal-600"
                  />
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() =>
                      updateLayer(selectedLayer.id, { flipX: !selectedLayer.flipX }, true)
                    }
                    className="h-7 rounded border border-black/10 text-[10px] flex items-center justify-center gap-1"
                  >
                    <FlipHorizontal2 className="w-3 h-3" /> Flip X
                  </button>
                  <button
                    onClick={() =>
                      updateLayer(selectedLayer.id, { flipY: !selectedLayer.flipY }, true)
                    }
                    className="h-7 rounded border border-black/10 text-[10px] flex items-center justify-center gap-1"
                  >
                    <FlipVertical2 className="w-3 h-3" /> Flip Y
                  </button>
                  <button
                    onClick={() =>
                      updateLayer(selectedLayer.id, { shadow: !selectedLayer.shadow }, true)
                    }
                    className="h-7 rounded border border-black/10 text-[10px]"
                  >
                    Shadow
                  </button>
                </div>
              </div>
            </section>
          )}
        </aside>
      </main>

      {/* RIGHT-CLICK CONTEXT MENU */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.1 }}
            style={{
              position: "fixed",
              top:
                typeof window !== "undefined"
                  ? Math.min(contextMenu.y, window.innerHeight - 170)
                  : contextMenu.y,
              left:
                typeof window !== "undefined"
                  ? Math.min(contextMenu.x, window.innerWidth - 190)
                  : contextMenu.x,
              zIndex: 100,
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-44 rounded-2xl bg-white/95 backdrop-blur-xl border border-black/10 shadow-2xl p-1.5 text-xs"
          >
            {contextMenu.layerId && (
              <button
                onClick={() => {
                  copyLayer(contextMenu.layerId!);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 flex items-center justify-between text-left"
              >
                <span className="flex items-center gap-2">
                  <Copy className="w-3.5 h-3.5" /> Copy Layer
                </span>
                <span className="text-[10px] text-slate-400">Ctrl+C</span>
              </button>
            )}

            <button
              disabled={!clipboardLayer}
              onClick={() => {
                pasteLayer(activePanel.id);
                setContextMenu(null);
              }}
              className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 disabled:opacity-40 flex items-center justify-between text-left"
            >
              <span className="flex items-center gap-2">
                <Plus className="w-3.5 h-3.5" /> Paste Layer
              </span>
              <span className="text-[10px] text-slate-400">Ctrl+V</span>
            </button>

            {contextMenu.layerId && (
              <>
                <div className="my-1 h-px bg-black/8" />
                <button
                  onClick={() => {
                    deleteLayer(contextMenu.layerId!);
                    setContextMenu(null);
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 flex items-center justify-between text-left font-medium"
                >
                  <span className="flex items-center gap-2">
                    <Trash2 className="w-3.5 h-3.5" /> Delete Layer
                  </span>
                  <span className="text-[10px] text-rose-400">Del</span>
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* COPY / PASTE TOAST */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-medium shadow-xl"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* CROP PHOTO MODAL */}
      <AnimatePresence>
        {showCropModal && selectedLayer && selectedLayer.type === "image" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-semibold flex items-center gap-2">
                  <Crop className="w-5 h-5 text-teal-600" /> Crop Photo
                </h3>
                <button
                  onClick={() => setShowCropModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="h-56 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden p-4">
                <img
                  src={selectedLayer.src}
                  alt="Crop"
                  className="max-h-full max-w-full object-contain"
                  style={{
                    clipPath: `inset(${(selectedLayer.crop || DEFAULT_CROP).top}% ${
                      (selectedLayer.crop || DEFAULT_CROP).right
                    }% ${(selectedLayer.crop || DEFAULT_CROP).bottom}% ${
                      (selectedLayer.crop || DEFAULT_CROP).left
                    }%)`,
                  }}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "Reset", crop: { top: 0, right: 0, bottom: 0, left: 0 } },
                  { label: "1:1", crop: { top: 10, right: 10, bottom: 10, left: 10 } },
                  { label: "16:9", crop: { top: 20, right: 0, bottom: 20, left: 0 } },
                  { label: "4:5", crop: { top: 0, right: 15, bottom: 0, left: 15 } },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() =>
                      updateLayer(selectedLayer.id, { crop: preset.crop }, true)
                    }
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-[11px]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {(["top", "right", "bottom", "left"] as const).map((side) => (
                  <label key={side} className="capitalize">
                    {side}: {(selectedLayer.crop || DEFAULT_CROP)[side]}%
                    <input
                      type="range"
                      min={0}
                      max={45}
                      value={(selectedLayer.crop || DEFAULT_CROP)[side]}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          crop: {
                            ...(selectedLayer.crop || DEFAULT_CROP),
                            [side]: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full accent-teal-600"
                    />
                  </label>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => setShowCropModal(false)}
                  className="h-9 px-4 rounded-xl bg-teal-600 text-white text-xs font-semibold"
                >
                  Done
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VECTOR GENERATOR MODAL */}
      <AnimatePresence>
        {showVectorGenModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold">Generate Vector Image</h2>
                <button
                  onClick={() => setShowVectorGenModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <input
                  value={vecPrompt}
                  onChange={(e) => setVecPrompt(e.target.value)}
                  className="md:col-span-2 h-9 px-3 rounded-xl bg-slate-50 border border-black/10 text-xs"
                  placeholder="Enter vector prompt..."
                />
                <select
                  value={vecStyle}
                  onChange={(e) => setVecStyle(e.target.value as VectorStyle)}
                  className="h-9 px-2 rounded-xl bg-slate-50 border border-black/10 text-xs"
                >
                  {(["Botanical", "Geometric Badge", "Line Art", "Abstract Pattern", "Emblem"] as VectorStyle[]).map(
                    (s) => (
                      <option key={s}>{s}</option>
                    )
                  )}
                </select>
              </div>
              <div className="flex gap-4 text-xs">
                <label className="flex items-center gap-1.5">
                  Fill <input type="color" value={vecPrimary} onChange={(e) => setVecPrimary(e.target.value)} />
                </label>
                <label className="flex items-center gap-1.5">
                  Stroke <input type="color" value={vecStroke} onChange={(e) => setVecStroke(e.target.value)} />
                </label>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {vectorVariants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setVecSelectedVariantId(v.id)}
                    className={`p-2 rounded-xl border ${
                      vecSelectedVariantId === v.id
                        ? "border-teal-500 bg-teal-50"
                        : "border-black/10"
                    }`}
                  >
                    <div
                      className="w-full aspect-square [&>svg]:w-full [&>svg]:h-full"
                      dangerouslySetInnerHTML={{ __html: v.svg }}
                    />
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {dieline.panels.map((p) => {
                  const checked = vecTargetPanels.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() =>
                        setVecTargetPanels((prev) =>
                          prev.includes(p.id)
                            ? prev.length > 1
                              ? prev.filter((id) => id !== p.id)
                              : prev
                            : [...prev, p.id]
                        )
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] border ${
                        checked ? "bg-teal-600 text-white border-teal-600" : "bg-white border-black/10"
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 inline mr-1" />}
                      {p.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowVectorGenModal(false)}
                  className="h-9 px-4 rounded-xl bg-slate-100 text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={insertGeneratedVector}
                  className="h-9 px-4 rounded-xl bg-teal-600 text-white text-xs font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Vector
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI SUGGESTIONS MODAL */}
      <AnimatePresence>
        {showAiModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" /> AI Suggestions
                </h2>
                <button
                  onClick={() => setShowAiModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {aiLoading ? (
                <div className="py-10 text-center text-xs text-slate-500">Generating...</div>
              ) : (
                <div className="space-y-2.5">
                  {aiSuggestions.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-2xl bg-slate-50 border border-black/8 p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold">{s.title}</p>
                        <p className="text-[11px] text-slate-600">{s.description}</p>
                      </div>
                      <button
                        onClick={s.apply}
                        disabled={s.applied}
                        className={`h-8 px-3 rounded-xl text-xs font-semibold ${
                          s.applied ? "bg-emerald-100 text-emerald-700" : "bg-slate-900 text-white"
                        }`}
                      >
                        {s.applied ? "Applied ✓" : "Apply"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-black/8">
                <button
                  onClick={() => {
                    const next = aiSeed + 1;
                    setAiSeed(next);
                    setAiSuggestions(generateAiSuggestions(next));
                  }}
                  className="h-9 px-3 rounded-xl bg-slate-100 text-xs flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                </button>
                <button
                  onClick={() => aiSuggestions.forEach((s) => !s.applied && s.apply())}
                  className="h-9 px-4 rounded-xl bg-teal-600 text-white text-xs font-semibold"
                >
                  Apply All
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOCKUP MODAL */}
      <AnimatePresence>
        {showMockupModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-semibold">Mockup Preview</h2>
                <button
                  onClick={() => setShowMockupModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {["Studio Angle", "Lifestyle Table", "Top View", "Shelf Display"].map(
                  (scene, idx) => (
                    <motion.div
                      key={scene}
                      initial={{ opacity: 0, y: -14 }}
                      animate={{ opacity: mockupLoading ? 0.35 : 1, y: 0 }}
                      transition={{ delay: idx * 0.12 }}
                      className="rounded-2xl bg-slate-100 h-36 flex flex-col items-center justify-center"
                    >
                      <Box className="w-8 h-8 text-teal-700 mb-1" />
                      <span className="text-xs font-medium text-slate-600">{scene}</span>
                    </motion.div>
                  )
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VECTORIZE INFO */}
      <AnimatePresence>
        {showVectorInfo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl space-y-3">
              <h3 className="font-semibold text-sm">2D Image Vectorization ගැන</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Bitmap image එකක් high-contrast vector preview එකක් බවට හරවනවා. Production Bezier SVG tracing සඳහා Potrace / VTracer backend API එකක් සම්බන්ධ කළ හැක.
              </p>
              <button
                onClick={() => setShowVectorInfo(false)}
                className="w-full h-8 rounded-xl bg-slate-900 text-white text-xs"
              >
                හරි
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* EXPORT MODAL */}
      <AnimatePresence>
        {showExportModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-semibold">Export Dieline</h3>
                <button
                  onClick={() => setShowExportModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {(["PDF", "EPS", "AI"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => handleExport(fmt)}
                    className="h-20 rounded-2xl border border-black/10 hover:border-teal-500 hover:bg-teal-50 flex flex-col items-center justify-center gap-1"
                  >
                    <Download className="w-4 h-4 text-teal-700" />
                    <span className="text-sm font-bold">{fmt}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}