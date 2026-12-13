"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FileText,
  Type,
  ImagePlus,
  Trash2,
  Download,
  FolderOpen,
  FileX,
  Undo2,
  Plus,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Layers,
  Sparkles,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type ElementKind = "text" | "image";

interface BaseDocElement {
  id: string;
  name: string;
  kind: ElementKind;
  x: number;
  y: number;
}

interface DocTextElement extends BaseDocElement {
  kind: "text";
  text: string;
  widthPx: number;
  fontSize: number;
  color: string;
  fontFamily: "serif" | "sans" | "mono";
  bold: boolean;
  italic: boolean;
  align: "left" | "center" | "right";
}

interface DocImageElement extends BaseDocElement {
  kind: "image";
  src: string;
  widthPx: number;
  rounded: number;
}

type DocElement = DocTextElement | DocImageElement;

interface DocPage {
  id: string;
  elements: DocElement[];
}

const DEFAULT_PAGES: DocPage[] = [
  {
    id: "page-1",
    elements: [
      {
        id: "el-logo",
        name: "Brand Emblem",
        kind: "image",
        src: "/images/brand-card.jpg",
        x: 16,
        y: 13,
        widthPx: 68,
        rounded: 14,
      },
      {
        id: "el-title",
        name: "Document Title",
        kind: "text",
        text: "AMRITA — BRAND GUIDELINES",
        widthPx: 280,
        x: 58,
        y: 12,
        fontSize: 20,
        color: "#6B4423",
        fontFamily: "serif",
        bold: true,
        italic: false,
        align: "left",
      },
      {
        id: "el-sub",
        name: "Subtitle",
        kind: "text",
        text: "Official Identity Specification • 2026",
        widthPx: 280,
        x: 58,
        y: 17,
        fontSize: 11,
        color: "#737373",
        fontFamily: "sans",
        bold: false,
        italic: false,
        align: "left",
      },
      {
        id: "el-body",
        name: "Body Paragraph",
        kind: "text",
        text: "Artystry crafts timeless visual identities combining heritage craftsmanship with modern editorial clarity. Maintain clear spacing around the emblem across print and digital media.",
        widthPx: 340,
        x: 50,
        y: 42,
        fontSize: 13,
        color: "#262626",
        fontFamily: "sans",
        bold: false,
        italic: false,
        align: "center",
      },
      {
        id: "el-footer",
        name: "Footer Contact",
        kind: "text",
        text: "hello@amrita.lk  |  +94 77 234 5678  |  www.amrita.lk",
        widthPx: 380,
        x: 50,
        y: 92,
        fontSize: 10,
        color: "#737373",
        fontFamily: "mono",
        bold: false,
        italic: false,
        align: "center",
      },
    ],
  },
];

export default function PdfEditorWorkspace() {
  const [hasDocument, setHasDocument] = useState<boolean>(true);
  const [docTitle, setDocTitle] = useState<string>(
    "AMRITA_Brand_Guideline.pdf"
  );
  const [uploadedPdfUrl, setUploadedPdfUrl] = useState<string | null>(null);
  const [pages, setPages] = useState<DocPage[]>(DEFAULT_PAGES);
  const [currentPageIdx, setCurrentPageIdx] = useState<number>(0);
  const [selectedId, setSelectedId] = useState<string | null>("el-body");
  const [history, setHistory] = useState<DocPage[][]>([]);
  const [zoom, setZoom] = useState<number>(100);

  const pageRef = useRef<HTMLDivElement>(null);
  const openDocInputRef = useRef<HTMLInputElement>(null);
  const addImageInputRef = useRef<HTMLInputElement>(null);
  const replaceImageInputRef = useRef<HTMLInputElement>(null);

  const dragState = useRef<{
    mode: "move" | "resize-left" | "resize-right";
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origWidth: number;
  } | null>(null);

  const currentPage = pages[currentPageIdx] || pages[0];
  const elements = currentPage?.elements || [];
  const selectedElement =
    elements.find((el) => el.id === selectedId) || null;

  const pushHistory = useCallback(() => {
    setHistory((prev) => [
      ...prev.slice(-39),
      pages.map((p) => ({
        ...p,
        elements: p.elements.map((el) => ({ ...el })),
      })),
    ]);
  }, [pages]);

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setPages(last);
      setCurrentPageIdx((idx) => Math.min(idx, Math.max(0, last.length - 1)));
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

  const setCurrentPageElements = (
    updater: (prev: DocElement[]) => DocElement[],
    recordUndo = true
  ) => {
    if (recordUndo) pushHistory();
    setPages((prevPages) =>
      prevPages.map((p, idx) =>
        idx === currentPageIdx ? { ...p, elements: updater(p.elements) } : p
      )
    );
  };

  const updateElement = (
    id: string,
    patch: Partial<DocElement>,
    recordUndo = true
  ) => {
    setCurrentPageElements(
      (prev) =>
        prev.map((el) =>
          el.id === id ? ({ ...el, ...patch } as DocElement) : el
        ),
      recordUndo
    );
  };

  const deleteElement = (id: string) => {
    setCurrentPageElements((prev) => prev.filter((el) => el.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  // Add & Delete Pages
  const handleAddPage = () => {
    if (!hasDocument) setHasDocument(true);
    pushHistory();
    const newPage: DocPage = {
      id: `page-${Date.now()}`,
      elements: [
        {
          id: `txt-${Date.now()}`,
          name: "Page Title",
          kind: "text",
          text: `Page ${pages.length + 1}`,
          widthPx: 260,
          x: 50,
          y: 16,
          fontSize: 18,
          color: "#111113",
          fontFamily: "serif",
          bold: true,
          italic: false,
          align: "center",
        },
      ],
    };
    setPages((prev) => [...prev, newPage]);
    setCurrentPageIdx(pages.length);
    setSelectedId(null);
  };

  const handleDeleteCurrentPage = () => {
    if (pages.length <= 1) {
      handleRemoveDocument();
      return;
    }
    pushHistory();
    setPages((prev) => prev.filter((_, idx) => idx !== currentPageIdx));
    setCurrentPageIdx((idx) => Math.max(0, idx - 1));
    setSelectedId(null);
  };

  const handleAddText = () => {
    if (!hasDocument) setHasDocument(true);
    const newEl: DocTextElement = {
      id: `txt-${Date.now()}`,
      name: `Text Block ${elements.filter((e) => e.kind === "text").length + 1}`,
      kind: "text",
      text: "New Document Text",
      widthPx: 260,
      x: 50,
      y: 62,
      fontSize: 14,
      color: "#171717",
      fontFamily: "sans",
      bold: false,
      italic: false,
      align: "center",
    };
    setCurrentPageElements((prev) => [...prev, newEl]);
    setSelectedId(newEl.id);
  };

  const handleAddImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!hasDocument) setHasDocument(true);
    const newImg: DocImageElement = {
      id: `img-${Date.now()}`,
      name: file.name.slice(0, 18),
      kind: "image",
      src: URL.createObjectURL(file),
      x: 50,
      y: 65,
      widthPx: 140,
      rounded: 12,
    };
    setCurrentPageElements((prev) => [...prev, newImg]);
    setSelectedId(newImg.id);
    e.target.value = "";
  };

  const handleReplaceImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedElement || selectedElement.kind !== "image") return;
    updateElement(selectedElement.id, {
      src: URL.createObjectURL(file),
      name: file.name.slice(0, 18),
    });
    e.target.value = "";
  };

  const handleRemoveDocument = () => {
    pushHistory();
    setHasDocument(false);
    setUploadedPdfUrl(null);
    setPages([{ id: "page-empty", elements: [] }]);
    setCurrentPageIdx(0);
    setSelectedId(null);
  };

  const handleOpenNewDocument = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      alert("Please select a valid PDF file.");
      e.target.value = "";
      return;
    }

    pushHistory();
    setDocTitle(file.name);
    setHasDocument(true);
    setUploadedPdfUrl(URL.createObjectURL(file));
    setPages([{ id: `page-${Date.now()}`, elements: [] }]);
    setCurrentPageIdx(0);
    setSelectedId(null);
    e.target.value = "";
  };

  const handleStartBlankDocument = () => {
    pushHistory();
    setHasDocument(true);
    setUploadedPdfUrl(null);
    setDocTitle("Untitled_Document.pdf");
    setPages([
      {
        id: `page-${Date.now()}`,
        elements: [
          {
            id: `txt-${Date.now()}`,
            name: "Heading",
            kind: "text",
            text: "UNTITLED DOCUMENT",
            widthPx: 300,
            x: 50,
            y: 20,
            fontSize: 24,
            color: "#111113",
            fontFamily: "serif",
            bold: true,
            italic: false,
            align: "center",
          },
        ],
      },
    ]);
    setCurrentPageIdx(0);
    setSelectedId(null);
  };

  const handleElementPointerDown = (
    e: React.PointerEvent,
    el: DocElement,
    mode: "move" | "resize-left" | "resize-right" = "move"
  ) => {
    e.stopPropagation();
    setSelectedId(el.id);
    pushHistory();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragState.current = {
      mode,
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
      origWidth: el.widthPx,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState.current || !pageRef.current) return;
    const rect = pageRef.current.getBoundingClientRect();
    const scaleFactor = zoom / 100;

    if (dragState.current.mode === "move") {
      const dxPct = ((e.clientX - dragState.current.startX) / rect.width) * 100;
      const dyPct = ((e.clientY - dragState.current.startY) / rect.height) * 100;

      updateElement(
        dragState.current.id,
        {
          x: Math.max(5, Math.min(95, dragState.current.origX + dxPct)),
          y: Math.max(5, Math.min(95, dragState.current.origY + dyPct)),
        },
        false
      );
    } else {
      const dxPx = (e.clientX - dragState.current.startX) / scaleFactor;
      const delta =
        dragState.current.mode === "resize-right" ? dxPx * 2 : -dxPx * 2;
      const nextWidth = Math.max(
        80,
        Math.min(430, Math.round(dragState.current.origWidth + delta))
      );
      updateElement(dragState.current.id, { widthPx: nextWidth }, false);
    }
  };

  const handlePointerUp = () => {
    dragState.current = null;
  };

  return (
    <div className="relative min-h-screen w-full bg-white text-neutral-900 overflow-x-hidden">
      {/* Top Subtle Black Fade for Navbar Visibility */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-24 z-30 bg-gradient-to-b from-black/45 via-black/15 to-transparent print:hidden" />

      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(92,169,173,0.08),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(0,0,0,0.04),transparent_50%)] print:hidden" />

      <div className="relative z-10 max-w-[1440px] mx-auto pt-24 pb-12 px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT PANEL (Desktop: Col 1 | Mobile: Below PDF Page -> order-2) */}
        <aside className="order-2 lg:order-1 lg:col-span-3 rounded-3xl glass-card p-5 space-y-5 print:hidden">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 flex items-center gap-2">
              <Layers className="w-4 h-4 text-neutral-700" />
              <span>PDF Elements</span>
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

          <div className="grid grid-cols-2 gap-2">
            <input
              ref={openDocInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleOpenNewDocument}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => openDocInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] font-medium cursor-pointer transition-colors"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#5CA9AD]" />
              <span>Open PDF</span>
            </button>

            <button
              type="button"
              onClick={handleRemoveDocument}
              disabled={!hasDocument}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-2xl bg-red-50 hover:bg-red-100 text-red-600 text-[11px] font-medium disabled:opacity-40 cursor-pointer transition-colors"
            >
              <FileX className="w-3.5 h-3.5" />
              <span>Remove Doc</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/[0.06]">
            <button
              type="button"
              onClick={handleAddText}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-white/85 hover:bg-white border border-black/[0.08] text-xs font-medium text-neutral-800 shadow-sm cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#5CA9AD]" />
              <span>Add Text</span>
            </button>

            <input
              ref={addImageInputRef}
              type="file"
              accept="image/*"
              onChange={handleAddImage}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => addImageInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-white/85 hover:bg-white border border-black/[0.08] text-xs font-medium text-neutral-800 shadow-sm cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5 text-[#5CA9AD]" />
              <span>Add Image</span>
            </button>
          </div>

          <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
            {elements.map((el) => {
              const isSelected = el.id === selectedId;
              return (
                <div
                  key={el.id}
                  onClick={() => setSelectedId(el.id)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs cursor-pointer transition-all border ${
                    isSelected
                      ? "bg-neutral-900 text-white border-neutral-900 shadow-md"
                      : "bg-white/60 hover:bg-white text-neutral-800 border-black/[0.06]"
                  }`}
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    {el.kind === "text" ? (
                      <Type className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="font-medium truncate">{el.name}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteElement(el.id);
                    }}
                    className="p-1 rounded hover:bg-red-500/80 hover:text-white cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </aside>

        {/* CENTER: PDF Toolbar + Page Controls + Canvas (Mobile: TOP -> order-1) */}
        <main className="order-1 lg:order-2 lg:col-span-5 flex flex-col items-center gap-4">
          <div className="w-full rounded-2xl glass-card px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 print:hidden">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-[#5CA9AD] shrink-0" />
              <span className="text-xs font-mono text-neutral-700 truncate max-w-[150px]">
                {hasDocument ? docTitle : "No Document"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-black/[0.04] rounded-full px-2 py-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(70, z - 10))}
                  className="p-0.5 text-neutral-600 hover:text-neutral-900 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono px-1">{zoom}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(120, z + 10))}
                  className="p-0.5 text-neutral-600 hover:text-neutral-900 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                disabled={!hasDocument}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#5CA9AD] hover:bg-[#4e999d] text-white text-xs font-medium shadow-sm disabled:opacity-40 cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>

          {/* Multi-Page Bar: Prev/Next + Add Page + Delete Page */}
          {hasDocument && (
            <div className="w-full rounded-2xl glass-card px-4 py-2 flex items-center justify-between gap-2 print:hidden">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPageIdx((i) => Math.max(0, i - 1));
                    setSelectedId(null);
                  }}
                  disabled={currentPageIdx === 0}
                  className="p-1.5 rounded-full bg-white border border-black/10 text-neutral-700 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-medium text-neutral-700 px-1.5">
                  Page {currentPageIdx + 1} of {pages.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPageIdx((i) =>
                      Math.min(pages.length - 1, i + 1)
                    );
                    setSelectedId(null);
                  }}
                  disabled={currentPageIdx >= pages.length - 1}
                  className="p-1.5 rounded-full bg-white border border-black/10 text-neutral-700 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddPage}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] font-medium cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-[#5CA9AD]" />
                  <span>Add Page</span>
                </button>
                <button
                  type="button"
                  onClick={handleDeleteCurrentPage}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-600 text-[11px] font-medium cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete Page</span>
                </button>
              </div>
            </div>
          )}

          {!hasDocument ? (
            <div className="w-full max-w-[460px] aspect-[1/1.414] rounded-3xl border-2 border-dashed border-black/15 bg-neutral-50/70 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <FileText className="w-10 h-10 text-neutral-300" />
              <div>
                <h3 className="text-sm font-medium text-neutral-800">
                  Document Removed
                </h3>
                <p className="text-xs text-neutral-500 mt-1">
                  Open a PDF file or start a blank A4 document.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openDocInputRef.current?.click()}
                  className="px-4 py-2 rounded-full bg-neutral-900 text-white text-xs font-medium cursor-pointer"
                >
                  Open PDF
                </button>
                <button
                  type="button"
                  onClick={handleStartBlankDocument}
                  className="px-4 py-2 rounded-full bg-white border border-black/10 text-neutral-800 text-xs font-medium cursor-pointer"
                >
                  Blank A4 Page
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full flex justify-center overflow-auto py-2">
              <div
                ref={pageRef}
                onClick={() => setSelectedId(null)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                style={{
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: "top center",
                }}
                className="relative w-full max-w-[460px] aspect-[1/1.414] bg-white rounded-md shadow-[0_24px_70px_rgba(0,0,0,0.12)] border border-black/10 overflow-hidden select-none transition-transform duration-200"
              >
                {uploadedPdfUrl && currentPageIdx === 0 && (
                  <iframe
                    src={uploadedPdfUrl}
                    title="Uploaded PDF"
                    className="absolute inset-0 w-full h-full border-0"
                  />
                )}

                {elements.map((el) => {
                  const isSelected = el.id === selectedId;
                  return (
                    <div
                      key={el.id}
                      onPointerDown={(e) =>
                        handleElementPointerDown(e, el, "move")
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(el.id);
                      }}
                      style={{
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                        width:
                          el.kind === "text" ? `${el.widthPx}px` : undefined,
                        transform: "translate(-50%, -50%)",
                      }}
                      className={`absolute touch-none cursor-move p-1.5 rounded-lg ${
                        isSelected
                          ? "ring-2 ring-[#5CA9AD] bg-white/40 backdrop-blur-xs"
                          : "hover:ring-1 hover:ring-black/15"
                      }`}
                    >
                      {el.kind === "text" ? (
                        <>
                          <div
                            style={{
                              fontSize: `${el.fontSize}px`,
                              color: el.color,
                              textAlign: el.align,
                              fontWeight: el.bold ? 700 : 400,
                              fontStyle: el.italic ? "italic" : "normal",
                            }}
                            className={`whitespace-pre-wrap break-words leading-snug ${
                              el.fontFamily === "serif"
                                ? "font-serif"
                                : el.fontFamily === "mono"
                                ? "font-mono"
                                : "font-sans"
                            }`}
                          >
                            {el.text}
                          </div>

                          {isSelected && (
                            <>
                              <div
                                onPointerDown={(e) =>
                                  handleElementPointerDown(
                                    e,
                                    el,
                                    "resize-left"
                                  )
                                }
                                title="Drag to resize left"
                                className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-5 rounded-full bg-[#5CA9AD] border border-white shadow cursor-ew-resize"
                              />
                              <div
                                onPointerDown={(e) =>
                                  handleElementPointerDown(
                                    e,
                                    el,
                                    "resize-right"
                                  )
                                }
                                title="Drag to resize right"
                                className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-2.5 h-5 rounded-full bg-[#5CA9AD] border border-white shadow cursor-ew-resize"
                              />
                            </>
                          )}
                        </>
                      ) : (
                        <img
                          src={el.src}
                          alt={el.name}
                          draggable={false}
                          style={{
                            width: `${el.widthPx}px`,
                            borderRadius: `${el.rounded}px`,
                          }}
                          className="h-auto object-cover pointer-events-none"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>

        {/* RIGHT PANEL (Desktop: Col 3 | Mobile: Below Elements -> order-3) */}
        <aside className="order-3 lg:order-3 lg:col-span-4 rounded-3xl glass-card p-5 print:hidden">
          {!selectedElement ? (
            <div className="py-12 text-center text-xs text-neutral-400">
              <Sparkles className="w-5 h-5 mx-auto mb-2 text-neutral-300" />
              Select an element to edit its properties
            </div>
          ) : selectedElement.kind === "text" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5CA9AD]">
                  Edit Text
                </span>
                <button
                  type="button"
                  onClick={() => deleteElement(selectedElement.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-[11px] font-medium text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete</span>
                </button>
              </div>

              <div>
                <label className="text-xs text-neutral-600 block mb-1.5">
                  Text Content
                </label>
                <textarea
                  rows={4}
                  value={selectedElement.text}
                  onChange={(e) =>
                    updateElement(selectedElement.id, { text: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-black/10 text-sm text-neutral-900 outline-none focus:border-[#5CA9AD] resize-y"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-neutral-600 mb-1">
                  <span>Box Width ({selectedElement.widthPx}px)</span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={430}
                  value={selectedElement.widthPx}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      widthPx: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#5CA9AD]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-neutral-600 block mb-1.5">
                    Font
                  </label>
                  <select
                    value={selectedElement.fontFamily}
                    onChange={(e) =>
                      updateElement(selectedElement.id, {
                        fontFamily: e.target.value as "serif" | "sans" | "mono",
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-black/10 text-xs outline-none"
                  >
                    <option value="serif">Frank Ruhl Libre</option>
                    <option value="sans">Plus Jakarta Sans</option>
                    <option value="mono">Monospace</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-neutral-600 block mb-1.5">
                    Color
                  </label>
                  <input
                    type="color"
                    value={selectedElement.color}
                    onChange={(e) =>
                      updateElement(selectedElement.id, {
                        color: e.target.value,
                      })
                    }
                    className="w-full h-9 rounded-xl border border-black/10 cursor-pointer bg-transparent"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-neutral-600 mb-1">
                  <span>Font Size ({selectedElement.fontSize}px)</span>
                </div>
                <input
                  type="range"
                  min={9}
                  max={48}
                  value={selectedElement.fontSize}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      fontSize: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#5CA9AD]"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateElement(selectedElement.id, {
                      bold: !selectedElement.bold,
                    })
                  }
                  className={`p-2 rounded-xl border cursor-pointer ${
                    selectedElement.bold
                      ? "bg-neutral-900 text-white border-neutral-900"
                      : "bg-white border-black/10 text-neutral-700"
                  }`}
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateElement(selectedElement.id, {
                      italic: !selectedElement.italic,
                    })
                  }
                  className={`p-2 rounded-xl border cursor-pointer ${
                    selectedElement.italic
                      ? "bg-neutral-900 text-white border-neutral-900"
                      : "bg-white border-black/10 text-neutral-700"
                  }`}
                >
                  <Italic className="w-4 h-4" />
                </button>

                <div className="flex-1 grid grid-cols-3 gap-1.5 ml-2">
                  {(["left", "center", "right"] as const).map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() =>
                        updateElement(selectedElement.id, { align: al })
                      }
                      className={`py-2 rounded-xl flex items-center justify-center border cursor-pointer ${
                        selectedElement.align === al
                          ? "bg-neutral-900 text-white border-neutral-900"
                          : "bg-white border-black/10 text-neutral-700"
                      }`}
                    >
                      {al === "left" && <AlignLeft className="w-3.5 h-3.5" />}
                      {al === "center" && (
                        <AlignCenter className="w-3.5 h-3.5" />
                      )}
                      {al === "right" && <AlignRight className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-black/[0.06]">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5CA9AD]">
                  Edit Image
                </span>
                <button
                  type="button"
                  onClick={() => deleteElement(selectedElement.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-[11px] font-medium text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete</span>
                </button>
              </div>

              <input
                ref={replaceImageInputRef}
                type="file"
                accept="image/*"
                onChange={handleReplaceImage}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => replaceImageInputRef.current?.click()}
                className="w-full py-2.5 px-4 rounded-2xl bg-[#5CA9AD] hover:bg-[#4e999d] text-white text-xs font-medium flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Change / Replace Image</span>
              </button>

              <div>
                <div className="flex justify-between text-xs text-neutral-600 mb-1">
                  <span>Width ({selectedElement.widthPx}px)</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={380}
                  value={selectedElement.widthPx}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      widthPx: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#5CA9AD]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-neutral-600 mb-1">
                  <span>Corner Radius ({selectedElement.rounded}px)</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={selectedElement.rounded}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      rounded: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#5CA9AD]"
                />
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}