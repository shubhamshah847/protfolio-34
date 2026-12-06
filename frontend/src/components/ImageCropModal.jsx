import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Crop,
  FlipHorizontal,
  RefreshCw,
  RotateCw,
  Sliders,
  UploadCloud,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export default function ImageCropModal({
  isOpen,
  onClose,
  onSave,
  initialImage = "",
  title = "Crop & Edit Image",
  initialAspect = "16:9",
}) {
  const [imageSrc, setImageSrc] = useState(initialImage);
  const [fileError, setFileError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [aspect, setAspect] = useState(initialAspect); // "16:9", "4:3", "1:1", "free"

  // Adjustments
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [activeToolTab, setActiveToolTab] = useState("crop"); // 'crop' | 'adjust'
  const [cropRect, setCropRect] = useState({ x: 0, y: 0, width: 100, height: 100 });

  // Pan offsets
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);
  const imageRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setImageSrc(initialImage || "");
      setFileError("");
      setZoom(1);
      setRotation(0);
      setFlipH(false);
      setBrightness(100);
      setContrast(100);
      setSaturation(100);
      setCropRect({ x: 0, y: 0, width: 100, height: 100 });
      setOffset({ x: 0, y: 0 });
      setAspect(initialAspect);
      setActiveToolTab("crop");
    }
  }, [isOpen, initialImage, initialAspect]);

  useEffect(() => {
    if (!isDragging) return undefined;
    const stopDragging = () => setIsDragging(false);
    window.addEventListener("mouseup", stopDragging);
    window.addEventListener("touchend", stopDragging);
    return () => {
      window.removeEventListener("mouseup", stopDragging);
      window.removeEventListener("touchend", stopDragging);
    };
  }, [isDragging]);

  if (!isOpen) return null;

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFileError("Please choose a valid image file (PNG, JPG, WebP, or GIF).");
      return;
    }
    setFileError("");
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result);
      setOffset({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      setFlipH(false);
      setCropRect({ x: 0, y: 0, width: 100, height: 100 });
    };
    reader.readAsDataURL(file);
  };

  // Drag to pan
  const handlePointerDown = (e) => {
    if (!imageSrc) return;
    setIsDragging(true);
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    dragStart.current = { x: clientX - offset.x, y: clientY - offset.y };
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    setOffset({
      x: clientX - dragStart.current.x,
      y: clientY - dragStart.current.y,
    });
  };

  const handlePointerUp = () => setIsDragging(false);

  const rotate90 = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const resetAll = () => {
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setOffset({ x: 0, y: 0 });
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setCropRect({ x: 0, y: 0, width: 100, height: 100 });
  };

  const getAspectRatioNumeric = () => {
    if (aspect === "16:9") return 16 / 9;
    if (aspect === "4:3") return 4 / 3;
    if (aspect === "1:1") return 1;
    return null; // free
  };

  // Export cropped canvas matching viewport preview accurately
  const handleApplyCrop = () => {
    if (!imageSrc) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const boxElem = containerRef.current;
      const imgElem = imageRef.current;
      const boxW = boxElem?.clientWidth || 400;
      const boxH = boxElem?.clientHeight || 400;
      const baseW = imgElem?.offsetWidth || boxW;
      const baseH = imgElem?.offsetHeight || boxH;

      const maxDim = Math.max(boxW, boxH, 1);
      const naturalScale = Math.max(img.naturalWidth / Math.max(baseW, 1), 1);
      const renderScale = Math.min(1600 / maxDim, Math.max(2, naturalScale));

      const stageCanvas = document.createElement("canvas");
      stageCanvas.width = Math.max(1, Math.round(boxW * renderScale));
      stageCanvas.height = Math.max(1, Math.round(boxH * renderScale));
      const stageCtx = stageCanvas.getContext("2d");

      stageCtx.fillStyle = "#000000";
      stageCtx.fillRect(0, 0, stageCanvas.width, stageCanvas.height);
      stageCtx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;

      stageCtx.save();
      stageCtx.translate(
        stageCanvas.width / 2 + offset.x * renderScale,
        stageCanvas.height / 2 + offset.y * renderScale
      );
      stageCtx.scale(flipH ? -zoom : zoom, zoom);
      stageCtx.rotate((rotation * Math.PI) / 180);
      stageCtx.drawImage(
        img,
        (-baseW * renderScale) / 2,
        (-baseH * renderScale) / 2,
        baseW * renderScale,
        baseH * renderScale
      );
      stageCtx.restore();

      const sx = (cropRect.x / 100) * stageCanvas.width;
      const sy = (cropRect.y / 100) * stageCanvas.height;
      const sw = Math.max(1, (cropRect.width / 100) * stageCanvas.width);
      const sh = Math.max(1, (cropRect.height / 100) * stageCanvas.height);

      const outScale = Math.min(1, 1200 / Math.max(sw, sh));
      const outCanvas = document.createElement("canvas");
      outCanvas.width = Math.max(1, Math.round(sw * outScale));
      outCanvas.height = Math.max(1, Math.round(sh * outScale));
      const outCtx = outCanvas.getContext("2d");
      outCtx.drawImage(stageCanvas, sx, sy, sw, sh, 0, 0, outCanvas.width, outCanvas.height);

      const croppedDataUrl = outCanvas.toDataURL("image/jpeg", 0.85);
      onSave(croppedDataUrl);
      onClose();
    };
    img.onerror = () => {
      setFileError("Could not process this image. Please try another file.");
    };
    img.src = imageSrc;
  };

  const clampCropRect = (next) => {
    const x = Math.min(100, Math.max(0, Number(next.x) || 0));
    const y = Math.min(100, Math.max(0, Number(next.y) || 0));
    const maxWidth = Math.max(0, 100 - x);
    const maxHeight = Math.max(0, 100 - y);
    const width = Math.min(maxWidth, Math.max(10, Number(next.width) || 10));
    const height = Math.min(maxHeight, Math.max(10, Number(next.height) || 10));
    return { x, y, width, height };
  };

  const aspectNumeric = getAspectRatioNumeric();

  return (
    <div className="crop-modal-backdrop" onClick={onClose}>
      <div className="crop-modal-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="crop-modal-header">
          <div className="flex items-center gap-2">
            <Crop size={18} className="text-white" />
            <h3 className="font-semibold text-base text-white">{title}</h3>
          </div>
          <button className="text-zinc-400 hover:text-white transition-colors" onClick={onClose} type="button" aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="crop-modal-body">
          {fileError && (
            <div className="mb-3 rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-2 text-xs text-red-200 mono">
              {fileError}
            </div>
          )}
          {!imageSrc ? (
            <div className="crop-upload-placeholder">
              <UploadCloud size={40} className="text-gray-400 mb-3" />
              <p className="text-sm font-medium text-gray-200">Select an image to crop & edit</p>
              <p className="text-xs text-gray-400 mt-1 mb-4">Supports PNG, JPG, WebP, GIF</p>
              <label className="btn-primary cursor-pointer">
                <span>Browse File</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
              </label>
            </div>
          ) : (
            <div className="crop-workspace">
              {/* Crop Frame Area */}
              <div
                className="crop-canvas-wrapper"
                onMouseDown={handlePointerDown}
                onMouseMove={handlePointerMove}
                onMouseUp={handlePointerUp}
                onTouchStart={handlePointerDown}
                onTouchMove={handlePointerMove}
                onTouchEnd={handlePointerUp}
              >
                <div
                  ref={containerRef}
                  className="crop-box-viewport"
                  style={{
                    aspectRatio: aspectNumeric ? `${aspectNumeric}` : undefined,
                    maxWidth: "100%",
                    maxHeight: "360px",
                    cursor: isDragging ? "grabbing" : "grab",
                  }}
                >
                  <img
                    ref={imageRef}
                    src={imageSrc}
                    alt="Editable preview"
                    className="crop-target-img select-none pointer-events-none"
                    style={{
                      transform: `translate(${offset.x}px, ${offset.y}px) scale(${flipH ? -zoom : zoom}, ${zoom}) rotate(${rotation}deg)`,
                      filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`,
                    }}
                  />
                  <div
                    className="crop-selection-box"
                    style={{
                      left: `${cropRect.x}%`,
                      top: `${cropRect.y}%`,
                      width: `${cropRect.width}%`,
                      height: `${cropRect.height}%`,
                    }}
                  />
                  <div className="crop-grid-overlay" />
                </div>
                <div className="crop-drag-hint">Drag image to position • Scroll or use sliders below</div>
              </div>

              {/* Controls Bar */}
              <div className="crop-controls-panel">
                {/* Mode Tabs */}
                <div className="crop-tabs">
                  <button
                    type="button"
                    className={`crop-tab-btn ${activeToolTab === "crop" ? "active" : ""}`}
                    onClick={() => setActiveToolTab("crop")}
                  >
                    <Crop size={14} /> Crop & Transform
                  </button>
                  <button
                    type="button"
                    className={`crop-tab-btn ${activeToolTab === "adjust" ? "active" : ""}`}
                    onClick={() => setActiveToolTab("adjust")}
                  >
                    <Sliders size={14} /> Adjustments
                  </button>
                  <label className="crop-tab-change-file">
                    <span>Change Image</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
                  </label>
                </div>

                {activeToolTab === "crop" && (
                  <div className="crop-toolset space-y-3 mt-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400 mono">Crop Region:</span>
                        <button
                          type="button"
                          className="crop-aspect-btn"
                          onClick={() => setCropRect({ x: 0, y: 0, width: 100, height: 100 })}
                        >
                          Full area
                        </button>
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-gray-400 mono w-8">X:</span>
                        <input
                          type="range"
                          min="0"
                          max="90"
                          value={cropRect.x}
                          onChange={(e) => setCropRect((prev) => clampCropRect({ ...prev, x: Number(e.target.value) }))}
                          className="crop-slider flex-1"
                        />
                        <span className="text-gray-300 mono w-10 text-right">{cropRect.x}%</span>
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-gray-400 mono w-8">Y:</span>
                        <input
                          type="range"
                          min="0"
                          max="90"
                          value={cropRect.y}
                          onChange={(e) => setCropRect((prev) => clampCropRect({ ...prev, y: Number(e.target.value) }))}
                          className="crop-slider flex-1"
                        />
                        <span className="text-gray-300 mono w-10 text-right">{cropRect.y}%</span>
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-gray-400 mono w-12">Width:</span>
                        <input
                          type="range"
                          min="10"
                          max="100"
                          value={cropRect.width}
                          onChange={(e) => setCropRect((prev) => clampCropRect({ ...prev, width: Number(e.target.value) }))}
                          className="crop-slider flex-1"
                        />
                        <span className="text-gray-300 mono w-10 text-right">{cropRect.width}%</span>
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-gray-400 mono w-12">Height:</span>
                        <input
                          type="range"
                          min="10"
                          max="100"
                          value={cropRect.height}
                          onChange={(e) => setCropRect((prev) => clampCropRect({ ...prev, height: Number(e.target.value) }))}
                          className="crop-slider flex-1"
                        />
                        <span className="text-gray-300 mono w-10 text-right">{cropRect.height}%</span>
                      </div>
                    </div>

                    {/* Aspect Preset */}
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="text-gray-400 mono">Aspect Ratio:</span>
                      <div className="flex gap-1">
                        {["16:9", "4:3", "1:1", "free"].map((item) => (
                          <button
                            key={item}
                            type="button"
                            className={`crop-aspect-btn ${aspect === item ? "active" : ""}`}
                            onClick={() => {
                              setAspect(item);
                              setOffset({ x: 0, y: 0 });
                            }}
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Zoom Slider */}
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-gray-400 mono w-16">Zoom:</span>
                      <ZoomOut size={14} className="text-gray-400" />
                      <input
                        type="range"
                        min="1"
                        max="3"
                        step="0.05"
                        value={zoom}
                        onChange={(e) => setZoom(parseFloat(e.target.value))}
                        className="crop-slider flex-1"
                      />
                      <ZoomIn size={14} className="text-gray-400" />
                      <span className="text-gray-300 mono w-10 text-right">{Math.round(zoom * 100)}%</span>
                    </div>

                    {/* Transform Buttons */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="crop-mini-btn"
                          onClick={rotate90}
                          title="Rotate 90 degrees clockwise"
                        >
                          <RotateCw size={14} /> Rotate 90°
                        </button>
                        <button
                          type="button"
                          className="crop-mini-btn"
                          onClick={() => setFlipH((prev) => !prev)}
                          title="Flip Horizontal"
                        >
                          <FlipHorizontal size={14} /> Flip
                        </button>
                      </div>
                      <button
                        type="button"
                        className="crop-mini-btn text-gray-400 hover:text-white"
                        onClick={resetAll}
                        title="Reset transform & position"
                      >
                        <RefreshCw size={13} /> Reset
                      </button>
                    </div>
                  </div>
                )}

                {activeToolTab === "adjust" && (
                  <div className="crop-toolset space-y-3 mt-3">
                    {/* Brightness */}
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-gray-400 mono w-20">Brightness:</span>
                      <input
                        type="range"
                        min="50"
                        max="150"
                        value={brightness}
                        onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
                        className="crop-slider flex-1"
                      />
                      <span className="text-gray-300 mono w-10 text-right">{brightness}%</span>
                    </div>

                    {/* Contrast */}
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-gray-400 mono w-20">Contrast:</span>
                      <input
                        type="range"
                        min="50"
                        max="150"
                        value={contrast}
                        onChange={(e) => setContrast(parseInt(e.target.value, 10))}
                        className="crop-slider flex-1"
                      />
                      <span className="text-gray-300 mono w-10 text-right">{contrast}%</span>
                    </div>

                    {/* Saturation */}
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-gray-400 mono w-20">Saturation:</span>
                      <input
                        type="range"
                        min="0"
                        max="200"
                        value={saturation}
                        onChange={(e) => setSaturation(parseInt(e.target.value, 10))}
                        className="crop-slider flex-1"
                      />
                      <span className="text-gray-300 mono w-10 text-right">{saturation}%</span>
                    </div>

                    {/* Quick Filters */}
                    <div className="flex items-center gap-2 pt-1 text-xs">
                      <span className="text-gray-400 mono">Preset:</span>
                      <button
                        type="button"
                        className="crop-aspect-btn"
                        onClick={() => {
                          setSaturation(0);
                          setContrast(115);
                        }}
                      >
                        B&W Minimal
                      </button>
                      <button
                        type="button"
                        className="crop-aspect-btn"
                        onClick={() => {
                          setSaturation(135);
                          setContrast(110);
                          setBrightness(105);
                        }}
                      >
                        Vivid Pop
                      </button>
                      <button
                        type="button"
                        className="crop-aspect-btn"
                        onClick={() => {
                          setSaturation(100);
                          setContrast(100);
                          setBrightness(100);
                        }}
                      >
                        Normal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="crop-modal-footer">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary !bg-white !text-zinc-950 hover:!bg-zinc-200"
            onClick={handleApplyCrop}
            disabled={!imageSrc}
          >
            <Check size={16} /> Apply & Save Image
          </button>
        </div>
      </div>
    </div>
  );
}
