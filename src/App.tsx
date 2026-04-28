import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Download,
  ArrowRight,
  Loader2,
  RefreshCcw,
  Info,
  Hash,
  Copy,
  Trash2,
  Layout,
  Code,
  Globe,
  Smartphone,
  Palette,
  Check,
  ChevronDown,
  X,
  ExternalLink,
  Image as ImageIcon,
  Video,
  FileImage,
} from "lucide-react";
import gifshot from "gifshot";
import { generateIconSvg } from "./geminiService";

// --- Constants Moved Outside ---

const STYLES = [
  { name: "Lite", value: "lite" },
  { name: "Bold", value: "bold" },
  { name: "Blueprint", value: "blueprint" },
];

const ANIMATION_PRESETS = [
  {
    name: "Tilt",
    value: "tilt",
    variant: { rotate: [0, 5, -5, 0], transition: { duration: 0.5 } },
  },
  {
    name: "Pulse",
    value: "pulse",
    variant: { scale: [1, 1.1, 1], transition: { duration: 1.5 } },
  },
  {
    name: "Spin",
    value: "spin",
    variant: { rotate: 360, transition: { duration: 2, ease: "linear" } },
  },
  {
    name: "Float",
    value: "float",
    variant: { y: [0, -10, 0], transition: { duration: 2 } },
  },
  {
    name: "Bounce",
    value: "bounce",
    variant: { y: [0, -20, 0], transition: { duration: 0.6, ease: "easeOut" } },
  },
  {
    name: "Fade",
    value: "fade",
    variant: { opacity: [1, 0.4, 1], transition: { duration: 1.5 } },
  },
];

const PRESETS = [
  {
    category: "Professional",
    items: ["Building", "Blueprint", "Compass", "Chart", "Target", "Megaphone"],
  },
  {
    category: "Utility",
    items: ["Web", "Phone", "Location", "User", "Settings", "Mail"],
  },
];

// --- Memoized Components ---

export default function App() {
  const [iconName, setIconName] = useState("");
  const [mood, setMood] = useState("");
  const [selectedColor, setSelectedColor] = useState("#4F46E5");
  const [hexInput, setHexInput] = useState("#4F46E5");
  const [selectedStyle, setSelectedStyle] = useState("lite");
  const [selectedAnimation, setSelectedAnimation] = useState("tilt");
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const [iconLabel, setIconLabel] = useState("");
  const [generatedIcons, setGeneratedIcons] = useState<string[]>([]);
  const [activeIconIndex, setActiveIconIndex] = useState(0);
  const [svgCode, setSvgCode] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isGifRecording, setIsGifRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // UI States
  const [activeTab, setActiveTab] = useState<"variants" | "bulk" | "dev">(
    "variants",
  );
  const [isTransparent, setIsTransparent] = useState(false);
  const [showPattern, setShowPattern] = useState(false);

  const resultRef = useRef<HTMLDivElement>(null);

  const handleGenerate = useCallback(
    async (e?: React.FormEvent, customName?: string) => {
      e?.preventDefault();
      const nameToUse = customName || iconName;
      if (!nameToUse.trim()) return;

      setIsGenerating(true);
      setError(null);
      try {
        const isBulk = nameToUse.includes(",");

        if (isBulk) {
          // Bulk Set Generation
          const items = nameToUse
            .split(",")
            .map((i) => i.trim())
            .slice(0, 5); // Limit to 5 for performance
          const tasks = items.map((item) =>
            generateIconSvg(item, selectedColor, selectedStyle, mood),
          );
          const svgs = await Promise.all(tasks);
          setGeneratedIcons(svgs);
          setActiveIconIndex(0);
          setSvgCode(svgs[0]);
          setActiveTab("bulk");
        } else {
          // Single Icon Multi-variant Generation
          const tasks = STYLES.map((s) =>
            generateIconSvg(nameToUse, selectedColor, s.value, mood),
          );
          const svgs = await Promise.all(tasks);
          setGeneratedIcons(svgs);
          setActiveIconIndex(0);
          setSvgCode(svgs[0]);
          setActiveTab("variants");
        }
      } catch (err: any) {
        setError(err.message || "Synthesis failed.");
        console.error(err);
      } finally {
        setIsGenerating(false);
        if (resultRef.current) {
          resultRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }
    },
    [iconName, selectedColor, selectedStyle, mood],
  );

  const copyAsCode = useCallback(
    (type: "react" | "vue" | "tailwind") => {
      if (!svgCode) return;
      let code = "";
      const cleanSvg = svgCode
        .replace(/width=".*?"/, 'radius="1em"')
        .replace(/height=".*?"/, "");

      switch (type) {
        case "react":
          code = `const Icon = (props) => (\n  ${cleanSvg.replace("<svg", "<svg {...props}")}\n);`;
          break;
        case "vue":
          code = `<template>\n  ${cleanSvg}\n</template>`;
          break;
        case "tailwind":
          code = `<div class="w-6 h-6 text-indigo-600">\n  ${cleanSvg}\n</div>`;
          break;
      }
      navigator.clipboard.writeText(code);
    },
    [svgCode],
  );

  const handleColorChange = useCallback((color: string) => {
    setSelectedColor(color);
    setHexInput(color.toUpperCase());
  }, []);

  const handleHexInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setHexInput(val);
      if (/^#[0-9A-F]{6}$/i.test(val)) {
        setSelectedColor(val);
      }
    },
    [],
  );

  const animationVariant = useMemo(() => {
    const preset =
      ANIMATION_PRESETS.find((p) => p.value === selectedAnimation) ||
      ANIMATION_PRESETS[0];
    const variant = { ...preset.variant } as any;
    if (variant.transition) {
      variant.transition = {
        ...variant.transition,
        duration: (variant.transition.duration || 1) * animationSpeed,
        repeat: Infinity,
      };
    } else {
      variant.transition = { repeat: Infinity, duration: 0.5 * animationSpeed };
    }
    return variant;
  }, [selectedAnimation, animationSpeed]);

  const handlePresetClick = useCallback(
    (preset: string) => {
      setIconName(preset);
      handleGenerate(undefined, preset);
    },
    [handleGenerate],
  );

  const downloadAnimatedSvg = useCallback(() => {
    if (!svgCode) return;

    // Inject CSS animations for embedded export
    let animatedSvg = svgCode;
    const preset = ANIMATION_PRESETS.find((p) => p.value === selectedAnimation);
    const speed = animationSpeed || 1;

    if (preset && selectedAnimation !== "none") {
      const cssMap: Record<string, string> = {
        spin: `@keyframes icon-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } .animated-icon { transform-origin: center; animation: icon-spin ${2 * speed}s linear infinite; }`,
        pulse: `@keyframes icon-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } } .animated-icon { transform-origin: center; animation: icon-pulse ${1.5 * speed}s ease-in-out infinite; }`,
        float: `@keyframes icon-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } } .animated-icon { animation: icon-float ${2 * speed}s ease-in-out infinite; }`,
        bounce: `@keyframes icon-bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-20px); } } .animated-icon { animation: icon-bounce ${0.6 * speed}s ease-out infinite; }`,
        fade: `@keyframes icon-fade { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } } .animated-icon { animation: icon-fade ${1.5 * speed}s ease-in-out infinite; }`,
        tilt: `@keyframes icon-tilt { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(5deg); } 75% { transform: rotate(-5deg); } } .animated-icon { transform-origin: center; animation: icon-tilt ${0.5 * speed}s ease-in-out infinite; }`,
      };

      const styleTag = `<style>${cssMap[selectedAnimation] || ""}</style>`;
      const contentMatch = animatedSvg.match(/<svg[^>]*>([\s\S]*)<\/svg>/i);
      if (contentMatch) {
        const content = contentMatch[1];
        const svgTag = animatedSvg.match(/<svg[^>]*>/i)?.[0] || "<svg>";
        animatedSvg = `${svgTag}${styleTag}<g class="animated-icon">${content}</g></svg>`;
      }
    }

    const blob = new Blob([animatedSvg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `icon-animated.svg`;
    link.click();
  }, [svgCode, selectedAnimation, animationSpeed]);

  const downloadStaticSvg = useCallback(() => {
    if (!svgCode) return;
    
    // Deep clean SVG for design software (Remove styles and interaction)
    const staticSvg = svgCode
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<animate[\s\S]*?\/>/gi, "")
      .replace(/<animateTransform[\s\S]*?\/>/gi, "")
      .replace(/on\w+=".*?"/gi, "");

    const blob = new Blob([staticSvg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `icon-static.svg`;
    link.click();
  }, [svgCode]);

  const exportAsImage = useCallback(
    (format: "png" | "jpg") => {
      if (!svgCode) return;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const size = 1024;
      canvas.width = size;
      canvas.height = size;
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCode)}`;
      img.onload = () => {
        if (!isTransparent || format === "jpg") {
          ctx.fillStyle = "white";
          ctx.fillRect(0, 0, size, size);
        } else {
          ctx.clearRect(0, 0, size, size);
        }
        ctx.drawImage(img, 128, 128, 768, 768);
        const link = document.createElement("a");
        link.href = canvas.toDataURL(
          format === "png" ? "image/png" : "image/jpeg",
        );
        link.download = `icon.${format}`;
        link.click();
      };
    },
    [svgCode, isTransparent],
  );

  const exportAsWebM = useCallback(async () => {
    if (!svgCode || isRecording) return;

    setIsRecording(true);
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setIsRecording(false);
      return;
    }

    const stream = canvas.captureStream(60);
    const recorder = new MediaRecorder(stream, {
      mimeType: "video/webm; codecs=vp9",
    });
    const chunks: Blob[] = [];

    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "icon-animation.webm";
      link.click();
      setIsRecording(false);
    };

    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCode)}`;

    await new Promise((resolve) => (img.onload = resolve));

    recorder.start();
    const startTime = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed > 3000) {
        recorder.stop();
        return;
      }

      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.translate(size / 2, size / 2);

      // Replicate Framer Motion math for Canvas
      const t = elapsed / 1000 / (animationSpeed || 1);
      if (selectedAnimation === "spin") ctx.rotate(t * Math.PI);
      if (selectedAnimation === "pulse") {
        const s = 1 + Math.sin(t * Math.PI * 1.33) * 0.05;
        ctx.scale(s, s);
      }
      if (selectedAnimation === "tilt")
        ctx.rotate(Math.sin(t * Math.PI * 4) * 0.08);
      if (selectedAnimation === "bounce")
        ctx.translate(0, -Math.abs(Math.sin(t * Math.PI * 3.33)) * 40);
      if (selectedAnimation === "float")
        ctx.translate(0, Math.sin(t * Math.PI) * 20);
      if (selectedAnimation === "fade")
        ctx.globalAlpha = 0.7 + Math.sin(t * Math.PI * 1.33) * 0.3;

      ctx.drawImage(
        img,
        -size / 2 + 64,
        -size / 2 + 64,
        size - 128,
        size - 128,
      );
      ctx.restore();

      requestAnimationFrame(renderFrame);
    };

    requestAnimationFrame(renderFrame);
  }, [svgCode, selectedAnimation, animationSpeed, isRecording]);

  const exportAsGIF = useCallback(async () => {
    if (!svgCode || isGifRecording) return;

    setIsGifRecording(true);
    const size = 400;
    const frames: string[] = [];
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setIsGifRecording(false);
      return;
    }

    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCode)}`;
    await new Promise((resolve) => (img.onload = resolve));

    const totalFrames = 20;
    const duration = 2000; // 2 seconds loop

    for (let i = 0; i < totalFrames; i++) {
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = "white"; // GIF often needs solid bg for best results in gifshot
      ctx.fillRect(0, 0, size, size);
      ctx.save();
      ctx.translate(size / 2, size / 2);

      const t = ((i / totalFrames) * 2) / (animationSpeed || 1);
      if (selectedAnimation === "spin") ctx.rotate(t * Math.PI);
      if (selectedAnimation === "pulse") {
        const s = 1 + Math.sin(t * Math.PI * 1.33) * 0.05;
        ctx.scale(s, s);
      }
      if (selectedAnimation === "tilt")
        ctx.rotate(Math.sin(t * Math.PI * 4) * 0.08);
      if (selectedAnimation === "bounce")
        ctx.translate(0, -Math.abs(Math.sin(t * Math.PI * 3.33)) * 40);
      if (selectedAnimation === "float")
        ctx.translate(0, Math.sin(t * Math.PI) * 20);
      if (selectedAnimation === "fade")
        ctx.globalAlpha = 0.7 + Math.sin(t * Math.PI * 1.33) * 0.3;

      ctx.drawImage(img, -size / 2 + 32, -size / 2 + 32, size - 64, size - 64);
      ctx.restore();
      frames.push(canvas.toDataURL("image/png"));
    }

    (gifshot as any).createGIF(
      {
        images: frames,
        gifWidth: size,
        gifHeight: size,
        interval: duration / 1000 / totalFrames,
        numFrames: totalFrames,
      },
      (obj: any) => {
        if (!obj.error) {
          const link = document.createElement("a");
          link.href = obj.image;
          link.download = "icon-animation.gif";
          link.click();
        }
        setIsGifRecording(false);
      },
    );
  }, [svgCode, selectedAnimation, animationSpeed, isGifRecording]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1F2937] font-sans selection:bg-indigo-500 selection:text-white pb-24">
      {/* Pattern Modal */}
      <AnimatePresence>
        {showPattern && svgCode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-white/80 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white border border-gray-200 rounded-[40px] shadow-2xl w-full max-w-4xl p-8 overflow-hidden relative"
            >
              <button
                onClick={() => setShowPattern(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 text-gray-400"
              >
                <X />
              </button>
              <h3 className="text-3xl font-black mb-8 text-gray-900 uppercase tracking-tighter">
                Seamless Pattern
              </h3>
              <div
                className="w-full h-[500px] rounded-3xl border border-gray-100 shadow-inner"
                style={{
                  backgroundImage: `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCode)}")`,
                  backgroundSize: "100px 100px",
                  backgroundRepeat: "repeat",
                }}
              />
              <div className="mt-8 flex justify-between items-center">
                <p className="text-sm text-gray-500">
                  Perfectly balanced geometry for UI backgrounds.
                </p>
                <button
                  onClick={() => exportAsImage("png")}
                  className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-2xl"
                >
                  Export Render
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-7xl mx-auto px-6 py-12 md:py-20 flex flex-col items-center">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border border-gray-200 bg-white shadow-sm mb-6">
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] font-bold text-gray-500">
              Vector Forge Pro v4
            </span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-4 text-gray-900 leading-tight">
            Iconly. <span className="text-indigo-600">Pro</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-xl mx-auto font-normal">
            Advanced vector workspace for cohesive asset systems.
          </p>
        </div>

        {/* Input Control Center */}
        <div className="w-full max-w-6xl grid lg:grid-cols-[1.2fr_1fr] gap-8">
          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-[32px] p-8 shadow-sm">
              <form onSubmit={(e) => handleGenerate(e)} className="space-y-6">
                <div className="space-y-4">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                    Subject or Comma-separated Set
                  </label>
                  <div className="relative">
                    <input
                      value={iconName}
                      onChange={(e) => setIconName(e.target.value)}
                      placeholder="Home, User, Settings, Cart (for sets)"
                      className="w-full px-6 py-5 bg-gray-50 border border-gray-100 rounded-2xl text-lg font-medium focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all"
                    />
                    <Hash
                      size={20}
                      className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                      Mood Palette
                    </label>
                    <div className="relative">
                      <input
                        value={mood}
                        onChange={(e) => setMood(e.target.value)}
                        placeholder="e.g. Cyberpunk, Luxury"
                        className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none pr-10"
                      />
                      <Palette
                        size={16}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                      Base Color
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        value={selectedColor}
                        onChange={(e) => handleColorChange(e.target.value)}
                        className="w-12 h-12 rounded-xl cursor-pointer bg-transparent p-0"
                      />
                      <input
                        value={hexInput}
                        onChange={handleHexInput}
                        className="flex-1 px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl font-mono text-sm uppercase"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isGenerating || !iconName.trim()}
                  className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 transition-all disabled:opacity-50 active:scale-[0.98]"
                >
                  {isGenerating ? (
                    <Loader2 className="animate-spin mx-auto" />
                  ) : (
                    "Initiate Design System Synthesis"
                  )}
                </button>
              </form>
            </div>

            <div className="bg-white border border-gray-200 rounded-[32px] p-8 shadow-sm">
              <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400 block mb-6">
                Discovery Presets
              </label>
              <div className="grid grid-cols-2 gap-8">
                {PRESETS.map((cat) => (
                  <div key={cat.category}>
                    <h4 className="text-[10px] font-mono text-gray-300 mb-4">
                      {cat.category}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {cat.items.map((p) => (
                        <button
                          key={p}
                          onClick={() => handlePresetClick(p)}
                          className="px-4 py-2 bg-gray-50 rounded-xl text-[10px] font-bold text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all uppercase tracking-widest"
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-[32px] p-8 shadow-sm space-y-8">
              <div className="space-y-4">
                <label className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                  System Variant
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {STYLES.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setSelectedStyle(s.value)}
                      className={`p-4 rounded-2xl border text-left flex justify-between items-center transition-all ${selectedStyle === s.value ? "bg-indigo-600 border-indigo-600 text-white shadow-lg" : "bg-gray-50 border-gray-100 text-gray-400 hover:border-indigo-200"}`}
                    >
                      <span className="text-[10px] font-black uppercase tracking-widest">
                        {s.name}
                      </span>
                      {selectedStyle === s.value && <Check size={14} />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-8 border-t border-gray-50">
                <p className="text-center text-[10px] leading-relaxed uppercase tracking-widest text-gray-400">
                  Iconly.Pro utilizing advanced neural synthesis for elite design
                  systems.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Results Area */}
        <AnimatePresence>
          {svgCode && !isGenerating && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-6xl mt-24 space-y-12"
              ref={resultRef}
            >
              <div className="grid lg:grid-cols-[1fr_400px] gap-16">
                <div className="space-y-8">
                  <div className="aspect-square bg-white border border-gray-100 rounded-[56px] shadow-2xl p-24 flex items-center justify-center relative group overflow-hidden">
                    <motion.div
                      key={`${activeIconIndex}-${selectedAnimation}`}
                      variants={{
                        hover: animationVariant,
                        idle: { scale: 1, rotate: 0 },
                      }}
                      animate="idle"
                      whileHover="hover"
                      className="w-48 h-48 [&>svg]:w-full [&>svg]:h-full"
                      dangerouslySetInnerHTML={{
                        __html: generatedIcons[activeIconIndex],
                      }}
                    />
                    <div className="absolute top-10 left-10 flex items-center space-x-3">
                      <div className="w-2 h-2 rounded-full bg-indigo-500" />
                      <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px]">
                        {iconName.split(",")[activeIconIndex] || iconName}
                      </span>
                    </div>
                    <button
                      onClick={() => setShowPattern(true)}
                      className="absolute bottom-10 right-10 flex items-center space-x-2 bg-gray-50 px-4 py-2 rounded-xl text-[9px] font-bold uppercase tracking-widest text-gray-400 hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                    >
                      <Layout size={12} />
                      <span>Create Pattern</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-5 gap-4">
                    {generatedIcons.map((svg, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setActiveIconIndex(idx);
                          setSvgCode(svg);
                        }}
                        className={`aspect-square p-6 rounded-[32px] border-2 transition-all ${activeIconIndex === idx ? "bg-white border-indigo-600 shadow-xl scale-105" : "bg-gray-50 border-gray-100 opacity-40 hover:opacity-100"}`}
                        dangerouslySetInnerHTML={{ __html: svg }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-10">
                  <div className="flex bg-gray-100 p-1 rounded-2xl">
                    {["Variants", "Bulk", "Dev"].map((t) => (
                      <button
                        key={t}
                        onClick={() => setActiveTab(t.toLowerCase() as any)}
                        className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === t.toLowerCase() ? "bg-white text-gray-900 shadow-sm" : "text-gray-400 hover:text-gray-600"}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  {activeTab === "dev" ? (
                    <div className="space-y-6">
                      <h4 className="text-xs font-black uppercase tracking-[0.2em] text-gray-900">
                        Developer Snippets
                      </h4>
                      <div className="space-y-3">
                        {[
                          {
                            n: "React Component",
                            t: "react" as const,
                            i: Smartphone,
                          },
                          { n: "Vue Template", t: "vue" as const, i: Code },
                          {
                            n: "Tailwind Utility",
                            t: "tailwind" as const,
                            i: Globe,
                          },
                        ].map((btn) => (
                          <button
                            key={btn.n}
                            onClick={() => copyAsCode(btn.t)}
                            className="w-full flex items-center justify-between p-5 bg-white border border-gray-200 rounded-[22px] hover:border-indigo-400 hover:bg-indigo-50/20 transition-all group active:scale-[0.98]"
                          >
                            <div className="flex items-center space-x-4 text-gray-500">
                              <btn.i
                                size={18}
                                className="opacity-40 group-hover:opacity-100"
                              />
                              <span className="text-[10px] font-bold uppercase tracking-widest">
                                {btn.n}
                              </span>
                            </div>
                            <Copy size={14} className="text-gray-300" />
                          </button>
                        ))}
                      </div>
                      <p className="text-[10px] text-gray-300 leading-relaxed uppercase tracking-widest">
                        One-click deployment assets. Paths optimized for
                        performance.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      <h4 className="text-xs font-black uppercase tracking-[0.2em] text-gray-900 flex justify-between items-center">
                        Assembly Pipeline
                        <button
                          onClick={() => setIsTransparent(!isTransparent)}
                          className={`flex items-center space-x-2 px-3 py-1 rounded-lg border transition-all ${isTransparent ? "bg-indigo-50 border-indigo-200 text-indigo-600" : "bg-gray-50 border-gray-100 text-gray-400"}`}
                        >
                          <span className="text-[9px] font-bold uppercase tracking-widest">
                            {isTransparent ? "Transparent" : "Opaque"}
                          </span>
                        </button>
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          {
                            l: "Static SVG",
                            fn: downloadStaticSvg,
                            icon: Download,
                          },
                          {
                            l: "Animated SVG",
                            fn: downloadAnimatedSvg,
                            icon: Globe,
                          },
                          {
                            l: "PNG 1024x",
                            fn: () => exportAsImage("png"),
                            icon: ImageIcon,
                          },
                          {
                            l: "JPG Print",
                            fn: () => exportAsImage("jpg"),
                            icon: Layout,
                          },
                          {
                            l: isRecording ? "Recording..." : "WebM Clip",
                            fn: exportAsWebM,
                            icon: Video,
                            disabled: isRecording,
                          },
                          {
                            l: isGifRecording ? "Baking..." : "GIF Loop",
                            fn: exportAsGIF,
                            icon: FileImage,
                            disabled: isGifRecording,
                          },
                        ].map((btn) => (
                          <button
                            key={btn.l}
                            onClick={btn.fn}
                            disabled={btn.disabled}
                            className="flex flex-col items-center justify-center p-6 bg-white border border-gray-200 rounded-3xl hover:bg-gray-900 hover:text-white transition-all group disabled:opacity-20"
                          >
                            <btn.icon
                              size={20}
                              className="mb-2 opacity-20 group-hover:opacity-100"
                            />
                            <span className="text-[9px] font-black uppercase tracking-widest whitespace-nowrap">
                              {btn.l}
                            </span>
                          </button>
                        ))}
                      </div>

                      <div className="space-y-4 pt-10 border-t border-gray-100">
                        <label className="text-[10px] uppercase font-bold tracking-widest text-gray-400">
                          Motion Signature
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {ANIMATION_PRESETS.map((p) => (
                            <button
                              key={p.value}
                              onClick={() => setSelectedAnimation(p.value)}
                              className={`py-3 text-[8px] font-black uppercase tracking-widest rounded-xl border transition-all ${selectedAnimation === p.value ? "bg-white border-gray-200 text-gray-900 shadow-sm" : "border-transparent text-gray-300 hover:text-gray-500"}`}
                            >
                              {p.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 text-red-500 font-bold text-xs uppercase tracking-widest px-8 py-4 bg-red-50 border border-red-100 rounded-2xl flex items-center space-x-3 shadow-sm"
          >
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-red-500 text-white text-[10px]">
              !
            </span>
            <span>{error}</span>
          </motion.div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-gray-100 flex justify-between items-center text-gray-300">
        <div className="text-[10px] font-bold uppercase tracking-[0.3em]">
          Iconly.Pro / Studio Systems © 2026
        </div>
        <div className="flex space-x-8 text-[10px] font-bold uppercase tracking-widest">
          <a href="#" className="hover:text-gray-900">
            Documentation
          </a>
          <a href="#" className="hover:text-gray-900">
            API
          </a>
        </div>
      </footer>
    </div>
  );
}
