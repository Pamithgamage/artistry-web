"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
  Type,
  ImagePlus,
  Layers,
  Download,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Crop,
  Sliders,
  Sparkles,
  Palette,
  RotateCcw,
  Lock,
  Unlock,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo2,
  Wand2,
  X,
  GripVertical,
  FlipHorizontal,
  FlipVertical,
  Shapes,
  Paintbrush,
  Eraser,
  FolderOpen,
  MousePointer,
  Pencil,
  PenTool,
  Square,
  Circle,
  Triangle,
  Star,
  Hexagon,
  Scissors,
} from "lucide-react";

interface CanvasPreset {
  id: string;
  label: string;
  tooltip: string;
  width: number;
  height: number;
}

const CANVAS_PRESETS: CanvasPreset[] = [
  {
    id: "ig-post",
    label: "1:1",
    tooltip: "Instagram Post (1080 × 1080)",
    width: 1080,
    height: 1080,
  },
  {
    id: "yt-thumb",
    label: "16:9",
    tooltip: "YouTube Thumbnail (1280 × 720)",
    width: 1280,
    height: 720,
  },
  {
    id: "fb-portrait",
    label: "4:5",
    tooltip: "Instagram / Facebook Portrait (1080 × 1350)",
    width: 1080,
    height: 1350,
  },
  {
    id: "fb-feed",
    label: "1.91:1",
    tooltip: "Facebook Feed Post (1200 × 630)",
    width: 1200,
    height: 630,
  },
  {
    id: "story",
    label: "9:16",
    tooltip: "Instagram / TikTok Story (1080 × 1920)",
    width: 1080,
    height: 1920,
  },
];

type TextEffect = "none" | "shadow" | "glow" | "glass" | "outline";
type CropShape = "rect" | "rounded" | "circle";
type ShapeKind = "rect" | "circle" | "triangle" | "star" | "hexagon";
type ToolMode = "select" | "brush" | "eraser";
type BrushKind = "pencil" | "pen" | "paintbrush";

interface BaseLayer {
  id: string;
  name: string;
  type: "text" | "image" | "shape" | "drawing";
  x: number;
  y: number;
  visible: boolean;
  locked: boolean;
}

interface TextLayer extends BaseLayer {
  type: "text";
  text: string;
  fontSize: number;
  defaultFontSize: number;
  color: string;
  defaultColor: string;
  fontFamily: "sans" | "serif";
  align: "left" | "center" | "right";
  effect: TextEffect;
}

interface ImageLayer extends BaseLayer {
  type: "image";
  src: string;
  widthPct: number;
  flipX: boolean;
  flipY: boolean;
  cropShape: CropShape;
  cropTop: number;
  cropRight: number;
  cropBottom: number;
  cropLeft: number;
  brightness: number;
  contrast: number;
  saturate: number;
  sepia: number;
  blur: number;
}

interface ShapeLayer extends BaseLayer {
  type: "shape";
  shapeKind: ShapeKind;
  sizePx: number;
  fillColor: string;
  imageSrc?: string;
}

interface DrawingLayer extends BaseLayer {
  type: "drawing";
  src: string;
  brushKind: BrushKind;
}

type Layer = TextLayer | ImageLayer | ShapeLayer | DrawingLayer;

interface StudioSnapshot {
  layers: Layer[];
  bgColor: string;
  bgImage: string | null;
  bgX: number;
  bgY: number;
  bgScale: number;
}

interface ImprovedVariation {
  id: string;
  label: string;
  bgColor: string;
  headlineColor: string;
  subtextColor: string;
  headline: string;
  subtext: string;
  fontStyle: "serif" | "sans";
}

const HEX_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

function isDarkColor(hex: string): boolean {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
}

const getShapeClipPath = (kind: ShapeKind): string => {
  switch (kind) {
    case "circle":
      return "circle(50% at 50% 50%)";
    case "triangle":
      return "polygon(50% 4%, 4% 96%, 96% 96%)";
    case "star":
      return "polygon(50% 2%, 63% 36%, 98% 36%, 70% 58%, 80% 94%, 50% 73%, 20% 94%, 30% 58%, 2% 36%, 37% 36%)";
    case "hexagon":
      return "polygon(25% 5%, 75% 5%, 98% 50%, 75% 95%, 25% 95%, 2% 50%)";
    default:
      return "inset(0% round 16px)";
  }
};

const ShapeIcon = ({
  kind,
  className = "w-3.5 h-3.5",
}: {
  kind: ShapeKind;
  className?: string;
}) => {
  switch (kind) {
    case "circle":
      return <Circle className={className} />;
    case "triangle":
      return <Triangle className={className} />;
    case "star":
      return <Star className={className} />;
    case "hexagon":
      return <Hexagon className={className} />;
    default:
      return <Square className={className} />;
  }
};

export default function SocialMediaWorkspace() {
  const [preset, setPreset] = useState<CanvasPreset>(CANVAS_PRESETS[0]);
  const [bgColor, setBgColor] = useState<string>("#FFFFFF");
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [bgX, setBgX] = useState<number>(50);
  const [bgY, setBgY] = useState<number>(50);
  const [bgScale, setBgScale] = useState<number>(100);

  const [layers, setLayers] = useState<Layer[]>([
    {
      id: "layer-text-1",
      name: "Headline",
      type: "text",
      text: "Crafted for\nYour Brand",
      x: 50,
      y: 42,
      visible: true,
      locked: false,
      fontSize: 34,
      defaultFontSize: 34,
      color: "#111113",
      defaultColor: "#111113",
      fontFamily: "serif",
      align: "center",
      effect: "none",
    },
    {
      id: "layer-text-2",
      name: "Subtext",
      type: "text",
      text: "Minimal design, maximum impact.",
      x: 50,
      y: 60,
      visible: true,
      locked: false,
      fontSize: 15,
      defaultFontSize: 15,
      color: "#525252",
      defaultColor: "#525252",
      fontFamily: "sans",
      align: "center",
      effect: "none",
    },
  ]);

  const [selectedId, setSelectedId] = useState<string | null>("layer-text-1");
  const [activeTab, setActiveTab] = useState<"crop" | "color">("crop");
  const [history, setHistory] = useState<StudioSnapshot[]>([]);

  // Brush & Eraser State
  const [toolMode, setToolMode] = useState<ToolMode>("select");
  const [brushKind, setBrushKind] = useState<BrushKind>("pen");
  const [brushColor, setBrushColor] = useState<string>("#5CA9AD");
  const [brushSize, setBrushSize] = useState<number>(10);
  const [activeBrushLayerId, setActiveBrushLayerId] = useState<string | null>(
    null
  );
  const [erasingLayerId, setErasingLayerId] = useState<string | null>(null);

  const [improvedResults, setImprovedResults] = useState<ImprovedVariation[]>(
    []
  );
  const [openedVariation, setOpenedVariation] =
    useState<ImprovedVariation | null>(null);

  const [colorInput, setColorInput] = useState<string>("#111113");
  const [colorError, setColorError] = useState<string>("");
  const [bgColorInput, setBgColorInput] = useState<string>("#FFFFFF");
  const [bgColorError, setBgColorError] = useState<string>("");

  const canvasRef = useRef<HTMLDivElement>(null);
  const tempDrawCanvasRef = useRef<HTMLCanvasElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const openImageInputRef = useRef<HTMLInputElement>(null);
  const shapeImageInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const isDrawing = useRef<boolean>(false);
  const erasePoints = useRef<{ x: number; y: number }[]>([]);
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

  const ratio = preset.width / preset.height;
  const maxBox = 430;
  const previewW = ratio >= 1 ? maxBox : Math.round(maxBox * ratio);
  const previewH = ratio >= 1 ? Math.round(maxBox / ratio) : maxBox;

  useEffect(() => {
    if (selectedLayer && selectedLayer.type === "text") {
      setColorInput(selectedLayer.color);
      setColorError("");
    }
  }, [selectedId, selectedLayer]);

  useEffect(() => {
    setBgColorInput(bgColor);
    setBgColorError("");
  }, [bgColor]);

  // Switch tool helper: resets activeBrushLayerId whenever leaving brush mode
  const switchToolMode = (mode: ToolMode) => {
    if (mode !== "brush") {
      setActiveBrushLayerId(null);
    }
    setToolMode(mode);
  };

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
    patch: Partial<Layer>,
    recordUndo = true
  ) => {
    if (recordUndo) pushHistory();
    setLayers((prev) =>
      prev.map((layer) =>
        layer.id === id ? ({ ...layer, ...patch } as Layer) : layer
      )
    );
  };

  const handleOpenImageToEdit = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      pushHistory();
      setPreset({
        id: "original",
        label: "Original",
        tooltip: `Original Image (${img.naturalWidth} × ${img.naturalHeight})`,
        width: img.naturalWidth || 1080,
        height: img.naturalHeight || 1080,
      });
      setBgImage(url);
      setBgX(50);
      setBgY(50);
      setBgScale(100);
      setSelectedId("canvas-bg");
    };
    img.src = url;
    e.target.value = "";
  };

  const addTextLayer = () => {
    pushHistory();
    switchToolMode("select");
    const newLayer: TextLayer = {
      id: `text-${Date.now()}`,
      name: `Text ${layers.filter((l) => l.type === "text").length + 1}`,
      type: "text",
      text: "New Post Text",
      x: 50,
      y: 66,
      visible: true,
      locked: false,
      fontSize: 22,
      defaultFontSize: 22,
      color: isDarkColor(bgColor) ? "#FFFFFF" : "#171717",
      defaultColor: isDarkColor(bgColor) ? "#FFFFFF" : "#171717",
      fontFamily: "sans",
      align: "center",
      effect: "none",
    };
    setLayers((prev) => [...prev, newLayer]);
    setSelectedId(newLayer.id);
  };

  const addShapeLayer = () => {
    pushHistory();
    switchToolMode("select");
    const newShape: ShapeLayer = {
      id: `shape-${Date.now()}`,
      name: `Circle Shape`,
      type: "shape",
      shapeKind: "circle",
      sizePx: 140,
      fillColor: "#5CA9AD",
      x: 50,
      y: 50,
      visible: true,
      locked: false,
    };
    setLayers((prev) => [...prev, newShape]);
    setSelectedId(newShape.id);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    pushHistory();
    switchToolMode("select");
    const url = URL.createObjectURL(file);
    const newLayer: ImageLayer = {
      id: `img-${Date.now()}`,
      name: file.name.slice(0, 16),
      type: "image",
      src: url,
      x: 50,
      y: 50,
      visible: true,
      locked: false,
      widthPct: 55,
      flipX: false,
      flipY: false,
      cropShape: "rounded",
      cropTop: 0,
      cropRight: 0,
      cropBottom: 0,
      cropLeft: 0,
      brightness: 100,
      contrast: 100,
      saturate: 100,
      sepia: 0,
      blur: 0,
    };
    setLayers((prev) => [...prev, newLayer]);
    setSelectedId(newLayer.id);
    setActiveTab("crop");
    e.target.value = "";
  };

  const handleRemoveImageBackground = (layer: ImageLayer) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth || img.width;
      c.height = img.naturalHeight || img.height;
      const ctx = c.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, c.width, c.height);
      const data = imgData.data;

      const bgR = data[0];
      const bgG = data[1];
      const bgB = data[2];
      const threshold = 48;

      for (let i = 0; i < data.length; i += 4) {
        const dr = data[i] - bgR;
        const dg = data[i + 1] - bgG;
        const db = data[i + 2] - bgB;
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);
        if (dist < threshold) {
          data[i + 3] = 0;
        } else if (dist < threshold + 20) {
          data[i + 3] = Math.round(((dist - threshold) / 20) * 255);
        }
      }

      ctx.putImageData(imgData, 0, 0);
      updateLayer(layer.id, { src: c.toDataURL("image/png") });
    };
    img.src = layer.src;
  };

  const handleShapeImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedLayer || selectedLayer.type !== "shape") return;
    const url = URL.createObjectURL(file);
    updateLayer(selectedLayer.id, { imageSrc: url });
    e.target.value = "";
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    pushHistory();
    switchToolMode("select");
    setBgImage(URL.createObjectURL(file));
    setBgX(50);
    setBgY(50);
    setBgScale(100);
    setSelectedId("canvas-bg");
    e.target.value = "";
  };

  const moveLayer = (id: string, direction: "up" | "down") => {
    pushHistory();
    setLayers((prev) => {
      const idx = prev.findIndex((l) => l.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === "up" ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
  };

  const deleteLayer = (id: string) => {
    pushHistory();
    setLayers((prev) => prev.filter((l) => l.id !== id));
    if (selectedId === id) setSelectedId(null);
    if (activeBrushLayerId === id) setActiveBrushLayerId(null);
  };

  const handleColorInputChange = (val: string) => {
    setColorInput(val);
    if (!HEX_REGEX.test(val.trim())) {
      setColorError("Invalid value: use hex code (e.g. #111113)");
      return;
    }
    setColorError("");
    if (selectedLayer && selectedLayer.type === "text") {
      updateLayer(selectedLayer.id, { color: val.trim() });
    }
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

  // Drawing & Point-by-Point Eraser Handlers
  const getDrawCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = tempDrawCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDrawDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (toolMode === "select") return;
    const canvas = tempDrawCanvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    isDrawing.current = true;
    const { x, y } = getDrawCoords(e);
    erasePoints.current = [{ x, y }];

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (toolMode === "brush") {
      // If an active brush layer exists for this session, preload it so strokes stay on ONE layer
      const existingBrushLayer = layers.find(
        (l): l is DrawingLayer =>
          l.id === activeBrushLayerId && l.type === "drawing"
      );

      if (existingBrushLayer) {
        const img = new Image();
        img.src = existingBrushLayer.src;
        if (img.complete) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        setErasingLayerId(existingBrushLayer.id);
      }

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = brushColor;

      if (brushKind === "pencil") {
        ctx.lineWidth = Math.max(1.5, brushSize * 0.4);
        ctx.lineCap = "square";
        ctx.lineJoin = "miter";
        ctx.globalAlpha = 0.85;
        ctx.shadowBlur = 0;
      } else if (brushKind === "pen") {
        ctx.lineWidth = Math.max(2, brushSize * 0.7);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      } else {
        ctx.lineWidth = brushSize * 1.4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = 0.55;
        ctx.shadowColor = brushColor;
        ctx.shadowBlur = 6;
      }
    } else if (toolMode === "eraser") {
      // Point-by-point real-time erase on either DrawingLayer or ImageLayer
      if (selectedLayer?.type === "drawing") {
        const img = new Image();
        img.src = selectedLayer.src;
        if (img.complete) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        setErasingLayerId(selectedLayer.id);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineWidth = brushSize * 1.4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(0,0,0,1)";
      } else if (selectedLayer?.type === "image") {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = selectedLayer.src;
        if (img.complete) {
          const px = (selectedLayer.x / 100) * canvas.width;
          const py = (selectedLayer.y / 100) * canvas.height;
          const drawW = (selectedLayer.widthPct / 100) * 360;
          const aspect = img.naturalHeight / (img.naturalWidth || 1);
          const drawH = drawW * aspect;

          ctx.save();
          ctx.translate(px, py);
          ctx.scale(selectedLayer.flipX ? -1 : 1, selectedLayer.flipY ? -1 : 1);
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
          ctx.restore();
        }
        setErasingLayerId(selectedLayer.id);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineWidth = brushSize * 1.4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(0,0,0,1)";
      }
    }
  };

  const handleDrawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current || toolMode === "select") return;
    const ctx = tempDrawCanvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getDrawCoords(e);
    erasePoints.current.push({ x, y });
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleDrawUp = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    const canvas = tempDrawCanvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    ctx.closePath();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = "source-over";
    setErasingLayerId(null);

    if (toolMode === "brush") {
      const dataUrl = canvas.toDataURL("image/png");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const existingBrushLayer = layers.find(
        (l): l is DrawingLayer =>
          l.id === activeBrushLayerId && l.type === "drawing"
      );

      if (existingBrushLayer) {
        updateLayer(existingBrushLayer.id, { src: dataUrl });
      } else {
        pushHistory();
        const count = layers.filter((l) => l.type === "drawing").length + 1;
        const labelMap: Record<BrushKind, string> = {
          pencil: "Pencil",
          pen: "Pen",
          paintbrush: "Brush",
        };
        const newId = `draw-${Date.now()}`;
        const newDrawingLayer: DrawingLayer = {
          id: newId,
          name: `${labelMap[brushKind]} ${count}`,
          type: "drawing",
          src: dataUrl,
          brushKind,
          x: 50,
          y: 50,
          visible: true,
          locked: false,
        };
        setLayers((prev) => [...prev, newDrawingLayer]);
        setSelectedId(newId);
        setActiveBrushLayerId(newId);
      }
    } else if (toolMode === "eraser") {
      if (selectedLayer?.type === "drawing") {
        const updatedUrl = canvas.toDataURL("image/png");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        updateLayer(selectedLayer.id, { src: updatedUrl });
      } else if (selectedLayer?.type === "image") {
        // Apply exact point-by-point erase onto the natural image resolution
        const pts = [...erasePoints.current];
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          const off = document.createElement("canvas");
          off.width = img.naturalWidth || img.width;
          off.height = img.naturalHeight || img.height;
          const octx = off.getContext("2d");
          if (!octx) return;

          octx.drawImage(img, 0, 0);

          const px = (selectedLayer.x / 100) * canvas.width;
          const py = (selectedLayer.y / 100) * canvas.height;
          const drawW = (selectedLayer.widthPct / 100) * 360;
          const aspect = off.height / (off.width || 1);
          const drawH = drawW * aspect;

          octx.globalCompositeOperation = "destination-out";
          octx.lineCap = "round";
          octx.lineJoin = "round";
          octx.lineWidth = brushSize * 1.4 * (off.width / drawW);
          octx.strokeStyle = "rgba(0,0,0,1)";
          octx.beginPath();

          pts.forEach((pt, i) => {
            let dx = pt.x - px;
            let dy = pt.y - py;
            if (selectedLayer.flipX) dx = -dx;
            if (selectedLayer.flipY) dy = -dy;
            const ix = ((dx + drawW / 2) / drawW) * off.width;
            const iy = ((dy + drawH / 2) / drawH) * off.height;
            if (i === 0) octx.moveTo(ix, iy);
            else octx.lineTo(ix, iy);
          });
          octx.stroke();

          updateLayer(selectedLayer.id, { src: off.toDataURL("image/png") });
        };
        img.src = selectedLayer.src;
      }
    }
  };

  // Layer Dragging
  const handleLayerPointerDown = (e: React.PointerEvent, layer: Layer) => {
    if (toolMode !== "select") return;
    e.stopPropagation();
    setSelectedId(layer.id);
    if (layer.locked) return;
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
    if (toolMode !== "select") return;
    setSelectedId("canvas-bg");
    if (bgImage) {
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

  const handleImproveDesign = () => {
    const textLayers = layers.filter(
      (l): l is TextLayer => l.type === "text" && l.visible
    );
    const mainHeadline = textLayers[0]?.text || "Crafted for\nYour Brand";
    const subHeadline = textLayers[1]?.text || "Minimal design, maximum impact.";

    setImprovedResults([
      {
        id: "var-1",
        label: "Editorial Alabaster",
        bgColor: "#F7F6F3",
        headlineColor: "#111113",
        subtextColor: "#52525B",
        headline: mainHeadline,
        subtext: subHeadline,
        fontStyle: "serif",
      },
      {
        id: "var-2",
        label: "Obsidian Studio",
        bgColor: "#111113",
        headlineColor: "#FFFFFF",
        subtextColor: "#A1A1AA",
        headline: mainHeadline,
        subtext: subHeadline,
        fontStyle: "serif",
      },
      {
        id: "var-3",
        label: "Teal Modern",
        bgColor: "#0F3D3E",
        headlineColor: "#FFFFFF",
        subtextColor: "#99F6E4",
        headline: mainHeadline,
        subtext: subHeadline,
        fontStyle: "sans",
      },
      {
        id: "var-4",
        label: "Warm Espresso",
        bgColor: "#2C221E",
        headlineColor: "#F5EBE0",
        subtextColor: "#D5BDAF",
        headline: mainHeadline,
        subtext: subHeadline,
        fontStyle: "serif",
      },
    ]);
  };

  const drawMultiLineText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    lineHeight: number,
    stroke = false
  ) => {
    const lines = text.split("\n");
    const totalHeight = (lines.length - 1) * lineHeight;
    const startY = y - totalHeight / 2;

    lines.forEach((line, idx) => {
      const ly = startY + idx * lineHeight;
      if (stroke) ctx.strokeText(line, x, ly);
      ctx.fillText(line, x, ly);
    });
  };

  const renderLayerToContext = async (
    ctx: CanvasRenderingContext2D,
    layer: Layer
  ) => {
    const px = (layer.x / 100) * preset.width;
    const py = (layer.y / 100) * preset.height;

    if (layer.type === "drawing") {
      const dImg = new Image();
      dImg.src = layer.src;
      await new Promise((res) => {
        dImg.onload = res;
        dImg.onerror = res;
      });
      ctx.drawImage(
        dImg,
        px - preset.width / 2,
        py - preset.height / 2,
        preset.width,
        preset.height
      );
    } else if (layer.type === "shape") {
      const size = (layer.sizePx / 430) * preset.width;
      ctx.save();
      ctx.beginPath();
      if (layer.shapeKind === "circle") {
        ctx.arc(px, py, size / 2, 0, Math.PI * 2);
      } else {
        ctx.rect(px - size / 2, py - size / 2, size, size);
      }
      ctx.clip();

      if (layer.imageSrc) {
        const sImg = new Image();
        sImg.crossOrigin = "anonymous";
        sImg.src = layer.imageSrc;
        await new Promise((res) => {
          sImg.onload = res;
          sImg.onerror = res;
        });
        ctx.drawImage(sImg, px - size / 2, py - size / 2, size, size);
      } else {
        ctx.fillStyle = layer.fillColor;
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
      }
      ctx.restore();
    } else if (layer.type === "image") {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = layer.src;
      await new Promise((res) => {
        img.onload = res;
        img.onerror = res;
      });

      const drawW = (layer.widthPct / 100) * preset.width;
      const aspect = img.height / (img.width || 1);
      const drawH = drawW * aspect;

      ctx.save();
      ctx.translate(px, py);
      ctx.scale(layer.flipX ? -1 : 1, layer.flipY ? -1 : 1);
      ctx.filter = `brightness(${layer.brightness}%) contrast(${layer.contrast}%) saturate(${layer.saturate}%) sepia(${layer.sepia}%) blur(${layer.blur}px)`;

      const sx = (layer.cropLeft / 100) * img.width;
      const sy = (layer.cropTop / 100) * img.height;
      const sw = img.width * (1 - (layer.cropLeft + layer.cropRight) / 100);
      const sh = img.height * (1 - (layer.cropTop + layer.cropBottom) / 100);

      if (layer.cropShape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(drawW, drawH) / 2, 0, Math.PI * 2);
        ctx.clip();
      }

      ctx.drawImage(
        img,
        sx,
        sy,
        Math.max(1, sw),
        Math.max(1, sh),
        -drawW / 2,
        -drawH / 2,
        drawW,
        drawH
      );
      ctx.restore();
    } else if (layer.type === "text") {
      ctx.save();
      const scaledSize = Math.round((layer.fontSize / 500) * preset.width);
      ctx.font = `${scaledSize}px ${
        layer.fontFamily === "serif" ? "Georgia, serif" : "sans-serif"
      }`;
      ctx.textAlign = layer.align;
      ctx.textBaseline = "middle";

      if (layer.effect === "shadow") {
        ctx.shadowColor = "rgba(0,0,0,0.55)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
      } else if (layer.effect === "glow") {
        ctx.shadowColor = layer.color;
        ctx.shadowBlur = 24;
      }

      if (layer.effect === "outline") {
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = Math.max(2, scaledSize * 0.06);
      }

      ctx.fillStyle = layer.color;
      drawMultiLineText(
        ctx,
        layer.text,
        px,
        py,
        scaledSize * 1.25,
        layer.effect === "outline"
      );
      ctx.restore();
    }
  };

  const handleDownloadSingleLayer = async (layer: Layer) => {
    const offscreen = document.createElement("canvas");
    offscreen.width = preset.width;
    offscreen.height = preset.height;
    const ctx = offscreen.getContext("2d");
    if (!ctx) return;

    await renderLayerToContext(ctx, layer);

    const link = document.createElement("a");
    link.download = `layer-${layer.name.toLowerCase().replace(/\s+/g, "-")}.png`;
    link.href = offscreen.toDataURL("image/png");
    link.click();
  };

  const handleExportVariationPNG = (variation: ImprovedVariation) => {
    const offscreen = document.createElement("canvas");
    offscreen.width = preset.width;
    offscreen.height = preset.height;
    const ctx = offscreen.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = variation.bgColor;
    ctx.fillRect(0, 0, preset.width, preset.height);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const headSize = Math.round(preset.width * 0.068);
    ctx.font = `${headSize}px ${
      variation.fontStyle === "serif" ? "Georgia, serif" : "sans-serif"
    }`;
    ctx.fillStyle = variation.headlineColor;
    drawMultiLineText(
      ctx,
      variation.headline,
      preset.width / 2,
      preset.height * 0.43,
      headSize * 1.2
    );

    const subSize = Math.round(preset.width * 0.03);
    ctx.font = `${subSize}px sans-serif`;
    ctx.fillStyle = variation.subtextColor;
    drawMultiLineText(
      ctx,
      variation.subtext,
      preset.width / 2,
      preset.height * 0.6,
      subSize * 1.3
    );

    const link = document.createElement("a");
    link.download = `artystry-${variation.id}-${preset.id}.png`;
    link.href = offscreen.toDataURL("image/png");
    link.click();
  };

  const handleExportPNG = async () => {
    const offscreen = document.createElement("canvas");
    offscreen.width = preset.width;
    offscreen.height = preset.height;
    const ctx = offscreen.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, preset.width, preset.height);

    if (bgImage) {
      const bg = new Image();
      bg.crossOrigin = "anonymous";
      bg.src = bgImage;
      await new Promise((res) => {
        bg.onload = res;
        bg.onerror = res;
      });
      ctx.drawImage(bg, 0, 0, preset.width, preset.height);
    }

    for (const layer of layers) {
      if (!layer.visible) continue;
      await renderLayerToContext(ctx, layer);
    }

    const link = document.createElement("a");
    link.download = `artystry-post-${preset.id}.png`;
    link.href = offscreen.toDataURL("image/png");
    link.click();
  };

  const getTextEffectStyle = (layer: TextLayer): React.CSSProperties => {
    switch (layer.effect) {
      case "shadow":
        return { textShadow: "0 4px 16px rgba(0,0,0,0.45)" };
      case "glow":
        return { textShadow: `0 0 18px ${layer.color}` };
      case "outline":
        return { WebkitTextStroke: "1px #000000" };
      case "glass":
        return {
          background: "rgba(255,255,255,0.65)",
          backdropFilter: "blur(12px)",
          padding: "6px 16px",
          borderRadius: "16px",
          border: "1px solid rgba(0,0,0,0.08)",
        };
      default:
        return {};
    }
  };

  const reversedLayers = [...layers].reverse();

  return (
    <div className="relative min-h-screen w-full bg-white text-neutral-900 overflow-x-hidden">
      {/* Top Subtle Black Fade for Navbar Visibility */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-24 z-30 bg-gradient-to-b from-black/55 via-black/15 to-transparent" />

      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(92,169,173,0.08),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(0,0,0,0.04),transparent_50%)]" />

      <div className="relative z-10 max-w-[1440px] mx-auto pt-24 pb-12 px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 1. LEFT PANEL */}
        <aside className="order-1 lg:col-span-3 lg:row-span-2 rounded-3xl glass-card p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 flex items-center gap-2">
              <Layers className="w-4 h-4 text-neutral-700" />
              <span>Editor Tools</span>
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

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={addTextLayer}
              className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-white/85 hover:bg-white border border-black/[0.08] text-[11px] font-medium text-neutral-800 transition-all shadow-sm cursor-pointer"
            >
              <Type className="w-4 h-4 text-[#5CA9AD]" />
              <span>Text</span>
            </button>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-white/85 hover:bg-white border border-black/[0.08] text-[11px] font-medium text-neutral-800 transition-all shadow-sm cursor-pointer"
            >
              <ImagePlus className="w-4 h-4 text-[#5CA9AD]" />
              <span>Image</span>
            </button>

            <button
              type="button"
              onClick={addShapeLayer}
              className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-white/85 hover:bg-white border border-black/[0.08] text-[11px] font-medium text-neutral-800 transition-all shadow-sm cursor-pointer"
            >
              <Shapes className="w-4 h-4 text-[#5CA9AD]" />
              <span>Shape</span>
            </button>
          </div>

          {/* Retouch & Draw: Move, Brush (Pencil/Pen/Paintbrush), Eraser */}
          <div className="pt-2 border-t border-black/[0.06] space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-400">
              Retouch & Draw
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "select", label: "Move", icon: MousePointer },
                  { id: "brush", label: "Brush", icon: Paintbrush },
                  { id: "eraser", label: "Eraser", icon: Eraser },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = toolMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => switchToolMode(m.id)}
                    className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl text-[10px] font-medium border cursor-pointer transition-all ${
                      active
                        ? "bg-neutral-900 text-white border-neutral-900 shadow-sm"
                        : "bg-white/75 text-neutral-700 border-black/10 hover:bg-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {toolMode !== "select" && (
              <div className="p-3 rounded-2xl bg-white/80 border border-black/[0.06] space-y-2.5">
                {toolMode === "brush" && (
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "pencil", label: "Pencil", icon: Pencil },
                        { id: "pen", label: "Pen", icon: PenTool },
                        {
                          id: "paintbrush",
                          label: "Paint",
                          icon: Paintbrush,
                        },
                      ] as const
                    ).map((b) => {
                      const BIcon = b.icon;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setBrushKind(b.id)}
                          className={`py-1.5 px-1.5 rounded-lg text-[10px] font-medium flex items-center justify-center gap-1 border cursor-pointer ${
                            brushKind === b.id
                              ? "bg-[#5CA9AD] text-white border-[#5CA9AD]"
                              : "bg-white text-neutral-700 border-black/10"
                          }`}
                        >
                          <BIcon className="w-3 h-3" />
                          <span>{b.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-neutral-600">
                  <span>Size ({brushSize}px)</span>
                  {toolMode === "brush" && (
                    <input
                      type="color"
                      value={brushColor}
                      onChange={(e) => setBrushColor(e.target.value)}
                      className="w-6 h-6 rounded-md border border-black/10 cursor-pointer"
                    />
                  )}
                </div>
                <input
                  type="range"
                  min={2}
                  max={48}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full accent-[#5CA9AD]"
                />

                {toolMode === "eraser" && (
                  <p className="text-[10px] text-neutral-500">
                    Select an Image or Drawing layer, then drag to erase exact
                    points.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Reorderable Layers List with Individual Download */}
          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1 pt-2 border-t border-black/[0.06]">
            <Reorder.Group
              axis="y"
              values={reversedLayers}
              onReorder={(newReversed) => {
                pushHistory();
                setLayers([...newReversed].reverse());
              }}
              className="space-y-2"
            >
              {reversedLayers.map((layer) => {
                const isSelected = layer.id === selectedId;
                return (
                  <Reorder.Item
                    key={layer.id}
                    value={layer}
                    onClick={() => setSelectedId(layer.id)}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-2xl text-xs cursor-grab active:cursor-grabbing transition-colors border ${
                      isSelected
                        ? "bg-neutral-900 text-white border-neutral-900 shadow-md"
                        : "bg-white/60 hover:bg-white text-neutral-800 border-black/[0.06]"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 truncate pr-1">
                      <GripVertical className="w-3.5 h-3.5 opacity-45 shrink-0" />
                      {layer.type === "text" ? (
                        <Type className="w-3.5 h-3.5 shrink-0" />
                      ) : layer.type === "shape" ? (
                        <ShapeIcon
                          kind={layer.shapeKind}
                          className="w-3.5 h-3.5 shrink-0"
                        />
                      ) : layer.type === "drawing" ? (
                        <Paintbrush className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span className="font-medium truncate">{layer.name}</span>
                    </div>

                    <div
                      className="flex items-center gap-0.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => handleDownloadSingleLayer(layer)}
                        title="Download this layer"
                        className="p-1 rounded hover:bg-[#5CA9AD] hover:text-white cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveLayer(layer.id, "up")}
                        className="p-1 rounded hover:bg-black/10 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveLayer(layer.id, "down")}
                        className="p-1 rounded hover:bg-black/10 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateLayer(layer.id, { visible: !layer.visible })
                        }
                        className="p-1 rounded hover:bg-black/10 cursor-pointer"
                      >
                        {layer.visible ? (
                          <Eye className="w-3 h-3" />
                        ) : (
                          <EyeOff className="w-3 h-3 opacity-45" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateLayer(layer.id, { locked: !layer.locked })
                        }
                        className="p-1 rounded hover:bg-black/10 cursor-pointer"
                      >
                        {layer.locked ? (
                          <Lock className="w-3 h-3 text-amber-400" />
                        ) : (
                          <Unlock className="w-3 h-3" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLayer(layer.id)}
                        title="Delete layer"
                        className="p-1 rounded hover:bg-red-500/80 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </Reorder.Item>
                );
              })}
            </Reorder.Group>

            <div
              onClick={() => setSelectedId("canvas-bg")}
              className={`flex items-center justify-between px-3 py-2 rounded-2xl text-xs cursor-pointer transition-all border ${
                isBgSelected
                  ? "bg-neutral-900 text-white border-neutral-900 shadow-md"
                  : "bg-white/60 hover:bg-white text-neutral-800 border-black/[0.06]"
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Palette className="w-3.5 h-3.5 shrink-0" />
                <span className="font-medium truncate">Canvas Background</span>
              </div>
              <span
                className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                style={{ backgroundColor: bgColor }}
              />
            </div>
          </div>
        </aside>

        {/* 2. CENTER: Presets + Open Image + Canvas */}
        <main className="order-2 lg:col-span-5 flex flex-col items-center gap-4">
          <div className="w-full rounded-2xl glass-card px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {CANVAS_PRESETS.map((p) => {
                const active = preset.id === p.id;
                return (
                  <div key={p.id} className="relative group">
                    <button
                      type="button"
                      onClick={() => setPreset(p)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                        active
                          ? "bg-neutral-900 text-white border-neutral-900 shadow-sm"
                          : "bg-white/80 text-neutral-700 border-black/10 hover:bg-white"
                      }`}
                    >
                      {p.label}
                    </button>

                    <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute left-1/2 -translate-x-1/2 top-full mt-2 px-3 py-1.5 rounded-xl bg-neutral-900 text-white text-[11px] whitespace-nowrap shadow-xl z-40">
                      {p.tooltip}
                    </div>
                  </div>
                );
              })}

              <input
                ref={openImageInputRef}
                type="file"
                accept="image/*"
                onChange={handleOpenImageToEdit}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => openImageInputRef.current?.click()}
                title="Open an image to edit in its original dimensions"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-white/90 hover:bg-white text-neutral-800 border border-black/10 cursor-pointer transition-all"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[#5CA9AD]" />
                <span>Open Image</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportPNG}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#5CA9AD] hover:bg-[#4e999d] text-white text-xs font-medium transition-all shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PNG</span>
            </button>
          </div>

          {/* 1:1 Default Canvas */}
          <div className="w-full flex items-center justify-center py-1">
            <motion.div
              layout
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              ref={canvasRef}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              style={{
                width: `${previewW}px`,
                height: `${previewH}px`,
                maxWidth: "100%",
                backgroundColor: bgColor,
              }}
              className={`relative rounded-[28px] border border-black/[0.08] shadow-[0_24px_70px_rgba(0,0,0,0.08)] overflow-hidden select-none ${
                bgImage && toolMode === "select"
                  ? "cursor-grab active:cursor-grabbing"
                  : ""
              }`}
            >
              {!bgImage && (
                <div className="pointer-events-none absolute inset-0 opacity-[0.35] bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:20px_20px]" />
              )}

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

              {layers.map((layer, index) => {
                if (!layer.visible) return null;
                const isSelected = layer.id === selectedId;
                const isBeingErased = erasingLayerId === layer.id;

                return (
                  <div
                    key={layer.id}
                    onPointerDown={(e) => handleLayerPointerDown(e, layer)}
                    onClick={(e) => {
                      if (toolMode !== "select") return;
                      e.stopPropagation();
                      setSelectedId(layer.id);
                    }}
                    style={{
                      left: `${layer.x}%`,
                      top: `${layer.y}%`,
                      zIndex: index + 1,
                      transform: "translate(-50%, -50%)",
                      width: layer.type === "drawing" ? "100%" : undefined,
                      height: layer.type === "drawing" ? "100%" : undefined,
                    }}
                    className={`absolute touch-none ${
                      isBeingErased ? "opacity-0" : "opacity-100"
                    } ${
                      layer.locked
                        ? "cursor-not-allowed"
                        : toolMode === "select"
                        ? "cursor-move"
                        : "pointer-events-none"
                    } ${
                      isSelected && toolMode === "select"
                        ? "ring-2 ring-[#5CA9AD] ring-offset-2 rounded-xl"
                        : ""
                    }`}
                  >
                    {layer.type === "drawing" ? (
                      <img
                        src={layer.src}
                        alt={layer.name}
                        draggable={false}
                        className="w-full h-full object-contain pointer-events-none"
                      />
                    ) : layer.type === "text" ? (
                      <div
                        style={{
                          fontSize: `${layer.fontSize}px`,
                          color: layer.color,
                          textAlign: layer.align,
                          ...getTextEffectStyle(layer),
                        }}
                        className={`whitespace-pre-wrap leading-tight px-2 py-1 ${
                          layer.fontFamily === "serif"
                            ? "font-serif"
                            : "font-sans"
                        }`}
                      >
                        {layer.text}
                      </div>
                    ) : layer.type === "shape" ? (
                      <div
                        style={{
                          width: `${layer.sizePx}px`,
                          height: `${layer.sizePx}px`,
                          backgroundColor: layer.imageSrc
                            ? "transparent"
                            : layer.fillColor,
                          clipPath: getShapeClipPath(layer.shapeKind),
                        }}
                        className="overflow-hidden flex items-center justify-center"
                      >
                        {layer.imageSrc && (
                          <img
                            src={layer.imageSrc}
                            alt={layer.name}
                            draggable={false}
                            className="w-full h-full object-cover pointer-events-none"
                          />
                        )}
                      </div>
                    ) : (
                      <div
                        style={{
                          width: `${(layer.widthPct / 100) * 360}px`,
                          clipPath: `inset(${layer.cropTop}% ${layer.cropRight}% ${layer.cropBottom}% ${layer.cropLeft}%)`,
                          transform: `scaleX(${layer.flipX ? -1 : 1}) scaleY(${
                            layer.flipY ? -1 : 1
                          })`,
                        }}
                        className={`overflow-hidden ${
                          layer.cropShape === "circle"
                            ? "rounded-full aspect-square"
                            : layer.cropShape === "rounded"
                            ? "rounded-2xl"
                            : "rounded-none"
                        }`}
                      >
                        <img
                          src={layer.src}
                          alt={layer.name}
                          draggable={false}
                          style={{
                            filter: `brightness(${layer.brightness}%) contrast(${layer.contrast}%) saturate(${layer.saturate}%) sepia(${layer.sepia}%) blur(${layer.blur}px)`,
                          }}
                          className="w-full h-full object-cover pointer-events-none"
                        />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Temp Drawing & Real-Time Erase Overlay */}
              <canvas
                ref={tempDrawCanvasRef}
                width={previewW}
                height={previewH}
                onPointerDown={handleDrawDown}
                onPointerMove={handleDrawMove}
                onPointerUp={handleDrawUp}
                className={`absolute inset-0 z-30 w-full h-full touch-none ${
                  toolMode === "select"
                    ? "pointer-events-none"
                    : "pointer-events-auto cursor-crosshair"
                }`}
              />
            </motion.div>
          </div>
        </main>

        {/* 3. RIGHT PANEL: Properties */}
        <aside className="order-3 lg:col-span-4 lg:row-span-2 rounded-3xl glass-card p-5">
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
                  </div>
                )}
              </div>
            </div>
          ) : !selectedLayer ? (
            <div className="py-12 text-center text-xs text-neutral-400">
              <Sparkles className="w-5 h-5 mx-auto mb-2 text-neutral-300" />
              Click a Layer on Canvas
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
                <span className="text-xs font-medium text-neutral-800 truncate pr-2">
                  {selectedLayer.name}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDownloadSingleLayer(selectedLayer)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/5 hover:bg-black/10 text-[11px] font-medium text-neutral-700 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Save Layer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteLayer(selectedLayer.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-[11px] font-medium text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {selectedLayer.type === "drawing" ? (
                <div className="py-4 text-center space-y-2">
                  <Paintbrush className="w-6 h-6 mx-auto text-[#5CA9AD]" />
                  <p className="text-xs text-neutral-600">
                    Drawing Layer ({selectedLayer.brushKind})
                  </p>
                  <p className="text-[11px] text-neutral-400">
                    Use Eraser tool to erase points, Move tool to drag, or Save
                    Layer to export individually.
                  </p>
                </div>
              ) : selectedLayer.type === "shape" ? (
                <div className="space-y-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5CA9AD]">
                    Shape Properties
                  </p>

                  <div>
                    <label className="text-xs text-neutral-600 block mb-2">
                      Shape Type
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "rect", label: "Rect" },
                          { id: "circle", label: "Circle" },
                          { id: "triangle", label: "Triangle" },
                          { id: "star", label: "Star" },
                          { id: "hexagon", label: "Hexagon" },
                        ] as const
                      ).map((sk) => (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() =>
                            updateLayer(selectedLayer.id, {
                              shapeKind: sk.id,
                              name: `${sk.label} Shape`,
                            })
                          }
                          className={`py-2 px-2 rounded-xl text-xs border flex items-center justify-center gap-1.5 cursor-pointer ${
                            selectedLayer.shapeKind === sk.id
                              ? "bg-neutral-900 text-white border-neutral-900"
                              : "bg-white border-black/10 text-neutral-700 hover:bg-neutral-50"
                          }`}
                        >
                          <ShapeIcon kind={sk.id} className="w-3.5 h-3.5" />
                          <span>{sk.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-neutral-600 mb-1">
                      <span>Size ({selectedLayer.sizePx}px)</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={320}
                      value={selectedLayer.sizePx}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          sizePx: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#5CA9AD]"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-neutral-600 block mb-1.5">
                      Fill Color
                    </label>
                    <input
                      type="color"
                      value={selectedLayer.fillColor}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          fillColor: e.target.value,
                        })
                      }
                      className="w-full h-9 rounded-xl border border-black/10 cursor-pointer bg-transparent"
                    />
                  </div>

                  <div className="pt-2 border-t border-black/[0.07] space-y-2.5">
                    <p className="text-xs text-neutral-600">
                      Insert Image Inside Shape
                    </p>
                    <input
                      ref={shapeImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleShapeImageUpload}
                      className="hidden"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => shapeImageInputRef.current?.click()}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-[#5CA9AD] hover:bg-[#4e999d] text-white text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>
                          {selectedLayer.imageSrc
                            ? "Change Image"
                            : "Add Image to Shape"}
                        </span>
                      </button>

                      {selectedLayer.imageSrc && (
                        <button
                          type="button"
                          onClick={() =>
                            updateLayer(selectedLayer.id, {
                              imageSrc: undefined,
                            })
                          }
                          className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-medium cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : selectedLayer.type === "text" ? (
                <div className="space-y-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5CA9AD]">
                    Text Properties
                  </p>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs text-neutral-600">
                        Content
                      </label>
                      <span className="text-[10px] text-neutral-400">
                        Press Enter for new line
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={selectedLayer.text}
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
                      value={selectedLayer.fontFamily}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          fontFamily: e.target.value as "sans" | "serif",
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white border border-black/10 text-xs text-neutral-800 outline-none"
                    >
                      <option value="sans">Plus Jakarta Sans</option>
                      <option value="serif">Frank Ruhl Libre</option>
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
                          updateLayer(selectedLayer.id, {
                            color: e.target.value,
                          })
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
                      <span>Font Size ({selectedLayer.fontSize}px)</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateLayer(selectedLayer.id, {
                            fontSize: selectedLayer.defaultFontSize,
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
                      min={12}
                      max={72}
                      value={selectedLayer.fontSize}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, {
                          fontSize: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#5CA9AD]"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-neutral-600 block mb-2">
                      Alignment
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["left", "center", "right"] as const).map((al) => (
                        <button
                          key={al}
                          type="button"
                          onClick={() =>
                            updateLayer(selectedLayer.id, { align: al })
                          }
                          className={`py-2 rounded-xl flex items-center justify-center border cursor-pointer ${
                            selectedLayer.align === al
                              ? "bg-neutral-900 text-white border-neutral-900"
                              : "bg-white border-black/10 text-neutral-700 hover:bg-neutral-50"
                          }`}
                        >
                          {al === "left" && <AlignLeft className="w-4 h-4" />}
                          {al === "center" && (
                            <AlignCenter className="w-4 h-4" />
                          )}
                          {al === "right" && <AlignRight className="w-4 h-4" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-neutral-600 block mb-2">
                      Text Effects
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: "none", label: "None" },
                          { id: "shadow", label: "Drop Shadow" },
                          { id: "glow", label: "Neon Glow" },
                          { id: "glass", label: "Glass Pill" },
                          { id: "outline", label: "Outline" },
                        ] as const
                      ).map((fx) => (
                        <button
                          key={fx.id}
                          type="button"
                          onClick={() =>
                            updateLayer(selectedLayer.id, { effect: fx.id })
                          }
                          className={`py-2 px-3 rounded-xl text-xs border cursor-pointer transition-all ${
                            selectedLayer.effect === fx.id
                              ? "bg-[#5CA9AD] border-[#5CA9AD] text-white font-medium"
                              : "bg-white border-black/10 text-neutral-700 hover:bg-neutral-50"
                          }`}
                        >
                          {fx.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* IMAGE PROPERTIES: Remove Background + Flip + Crop + Color */
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => handleRemoveImageBackground(selectedLayer)}
                    className="w-full py-2.5 px-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
                  >
                    <Scissors className="w-3.5 h-3.5 text-[#5CA9AD]" />
                    <span>Remove Image Background</span>
                  </button>

                  <div className="flex items-center gap-2 bg-black/[0.04] p-1 rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setActiveTab("crop")}
                      className={`flex-1 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        activeTab === "crop"
                          ? "bg-white text-neutral-900 shadow-sm"
                          : "text-neutral-500 hover:text-neutral-900"
                      }`}
                    >
                      <Crop className="w-3.5 h-3.5" />
                      <span>Crop & Flip</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("color")}
                      className={`flex-1 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        activeTab === "color"
                          ? "bg-white text-neutral-900 shadow-sm"
                          : "text-neutral-500 hover:text-neutral-900"
                      }`}
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Color Adjust</span>
                    </button>
                  </div>

                  {activeTab === "crop" ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateLayer(selectedLayer.id, {
                              flipX: !selectedLayer.flipX,
                            })
                          }
                          className={`py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer ${
                            selectedLayer.flipX
                              ? "bg-neutral-900 text-white border-neutral-900"
                              : "bg-white border-black/10 text-neutral-700 hover:bg-neutral-50"
                          }`}
                        >
                          <FlipHorizontal className="w-3.5 h-3.5" />
                          <span>Flip H</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateLayer(selectedLayer.id, {
                              flipY: !selectedLayer.flipY,
                            })
                          }
                          className={`py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer ${
                            selectedLayer.flipY
                              ? "bg-neutral-900 text-white border-neutral-900"
                              : "bg-white border-black/10 text-neutral-700 hover:bg-neutral-50"
                          }`}
                        >
                          <FlipVertical className="w-3.5 h-3.5" />
                          <span>Flip V</span>
                        </button>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs text-neutral-600 mb-1">
                          <span>Scale / Width</span>
                          <span>{selectedLayer.widthPct}%</span>
                        </div>
                        <input
                          type="range"
                          min={15}
                          max={110}
                          value={selectedLayer.widthPct}
                          onChange={(e) =>
                            updateLayer(selectedLayer.id, {
                              widthPct: Number(e.target.value),
                            })
                          }
                          className="w-full accent-[#5CA9AD]"
                        />
                      </div>

                      <div>
                        <label className="text-xs text-neutral-600 block mb-2">
                          Frame Shape
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {(["rect", "rounded", "circle"] as const).map(
                            (shape) => (
                              <button
                                key={shape}
                                type="button"
                                onClick={() =>
                                  updateLayer(selectedLayer.id, {
                                    cropShape: shape,
                                  })
                                }
                                className={`py-2 rounded-xl text-xs capitalize border cursor-pointer ${
                                  selectedLayer.cropShape === shape
                                    ? "bg-neutral-900 border-neutral-900 text-white"
                                    : "bg-white border-black/10 text-neutral-700 hover:bg-neutral-50"
                                }`}
                              >
                                {shape}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      <div className="space-y-3 pt-2 border-t border-black/[0.07]">
                        <p className="text-[11px] uppercase tracking-wider text-neutral-500">
                          Edge Crop (%)
                        </p>
                        {(
                          [
                            { key: "cropTop", label: "Top" },
                            { key: "cropBottom", label: "Bottom" },
                            { key: "cropLeft", label: "Left" },
                            { key: "cropRight", label: "Right" },
                          ] as const
                        ).map((edge) => (
                          <div key={edge.key}>
                            <div className="flex justify-between text-[11px] text-neutral-600 mb-1">
                              <span>{edge.label}</span>
                              <span>{selectedLayer[edge.key]}%</span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={40}
                              value={selectedLayer[edge.key]}
                              onChange={(e) =>
                                updateLayer(selectedLayer.id, {
                                  [edge.key]: Number(e.target.value),
                                })
                              }
                              className="w-full accent-[#5CA9AD]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {(
                        [
                          {
                            key: "brightness",
                            label: "Brightness",
                            min: 30,
                            max: 180,
                            unit: "%",
                          },
                          {
                            key: "contrast",
                            label: "Contrast",
                            min: 40,
                            max: 180,
                            unit: "%",
                          },
                          {
                            key: "saturate",
                            label: "Saturation",
                            min: 0,
                            max: 200,
                            unit: "%",
                          },
                          {
                            key: "sepia",
                            label: "Warmth / Sepia",
                            min: 0,
                            max: 100,
                            unit: "%",
                          },
                          {
                            key: "blur",
                            label: "Soft Blur",
                            min: 0,
                            max: 12,
                            unit: "px",
                          },
                        ] as const
                      ).map((adj) => (
                        <div key={adj.key}>
                          <div className="flex justify-between text-xs text-neutral-600 mb-1">
                            <span>{adj.label}</span>
                            <span>
                              {selectedLayer[adj.key]}
                              {adj.unit}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={adj.min}
                            max={adj.max}
                            value={selectedLayer[adj.key]}
                            onChange={(e) =>
                              updateLayer(selectedLayer.id, {
                                [adj.key]: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#5CA9AD]"
                          />
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          updateLayer(selectedLayer.id, {
                            brightness: 100,
                            contrast: 100,
                            saturate: 100,
                            sepia: 0,
                            blur: 0,
                          })
                        }
                        className="w-full py-2 rounded-xl bg-black/[0.05] hover:bg-black/10 text-xs font-medium text-neutral-700 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Colors</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </aside>

        {/* 4. BOTTOM TAB: Design Assistant + 4 Improved Variations */}
        <div className="order-4 lg:col-start-4 lg:col-span-5 flex flex-col gap-4">
          <div className="w-full rounded-3xl glass-card px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-center sm:text-left">
              <p className="text-xs font-medium text-neutral-800">
                Design Assistant
              </p>
              <p className="text-[11px] text-neutral-500">
                Generate 4 improved variations with typography & balance
              </p>
            </div>

            <button
              type="button"
              onClick={handleImproveDesign}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#5CA9AD]" />
              <span>Improve Your Design</span>
            </button>
          </div>

          <AnimatePresence>
            {improvedResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="w-full space-y-2.5"
              >
                <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-neutral-500 px-1">
                  Improved Variations (Click to Open & Export)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {improvedResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setOpenedVariation(item)}
                      style={{ backgroundColor: item.bgColor }}
                      className="group relative aspect-square rounded-2xl p-3 flex flex-col items-center justify-center text-center border border-black/10 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer overflow-hidden"
                    >
                      <p
                        style={{ color: item.headlineColor }}
                        className={`text-xs font-medium leading-tight whitespace-pre-line line-clamp-2 ${
                          item.fontStyle === "serif"
                            ? "font-serif"
                            : "font-sans"
                        }`}
                      >
                        {item.headline}
                      </p>
                      <p
                        style={{ color: item.subtextColor }}
                        className="mt-1 text-[9px] leading-tight whitespace-pre-line line-clamp-2"
                      >
                        {item.subtext}
                      </p>
                      <span className="absolute bottom-1.5 inset-x-2 text-[9px] py-0.5 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Opened Improved Variation Modal */}
      <AnimatePresence>
        {openedVariation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenedVariation(null)}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white/90 backdrop-blur-2xl border border-white p-6 shadow-2xl space-y-5 relative"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#5CA9AD] font-semibold">
                    Improved Design
                  </p>
                  <h3 className="text-base font-medium text-neutral-900">
                    {openedVariation.label}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenedVariation(null)}
                  className="w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4 text-neutral-700" />
                </button>
              </div>

              <div
                style={{
                  backgroundColor: openedVariation.bgColor,
                  aspectRatio: `${preset.width} / ${preset.height}`,
                }}
                className="w-full max-h-[340px] mx-auto rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-inner border border-black/10"
              >
                <h4
                  style={{ color: openedVariation.headlineColor }}
                  className={`text-2xl md:text-3xl leading-tight whitespace-pre-line ${
                    openedVariation.fontStyle === "serif"
                      ? "font-serif"
                      : "font-sans font-semibold"
                  }`}
                >
                  {openedVariation.headline}
                </h4>
                <p
                  style={{ color: openedVariation.subtextColor }}
                  className="mt-2.5 text-xs md:text-sm whitespace-pre-line"
                >
                  {openedVariation.subtext}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleExportVariationPNG(openedVariation)}
                className="w-full py-3 rounded-2xl bg-[#5CA9AD] hover:bg-[#4e999d] text-white text-xs font-medium flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export & Download PNG</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}