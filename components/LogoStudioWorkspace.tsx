"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  Type,
  Shapes,
  Calendar,
  RotateCw,
  RotateCcw,
  Download,
  ChevronDown,
  Eye,
  EyeOff,
  Trash2,
  Check,
  Crown,
  FolderPlus,
  X,
  Plus,
  Undo2,
  ImagePlus,
  Palette,
} from "lucide-react";

type FontOption = "serif" | "sans" | "georgia" | "mono";

interface StudioLayer {
  id: string;
  name: string;
  kind: "icon" | "main-text" | "slogan" | "estd" | "custom-text";
  visible: boolean;
  x: number;
  y: number;
  color: string;
  defaultColor: string;
  text?: string;
  fontSize?: number;
  defaultFontSize?: number;
  fontFamily?: FontOption;
  letterSpacing?: number;
  defaultLetterSpacing?: number;
  rotation?: number;
  scale?: number;
}

interface StudioSnapshot {
  layers: StudioLayer[];
  bgColor: string;
  bgImage: string | null;
  bgX: number;
  bgY: number;
  bgScale: number;
}

const FONT_LABELS: Record<FontOption, string> = {
  serif: "Frank Ruhl Libre",
  sans: "Plus Jakarta Sans",
  georgia: "Classic Georgia",
  mono: "Studio Mono",
};

const getFontClass = (font?: FontOption) => {
  switch (font) {
    case "serif":
      return "font-serif";
    case "mono":
      return "font-mono";
    case "georgia":
      return "font-[Georgia,serif]";
    default:
      return "font-sans";
  }
};

const INITIAL_LAYERS: StudioLayer[] = [
  {
    id: "layer-icon",
    name: "Brand Icon",
    kind: "icon",
    visible: true,
    x: 50,
    y: 34,
    color: "#171717",
    defaultColor: "#171717",
    rotation: 0,
    scale: 1,
  },
  {
    id: "layer-main",
    name: "Main Text",
    kind: "main-text",
    visible: true,
    x: 50,
    y: 57,
    color: "#111113",
    defaultColor: "#111113",
    text: "AMRITA",
    fontSize: 40,
    defaultFontSize: 40,
    fontFamily: "serif",
    letterSpacing: 6,
    defaultLetterSpacing: 6,
  },
  {
    id: "layer-slogan",
    name: "Slogan",
    kind: "slogan",
    visible: true,
    x: 50,
    y: 67,
    color: "#525252",
    defaultColor: "#525252",
    text: "ARTS AND DEVELOPMENT",
    fontSize: 12,
    defaultFontSize: 12,
    fontFamily: "sans",
    letterSpacing: 4,
    defaultLetterSpacing: 4,
  },
];

const HEX_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

export default function LogoStudioWorkspace() {
  const [layers, setLayers] = useState<StudioLayer[]>(INITIAL_LAYERS);
  const [selectedId, setSelectedId] = useState<string>("layer-icon");

  // Background state
  const [bgColor, setBgColor] = useState<string>("#FFFFFF");
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [bgX, setBgX] = useState<number>(50);
  const [bgY, setBgY] = useState<number>(50);
  const [bgScale, setBgScale] = useState<number>(100);

  // Undo history stack
  const [history, setHistory] = useState<StudioSnapshot[]>([]);

  // Input drafts & validation errors
  const [rotationInput, setRotationInput] = useState<string>("0");
  const [rotationError, setRotationError] = useState<string>("");
  const [scaleInput, setScaleInput] = useState<string>("100");
  const [scaleError, setScaleError] = useState<string>("");
  const [colorInput, setColorInput] = useState<string>("#171717");
  const [colorError, setColorError] = useState<string>("");
  const [bgColorInput, setBgColorInput] = useState<string>("#FFFFFF");
  const [bgColorError, setBgColorError] = useState<string>("");

  // Dropdowns & Modals
  const [showFreeMenu, setShowFreeMenu] = useState(false);
  const [showPremiumMenu, setShowPremiumMenu] = useState(false);
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const dragState = useRef<{
    target: "layer" | "bg";
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const selectedLayer = layers.find((l) => l.id === selectedId) || null;
  const isBgSelected = selectedId === "canvas-bg";

  useEffect(() => {
    if (selectedLayer) {
      setRotationInput(String(selectedLayer.rotation ?? 0));
      setRotationError("");
      setScaleInput(String(Math.round((selectedLayer.scale ?? 1) * 100)));
      setScaleError("");
      setColorInput(selectedLayer.color);
      setColorError("");
    }
  }, [
    selectedId,
    selectedLayer?.rotation,
    selectedLayer?.scale,
    selectedLayer?.color,
  ]);

  useEffect(() => {
    setBgColorInput(bgColor);
    setBgColorError("");
  }, [bgColor]);

  const pushHistory = useCallback(() => {
    setHistory((prev) => [
      ...prev.slice(-39),
      {
        layers: layers.map((l) => ({ ...l })),
        bgColor,
        bgImage,
        bgX,
        bgY,
        bgScale,
      },
    ]);
  }, [layers, bgColor, bgImage, bgX, bgY, bgScale]);

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setLayers(last.layers);
      setBgColor(last.bgColor);
      setBgImage(last.bgImage);
      setBgX(last.bgX);
      setBgY(last.bgY);
      setBgScale(last.bgScale);
      return prev.slice(0, -1);
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo]);

  const updateLayer = (
    id: string,
    patch: Partial<StudioLayer>,
    recordUndo = true
  ) => {
    if (recordUndo) pushHistory();
    setLayers((prev) =>
      prev.map((layer) => (layer.id === id ? { ...layer, ...patch } : layer))
    );
  };

  const handleRotationChange = (val: string) => {
    setRotationInput(val);
    if (val.trim() === "" || val === "-") {
      setRotationError("Invalid value (-180 to 180)");
      return;
    }
    const num = Number(val);
    if (Number.isNaN(num) || num < -180 || num > 180) {
      setRotationError("Invalid value: enter between -180 and 180");
      return;
    }
    setRotationError("");
    if (selectedLayer) updateLayer(selectedLayer.id, { rotation: num });
  };

  const handleScaleChange = (val: string) => {
    setScaleInput(val);
    if (val.trim() === "") {
      setScaleError("Invalid value (50 to 160)");
      return;
    }
    const num = Number(val);
    if (Number.isNaN(num) || num < 50 || num > 160) {
      setScaleError("Invalid value: enter between 50% and 160%");
      return;
    }
    setScaleError("");
    if (selectedLayer) updateLayer(selectedLayer.id, { scale: num / 100 });
  };

  const handleColorInputChange = (val: string) => {
    setColorInput(val);
    if (!HEX_REGEX.test(val.trim())) {
      setColorError("Invalid value: use hex code (e.g. #171717)");
      return;
    }
    setColorError("");
    if (selectedLayer) updateLayer(selectedLayer.id, { color: val.trim() });
  };

  const handleBgColorInputChange = (val: string) => {
    setBgColorInput(val);
    if (!HEX_REGEX.test(val.trim())) {
      setBgColorError("Invalid value: use hex code (e.g. #FFFFFF)");
      return;
    }
    setBgColorError("");
    pushHistory();
    setBgColor(val.trim());
  };

  const handleAddCustomText = () => {
    pushHistory();
    const count = layers.filter((l) => l.kind === "custom-text").length + 1;
    const newLayer: StudioLayer = {
      id: `custom-${Date.now()}`,
      name: `Extra Text ${count}`,
      kind: "custom-text",
      visible: true,
      x: 50,
      y: 78,
      color: "#262626",
      defaultColor: "#262626",
      text: "CREATIVE STUDIO",
      fontSize: 14,
      defaultFontSize: 14,
      fontFamily: "sans",
      letterSpacing: 2,
      defaultLetterSpacing: 2,
    };
    setLayers((prev) => [...prev, newLayer]);
    setSelectedId(newLayer.id);
  };

  const handleAddEstdYear = () => {
    pushHistory();
    const existing = layers.find((l) => l.kind === "estd");
    if (existing) {
      setSelectedId(existing.id);
      updateLayer(existing.id, { visible: true, x: 50, y: 76 }, false);
      return;
    }

    const estdLayer: StudioLayer = {
      id: "layer-estd",
      name: "ESTD Year",
      kind: "estd",
      visible: true,
      x: 50,
      y: 76,
      color: "#737373",
      defaultColor: "#737373",
      text: "ESTD. 2026",
      fontSize: 11,
      defaultFontSize: 11,
      fontFamily: "serif",
      letterSpacing: 4,
      defaultLetterSpacing: 4,
    };
    setLayers((prev) => [...prev, estdLayer]);
    setSelectedId(estdLayer.id);
  };

  const deleteLayer = (id: string) => {
    pushHistory();
    setLayers((prev) => prev.filter((l) => l.id !== id));
    if (selectedId === id) setSelectedId("layer-icon");
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    pushHistory();
    setBgImage(URL.createObjectURL(file));
    setBgX(50);
    setBgY(50);
    setBgScale(100);
    setSelectedId("canvas-bg");
    e.target.value = "";
  };

  const handleLayerPointerDown = (
    e: React.PointerEvent,
    layer: StudioLayer
  ) => {
    e.stopPropagation();
    setSelectedId(layer.id);
    pushHistory();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragState.current = {
      target: "layer",
      id: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.x,
      origY: layer.y,
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent) => {
    if (bgImage) {
      setSelectedId("canvas-bg");
      pushHistory();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      dragState.current = {
        target: "bg",
        id: "canvas-bg",
        startX: e.clientX,
        startY: e.clientY,
        origX: bgX,
        origY: bgY,
      };
    } else {
      setSelectedId("canvas-bg");
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const dxPct = ((e.clientX - dragState.current.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragState.current.startY) / rect.height) * 100;

    if (dragState.current.target === "layer") {
      updateLayer(
        dragState.current.id,
        {
          x: Math.max(5, Math.min(95, dragState.current.origX + dxPct)),
          y: Math.max(5, Math.min(95, dragState.current.origY + dyPct)),
        },
        false
      );
    } else {
      setBgX(Math.max(0, Math.min(100, dragState.current.origX + dxPct)));
      setBgY(Math.max(0, Math.min(100, dragState.current.origY + dyPct)));
    }
  };

  const handlePointerUp = () => {
    dragState.current = null;
  };

  return (
    <div className="relative min-h-screen w-full bg-white text-neutral-900 overflow-x-hidden">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-24 z-30 bg-gradient-to-b from-black/55 via-black/15 to-transparent" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(92,169,173,0.08),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(0,0,0,0.03),transparent_50%)]" />

      <div className="relative z-10 max-w-[1440px] mx-auto pt-24 pb-10 px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT PANEL: Layers + Background Layer + Undo */}
        <aside className="lg:col-span-3 rounded-3xl glass-card p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 flex items-center gap-2">
              <Layers className="w-4 h-4 text-neutral-700" />
              <span>Logo Layers</span>
            </h2>

            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              title="Undo (Ctrl+Z / Cmd+Z)"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white border border-black/10 text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
            >
              <Undo2 className="w-3 h-3" />
              <span>Undo</span>
            </button>
          </div>

          <div className="space-y-2">
            {layers.map((layer) => {
              const isSelected = layer.id === selectedId;
              const isCore =
                layer.kind === "icon" ||
                layer.kind === "main-text" ||
                layer.kind === "slogan";

              return (
                <div
                  key={layer.id}
                  onClick={() => setSelectedId(layer.id)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs cursor-pointer transition-all border ${
                    isSelected
                      ? "bg-neutral-900 text-white border-neutral-900 shadow-md"
                      : "bg-white/60 hover:bg-white text-neutral-800 border-black/[0.06]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    {layer.kind === "icon" ? (
                      <Shapes className="w-3.5 h-3.5 shrink-0" />
                    ) : layer.kind === "estd" ? (
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Type className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="font-medium truncate">{layer.name}</span>
                  </div>

                  <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(layer.id, { visible: !layer.visible })
                      }
                      className={`p-1 rounded-lg cursor-pointer ${
                        isSelected
                          ? "hover:bg-white/15"
                          : "hover:bg-black/5 text-neutral-500"
                      }`}
                    >
                      {layer.visible ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 opacity-45" />
                      )}
                    </button>

                    {!isCore && (
                      <button
                        type="button"
                        onClick={() => deleteLayer(layer.id)}
                        className={`p-1 rounded-lg cursor-pointer ${
                          isSelected
                            ? "hover:bg-red-500/80"
                            : "hover:bg-red-50 text-red-500"
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Canvas Background Layer Item */}
            <div
              onClick={() => setSelectedId("canvas-bg")}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs cursor-pointer transition-all border ${
                isBgSelected
                  ? "bg-neutral-900 text-white border-neutral-900 shadow-md"
                  : "bg-white/60 hover:bg-white text-neutral-800 border-black/[0.06]"
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <Palette className="w-3.5 h-3.5 shrink-0" />
                <span className="font-medium truncate">Canvas Background</span>
              </div>
              <span
                className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                style={{ backgroundColor: bgColor }}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-black/[0.07] grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleAddCustomText}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-white/80 hover:bg-white border border-black/[0.08] text-xs font-medium text-neutral-800 transition-all shadow-sm cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#5CA9AD]" />
              <span>Add Text</span>
            </button>

            <button
              type="button"
              onClick={handleAddEstdYear}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-white/80 hover:bg-white border border-black/[0.08] text-xs font-medium text-neutral-800 transition-all shadow-sm cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-[#5CA9AD]" />
              <span>ESTD Year</span>
            </button>
          </div>
        </aside>

        {/* CENTER: White Glass Logo Canvas */}
        <main className="lg:col-span-5 flex flex-col items-center">
          <div
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{ backgroundColor: bgColor }}
            className={`relative w-full max-w-[520px] aspect-square rounded-[36px] border border-black/[0.08] shadow-[0_24px_70px_rgba(0,0,0,0.07)] overflow-hidden select-none ${
              bgImage ? "cursor-grab active:cursor-grabbing" : ""
            }`}
          >
            {bgImage && (
              <img
                src={bgImage}
                alt="Canvas Background"
                draggable={false}
                style={{
                  left: `${bgX}%`,
                  top: `${bgY}%`,
                  transform: `translate(-50%, -50%) scale(${bgScale / 100})`,
                }}
                className="pointer-events-none absolute w-full h-full object-cover"
              />
            )}

            {!bgImage && (
              <div className="pointer-events-none absolute inset-0 opacity-[0.35] bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:20px_20px]" />
            )}

            {layers.map((layer) => {
              if (!layer.visible) return null;
              const isSelected = layer.id === selectedId;

              return (
                <div
                  key={layer.id}
                  onPointerDown={(e) => handleLayerPointerDown(e, layer)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(layer.id);
                  }}
                  style={{
                    left: `${layer.x}%`,
                    top: `${layer.y}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                  className={`absolute touch-none cursor-move px-2 py-1 rounded-xl transition-shadow ${
                    isSelected
                      ? "ring-2 ring-[#5CA9AD] ring-offset-4 bg-white/40 backdrop-blur-xs"
                      : "hover:ring-1 hover:ring-black/15"
                  }`}
                >
                  {layer.kind === "icon" ? (
                    <div
                      style={{
                        transform: `rotate(${layer.rotation || 0}deg) scale(${
                          layer.scale || 1
                        })`,
                      }}
                      className="transition-transform duration-150"
                    >
                      <svg
                        width="86"
                        height="86"
                        viewBox="0 0 100 100"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <circle
                          cx="50"
                          cy="50"
                          r="42"
                          stroke={layer.color}
                          strokeWidth="2.5"
                        />
                        <path
                          d="M50 18C62 32 68 46 50 82C32 46 38 32 50 18Z"
                          stroke={layer.color}
                          strokeWidth="2.5"
                          fill={layer.color}
                          fillOpacity="0.12"
                        />
                        <path
                          d="M22 54C36 44 64 44 78 54"
                          stroke={layer.color}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  ) : (
                    <p
                      style={{
                        color: layer.color,
                        fontSize: `${layer.fontSize || 24}px`,
                        letterSpacing: `${layer.letterSpacing || 0}px`,
                      }}
                      className={`whitespace-pre-wrap leading-tight text-center ${getFontClass(
                        layer.fontFamily
                      )}`}
                    >
                      {layer.text}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-[11px] text-neutral-400">
            Click any component on canvas to select &bull; Press Ctrl/Cmd + Z to
            undo
          </p>
        </main>

        {/* RIGHT PANEL: Properties + Background + Download */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-3xl glass-card p-5">
            {isBgSelected ? (
              <div className="space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5CA9AD]">
                  Canvas Background
                </p>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs text-neutral-600">
                      Background Color
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        pushHistory();
                        setBgColor("#FFFFFF");
                      }}
                      title="Reset background color"
                      className="text-[11px] text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => {
                        pushHistory();
                        setBgColor(e.target.value);
                      }}
                      className="w-10 h-9 rounded-xl border border-black/10 cursor-pointer bg-transparent shrink-0"
                    />
                    <input
                      type="text"
                      value={bgColorInput}
                      onChange={(e) => handleBgColorInputChange(e.target.value)}
                      placeholder="#FFFFFF"
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-black/10 text-xs font-mono text-neutral-800 outline-none focus:border-[#5CA9AD]"
                    />
                  </div>
                  {bgColorError && (
                    <p className="mt-1 text-[11px] text-red-500 font-medium">
                      {bgColorError}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-black/[0.07] space-y-3">
                  <input
                    ref={bgInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBgImageUpload}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => bgInputRef.current?.click()}
                      className="flex-1 py-2 px-3 rounded-xl bg-white hover:bg-neutral-50 border border-black/10 text-xs font-medium text-neutral-800 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5 text-[#5CA9AD]" />
                      <span>{bgImage ? "Replace Image" : "Upload Image"}</span>
                    </button>

                    {bgImage && (
                      <button
                        type="button"
                        onClick={() => {
                          pushHistory();
                          setBgImage(null);
                        }}
                        className="py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-medium cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {bgImage && (
                    <div className="space-y-3 pt-1">
                      <div className="flex items-center justify-between text-xs text-neutral-600">
                        <span>Background Scale ({bgScale}%)</span>
                        <button
                          type="button"
                          onClick={() => {
                            pushHistory();
                            setBgX(50);
                            setBgY(50);
                            setBgScale(100);
                          }}
                          className="text-[11px] text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Reset Pos</span>
                        </button>
                      </div>
                      <input
                        type="range"
                        min={60}
                        max={200}
                        value={bgScale}
                        onChange={(e) => setBgScale(Number(e.target.value))}
                        className="w-full accent-[#5CA9AD]"
                      />
                      <p className="text-[11px] text-neutral-400">
                        Drag directly on the canvas to reposition the background
                        image.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : !selectedLayer ? (
              <div className="py-10 text-center text-xs text-neutral-400">
                Select a Layer on Canvas
              </div>
            ) : selectedLayer.kind === "icon" ? (
              <div className="space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5CA9AD]">
                  Icon Properties
                </p>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs text-neutral-600">
                      Icon Color
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(selectedLayer.id, {
                          color: selectedLayer.defaultColor,
                        })
                      }
                      className="text-[11px] text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={selectedLayer.color}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { color: e.target.value })
                      }
                      className="w-10 h-9 rounded-xl border border-black/10 cursor-pointer bg-transparent shrink-0"
                    />
                    <input
                      type="text"
                      value={colorInput}
                      onChange={(e) => handleColorInputChange(e.target.value)}
                      placeholder="#171717"
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-black/10 text-xs font-mono text-neutral-800 outline-none focus:border-[#5CA9AD]"
                    />
                  </div>
                  {colorError && (
                    <p className="mt-1 text-[11px] text-red-500 font-medium">
                      {colorError}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs text-neutral-600 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Icon Rotation (°)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(selectedLayer.id, { rotation: 0 })
                      }
                      className="text-[11px] text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={selectedLayer.rotation || 0}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          rotation: Number(e.target.value),
                        })
                      }
                      className="flex-1 accent-[#5CA9AD]"
                    />
                    <input
                      type="text"
                      value={rotationInput}
                      onChange={(e) => handleRotationChange(e.target.value)}
                      className="w-16 px-2 py-1.5 rounded-xl bg-white border border-black/10 text-xs text-center font-mono outline-none focus:border-[#5CA9AD]"
                    />
                  </div>
                  {rotationError && (
                    <p className="mt-1 text-[11px] text-red-500 font-medium">
                      {rotationError}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs text-neutral-600 mb-1.5">
                    <span>Icon Scale (%)</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(selectedLayer.id, { scale: 1 })
                      }
                      className="text-[11px] text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="range"
                      min={50}
                      max={160}
                      value={Math.round((selectedLayer.scale || 1) * 100)}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          scale: Number(e.target.value) / 100,
                        })
                      }
                      className="flex-1 accent-[#5CA9AD]"
                    />
                    <input
                      type="text"
                      value={scaleInput}
                      onChange={(e) => handleScaleChange(e.target.value)}
                      className="w-16 px-2 py-1.5 rounded-xl bg-white border border-black/10 text-xs text-center font-mono outline-none focus:border-[#5CA9AD]"
                    />
                  </div>
                  {scaleError && (
                    <p className="mt-1 text-[11px] text-red-500 font-medium">
                      {scaleError}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5CA9AD]">
                  {selectedLayer.name} Properties
                </p>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs text-neutral-600">
                      Text Content
                    </label>
                    <span className="text-[10px] text-neutral-400">
                      Press Enter for new line
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={selectedLayer.text || ""}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { text: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-black/10 text-sm text-neutral-900 outline-none focus:border-[#5CA9AD] resize-y"
                  />
                </div>

                <div>
                  <label className="text-xs text-neutral-600 block mb-1.5">
                    Font
                  </label>
                  <select
                    value={selectedLayer.fontFamily || "sans"}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, {
                        fontFamily: e.target.value as FontOption,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-black/10 text-xs text-neutral-800 outline-none"
                  >
                    {(Object.keys(FONT_LABELS) as FontOption[]).map((f) => (
                      <option key={f} value={f}>
                        {FONT_LABELS[f]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs text-neutral-600">Color</label>
                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(selectedLayer.id, {
                          color: selectedLayer.defaultColor,
                        })
                      }
                      className="text-[11px] text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={selectedLayer.color}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { color: e.target.value })
                      }
                      className="w-10 h-9 rounded-xl border border-black/10 cursor-pointer bg-transparent shrink-0"
                    />
                    <input
                      type="text"
                      value={colorInput}
                      onChange={(e) => handleColorInputChange(e.target.value)}
                      placeholder="#111113"
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-black/10 text-xs font-mono text-neutral-800 outline-none focus:border-[#5CA9AD]"
                    />
                  </div>
                  {colorError && (
                    <p className="mt-1 text-[11px] text-red-500 font-medium">
                      {colorError}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs text-neutral-600 mb-1">
                    <span>Font Size ({selectedLayer.fontSize || 24}px)</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(selectedLayer.id, {
                          fontSize: selectedLayer.defaultFontSize ?? 24,
                        })
                      }
                      className="text-[11px] text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={64}
                    value={selectedLayer.fontSize || 24}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, {
                        fontSize: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#5CA9AD]"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs text-neutral-600 mb-1">
                    <span>
                      Letter Spacing ({selectedLayer.letterSpacing || 0}px)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(selectedLayer.id, {
                          letterSpacing: selectedLayer.defaultLetterSpacing ?? 0,
                        })
                      }
                      className="text-[11px] text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={14}
                    value={selectedLayer.letterSpacing || 0}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, {
                        letterSpacing: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#5CA9AD]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Download & Create Your Brand */}
          <div className="rounded-3xl glass-card p-5 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
              Export & Brand
            </p>

            <div className="relative">
              <div className="flex rounded-2xl overflow-hidden border border-black/10 bg-white/90 shadow-sm">
                <button
                  type="button"
                  onClick={() => alert("Downloading Free PDF Version...")}
                  className="flex-1 py-2.5 px-4 text-xs font-medium text-neutral-800 flex items-center justify-center gap-2 hover:bg-neutral-50 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Free Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowFreeMenu((v) => !v);
                    setShowPremiumMenu(false);
                  }}
                  aria-label="Free download formats"
                  className="px-3 border-l border-black/10 hover:bg-neutral-100 text-neutral-600 flex items-center justify-center cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              <AnimatePresence>
                {showFreeMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="mt-2 p-2 rounded-2xl bg-white/95 backdrop-blur-xl border border-black/10 shadow-lg"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowFreeMenu(false);
                        alert("Downloading Free PDF Version...");
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-neutral-100 text-xs text-neutral-800 cursor-pointer"
                    >
                      <span className="font-medium">PDF Version</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-200 text-neutral-700">
                        Free
                      </span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative">
              <div className="flex rounded-2xl overflow-hidden bg-neutral-900 text-white shadow-md">
                <button
                  type="button"
                  onClick={() => setShowPremiumMenu((v) => !v)}
                  className="flex-1 py-2.5 px-4 text-xs font-medium flex items-center justify-center gap-2 hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <Crown className="w-3.5 h-3.5 text-amber-300" />
                  <span>Premium Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPremiumMenu((v) => !v);
                    setShowFreeMenu(false);
                  }}
                  aria-label="Premium download formats"
                  className="px-3 border-l border-white/15 hover:bg-neutral-800 flex items-center justify-center cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              <AnimatePresence>
                {showPremiumMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="mt-2 p-3.5 rounded-2xl bg-white/95 backdrop-blur-xl border border-black/10 shadow-xl space-y-2.5"
                  >
                    <p className="text-[11px] font-medium text-neutral-500">
                      Included in Premium Package:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {["JPEG", "PNG", "EPS", "PDF", "Social Media", "SVG"].map(
                        (fmt) => (
                          <span
                            key={fmt}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-neutral-100 text-neutral-800 border border-black/5"
                          >
                            <Check className="w-3 h-3 text-[#5CA9AD]" />
                            {fmt}
                          </span>
                        )
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPremiumMenu(false);
                        alert(
                          "Downloading Full Brand Package (JPEG, PNG, EPS, PDF, Social Media, SVG)..."
                        );
                      }}
                      className="w-full py-2 rounded-xl bg-[#5CA9AD] hover:bg-[#4e999d] text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                      Download All Formats
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setShowSavePrompt(true)}
              className="w-full py-2.5 px-4 rounded-2xl bg-[#5CA9AD] hover:bg-[#4f9a9e] text-white text-xs font-medium flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Create Your Brand</span>
            </button>

            {savedNotice && (
              <p className="text-[11px] text-center text-teal-700 font-medium">
                ✓ Saved to your files in My Projects
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Save to My Projects Confirmation Modal */}
      <AnimatePresence>
        {showSavePrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSavePrompt(false)}
            className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-white/85 backdrop-blur-2xl border border-white shadow-2xl p-6 text-neutral-900 relative"
            >
              <button
                type="button"
                onClick={() => setShowSavePrompt(false)}
                className="absolute top-4 right-4 w-7 h-7 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <p className="text-[11px] uppercase tracking-[0.18em] text-[#5CA9AD] font-semibold mb-1">
                Create Your Brand
              </p>
              <h3 className="text-lg font-medium mb-2">
                Save to My Projects?
              </h3>
              <p className="text-xs text-neutral-600 leading-relaxed mb-5">
                මෙම logo එක ඔබේ files වල <strong>My Projects</strong> වෙත save
                කරන්නද?
              </p>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowSavePrompt(false);
                    setSavedNotice(true);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium cursor-pointer transition-colors"
                >
                  Save to My Projects
                </button>
                <button
                  type="button"
                  onClick={() => setShowSavePrompt(false)}
                  className="px-4 py-2.5 rounded-xl bg-black/5 hover:bg-black/10 text-neutral-700 text-xs font-medium cursor-pointer transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}