'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Download,
  Loader2,
  Play,
  Shuffle,
  Sparkles,
  Wand2,
} from 'lucide-react';

type AnimeStyleId = 'cel' | 'dreamwave' | 'sunrise' | 'neon';
type MotionPresetId = 'pan' | 'sway' | 'orbit' | 'pulse';

interface AnimeStyle {
  id: AnimeStyleId;
  name: string;
  description: string;
  palette: string[];
  accent: string;
  bloom: string;
}

interface MotionPreset {
  id: MotionPresetId;
  label: string;
  description: string;
}

interface SceneConfig {
  prompt: string;
  style: AnimeStyle;
  mood: string;
  keySymbol: string;
  motion: MotionPreset;
  duration: number;
  fps: number;
}

const animeStyles: AnimeStyle[] = [
  {
    id: 'cel',
    name: 'Studio Cel',
    description: 'Pastel gradients with thick black cut lines.',
    palette: ['#f5d7f2', '#ffdcdc', '#82b4ff', '#413364'],
    accent: '#ff7a9c',
    bloom: 'rgba(255, 240, 255, 0.35)',
  },
  {
    id: 'dreamwave',
    name: 'Dreamwave',
    description: 'Vaporwave tones and soft atmospheric haze.',
    palette: ['#20143f', '#472f7d', '#86d6f2', '#f9a8d4'],
    accent: '#7ae7ff',
    bloom: 'rgba(122, 231, 255, 0.28)',
  },
  {
    id: 'sunrise',
    name: 'Golden Sunrise',
    description: 'Warm cinematic hues and volumetric lighting.',
    palette: ['#2d2435', '#6f3d4d', '#f7a072', '#ffe8c2'],
    accent: '#ffd166',
    bloom: 'rgba(255, 209, 102, 0.28)',
  },
  {
    id: 'neon',
    name: 'Cyber Neon',
    description: 'High-contrast rim light and holographic neon.',
    palette: ['#020617', '#1e1b4b', '#4f46e5', '#a855f7'],
    accent: '#22d3ee',
    bloom: 'rgba(34, 211, 238, 0.25)',
  },
];

const motionPresets: MotionPreset[] = [
  {
    id: 'pan',
    label: 'Atmospheric Pan',
    description: 'Slow horizontal drift inspired by 90s establishing shots.',
  },
  {
    id: 'sway',
    label: 'Cel Sway',
    description: 'Gentle camera sway with parallax waves.',
  },
  {
    id: 'orbit',
    label: 'Hero Orbit',
    description: 'Circular orbit with dramatic parallax.',
  },
  {
    id: 'pulse',
    label: 'Heartbeat Pulse',
    description: 'Cyclical push-pull zoom synced to beats.',
  },
];

const moods = [
  'serene',
  'melancholic',
  'electrifying',
  'adventurous',
  'mysterious',
  'hopeful',
  'nostalgic',
  'ethereal',
];

const symbols = ['桜', '風', '夢', '光', '影', '魂', '星', '空'];

const defaultScene: SceneConfig = {
  prompt: 'Neon-lit rooftop duel during a summer thunderstorm.',
  style: animeStyles[3],
  mood: moods[2],
  keySymbol: symbols[4],
  motion: motionPresets[2],
  duration: 8,
  fps: 24,
};

const formatTime = (seconds: number) =>
  `${Math.floor(seconds)}:${`${Math.floor((seconds % 1) * 60)}`.padStart(2, '0')}`;

export function AnimeGenerator() {
  const [prompt, setPrompt] = useState(defaultScene.prompt);
  const [style, setStyle] = useState<AnimeStyle>(defaultScene.style);
  const [duration, setDuration] = useState(defaultScene.duration);
  const [fps, setFps] = useState(defaultScene.fps);
  const [motionPreset, setMotionPreset] = useState<MotionPreset>(defaultScene.motion);
  const [mood, setMood] = useState(defaultScene.mood);
  const [symbol, setSymbol] = useState(defaultScene.keySymbol);
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(
    () => () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      mediaRecorderRef.current?.stop();
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  const scene = useMemo<SceneConfig>(
    () => ({
      prompt,
      style,
      mood,
      keySymbol: symbol,
      motion: motionPreset,
      duration,
      fps,
    }),
    [prompt, style, mood, symbol, motionPreset, duration, fps],
  );

  const pickRandomScene = useCallback(() => {
    const randomPromptSeeds = [
      'Haunted bamboo forest illuminated by foxfire spirits.',
      'Sunrise over a floating Kyoto with airships passing by.',
      'Cyberpunk city idol preparing for a neon-soaked stage.',
      'Rebel pilot drifting through bioluminescent space whales.',
      'Mystic swordswoman meditating under cascading sakura.',
    ];

    setPrompt(randomPromptSeeds[Math.floor(Math.random() * randomPromptSeeds.length)]);
    setStyle(animeStyles[Math.floor(Math.random() * animeStyles.length)]);
    setMood(moods[Math.floor(Math.random() * moods.length)]);
    setSymbol(symbols[Math.floor(Math.random() * symbols.length)]);
    setMotionPreset(motionPresets[Math.floor(Math.random() * motionPresets.length)]);
  }, []);

  const drawScene = useCallback(
    (ctx: CanvasRenderingContext2D, t: number) => {
      const { palette, accent, bloom } = scene.style;
      const { width, height } = ctx.canvas;
      const normalizedT = (t % scene.duration) / scene.duration;
      const eased = 0.5 - 0.5 * Math.cos(normalizedT * Math.PI * 2);

      ctx.clearRect(0, 0, width, height);

      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, palette[0]);
      bg.addColorStop(0.5, palette[1]);
      bg.addColorStop(1, palette[2]);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const parallax = (layer: number) => {
        switch (scene.motion.id) {
          case 'pan':
            return Math.sin(normalizedT * Math.PI * 2 + layer) * (40 - layer * 10);
          case 'sway':
            return Math.sin(normalizedT * Math.PI * (1 + layer * 0.2)) * 25;
          case 'orbit':
            return (Math.sin(normalizedT * Math.PI * 2 + layer) * 60) / (layer + 1);
          case 'pulse':
            return Math.sin(normalizedT * Math.PI * 4) * (40 - layer * 8);
          default:
            return 0;
        }
      };

      const horizonY = height * 0.65;
      ctx.save();
      ctx.translate(parallax(0), 0);
      ctx.fillStyle = palette[3];
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      for (let x = 0; x <= width; x += 40) {
        const y =
          horizonY -
          Math.sin((x / width) * Math.PI * 4 + normalizedT * Math.PI * 2) * 40 -
          Math.random() * 10;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const starCount = 60;
      ctx.save();
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < starCount; i++) {
        const x = ((i * 73.37) % width) + parallax(1) * 0.5;
        const y =
          ((i * 19.42) % horizonY) +
          Math.sin(normalizedT * Math.PI * 4 + i) * 15 +
          Math.cos((i * 12.57) % 360) * 4;
        const size = (Math.sin((t + i) * 0.005) + 1.5) * 1.2;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
        gradient.addColorStop(0, accent);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      const characterX = width / 2 + parallax(2);
      const characterY = horizonY - 60 + Math.sin(normalizedT * Math.PI * 2) * 12;
      const outlineColor = '#121212';

      ctx.translate(characterX, characterY);
      ctx.scale(1 + eased * 0.05, 1 + eased * 0.05);

      const hairGradient = ctx.createLinearGradient(-40, -90, 40, -50);
      hairGradient.addColorStop(0, palette[2]);
      hairGradient.addColorStop(1, accent);
      ctx.fillStyle = hairGradient;
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-50, -60);
      ctx.bezierCurveTo(-60, -120, 60, -120, 50, -50);
      ctx.bezierCurveTo(45, -20, 30, -10, 0, -20);
      ctx.bezierCurveTo(-30, -30, -40, -20, -45, -40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = palette[3];
      ctx.beginPath();
      ctx.ellipse(0, -20, 38, 50, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(-12, -30, 9, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(12, -30, 9, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const glow = ctx.createRadialGradient(0, -30, 0, 0, -30, 18);
      glow.addColorStop(0, palette[2]);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.globalAlpha = 0.8 + Math.sin(normalizedT * Math.PI * 2) * 0.1;
      ctx.beginPath();
      ctx.arc(0, -30, 18 + Math.sin(normalizedT * Math.PI * 4) * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = accent;
      ctx.font = `${110 + eased * 20}px "Noto Sans JP", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.translate(width * 0.18 + parallax(1) * 0.2, height * 0.3);
      ctx.rotate(-Math.PI / 2.3);
      ctx.fillText(scene.keySymbol, 0, 0);
      ctx.restore();

      ctx.save();
      const lineCount = 8;
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 4;
      for (let i = 0; i < lineCount; i++) {
        const offset = (i / lineCount) * height;
        ctx.beginPath();
        ctx.moveTo(
          parallax(0) * 0.4 - 200,
          offset + Math.sin(normalizedT * Math.PI * 6 + i) * 30,
        );
        ctx.lineTo(
          width + 200,
          offset + Math.sin(normalizedT * Math.PI * 6 + i) * 30,
        );
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.font = '24px "IBM Plex Sans", sans-serif';
      ctx.fillText(`${scene.mood.toUpperCase()} • ${scene.motion.label}`, 24, 48);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.font = '600 32px "Space Grotesk", sans-serif';
      const promptSnippet =
        scene.prompt.length > 48 ? `${scene.prompt.slice(0, 48)}…` : scene.prompt;
      ctx.fillText(promptSnippet, 24, height - 32);
      ctx.restore();
    },
    [scene],
  );

  const stopRecording = useCallback(() => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    animationRef.current = null;
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current = null;
    startTimeRef.current = null;
  }, []);

  const animateFrame = useCallback(function frame(timestamp: number) {
      if (!canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;

      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = (timestamp - startTimeRef.current) / 1000;

      setProgress(Math.min(elapsed / scene.duration, 1));

      drawScene(ctx, elapsed);

      if (elapsed >= scene.duration) {
        stopRecording();
        return;
      }

      animationRef.current = requestAnimationFrame(frame);
    },
    [drawScene, scene.duration, stopRecording],
  );

  const startGeneration = useCallback(async () => {
    if (!canvasRef.current) return;
    setError(null);
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
    }

    const stream = canvasRef.current.captureStream(scene.fps);

    if (!window.MediaRecorder) {
      setError('MediaRecorder API is not supported in this browser.');
      return;
    }

    chunksRef.current = [];
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9',
      videoBitsPerSecond: 5_000_000,
    });

    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
      setIsGenerating(false);
      setProgress(1);
    };

    mediaRecorder.onerror = (event) => {
      setError(`Recording error: ${event.error?.message ?? 'Unknown error'}`);
      setIsGenerating(false);
      stopRecording();
    };

    setIsGenerating(true);
    setProgress(0);
    mediaRecorder.start();
    animationRef.current = requestAnimationFrame(animateFrame);
  }, [animateFrame, scene.fps, stopRecording, videoUrl]);

  const downloadVideo = useCallback(() => {
    if (!videoUrl) return;
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `anime-generator-${Date.now()}.webm`;
    link.click();
  }, [videoUrl]);

  const currentMetadata = useMemo(
    () => [
      { label: 'Mood', value: mood },
      { label: 'Duration', value: `${scene.duration}s` },
      { label: 'Frame Rate', value: `${scene.fps} fps` },
      { label: 'Motion', value: scene.motion.label },
    ],
    [mood, scene.duration, scene.fps, scene.motion.label],
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 pb-16">
      <header className="space-y-6">
        <div className="inline-flex items-center gap-3 rounded-full border border-blue-500/40 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-100 shadow-lg shadow-blue-500/20 backdrop-blur">
          <Sparkles className="h-4 w-4" />
          Realtime Anime Scene Composer
        </div>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold text-slate-50 sm:text-5xl">
              Craft dynamic anime loops from cinematic prompts.
            </h1>
            <p className="text-lg leading-relaxed text-slate-300">
              Describe the shot, pick a style, and let the reactor synthesize a
              stylized loop complete with parallax, cel-shaded characters, and
              motion graphics. Export the generated WebM for social teasers,
              storyboards, or inspiration boards.
            </p>
          </div>
          <div className="rounded-3xl border border-white/5 bg-gradient-to-br from-slate-900/60 via-slate-900/80 to-slate-950/90 p-6 shadow-2xl shadow-blue-900/20 backdrop-blur">
            <div className="flex flex-wrap gap-4 text-sm text-slate-300">
              {currentMetadata.map(({ label, value }) => (
                <div key={label} className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-slate-500">
                    {label}
                  </span>
                  <span className="font-medium text-slate-200">{value}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
              Prompt moodboard: <span className="text-blue-200">{scene.prompt}</span>
            </div>
          </div>
        </div>
      </header>

      <section className="grid gap-10 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-6">
          <div className="group relative overflow-hidden rounded-4xl border border-white/10 bg-slate-950 shadow-2xl">
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="aspect-video w-full bg-black"
            />

            <div className="pointer-events-none absolute inset-0 rounded-4xl border border-white/5" />
            <div className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs uppercase tracking-[0.3em] text-white/80">
              {style.name}
            </div>

            <AnimatePresence>
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm"
                >
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-slate-900/70 px-6 py-8 text-slate-200 shadow-lg shadow-blue-900/30"
                  >
                    <Loader2 className="h-8 w-8 animate-spin text-blue-300" />
                    <div className="text-sm font-medium tracking-wide text-slate-300">
                      Rendering frames · {Math.round(progress * 100)}%
                    </div>
                    <div className="h-1.5 w-48 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-400 via-emerald-300 to-fuchsia-400"
                        style={{ width: `${Math.max(progress * 100, 10)}%` }}
                      />
                    </div>
                    <div className="text-xs uppercase tracking-widest text-slate-500">
                      {formatTime(progress * scene.duration)} / {scene.duration}s
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-2xl shadow-blue-900/30 backdrop-blur">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={startGeneration}
                disabled={isGenerating}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-500 via-indigo-500 to-fuchsia-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-900/40 transition hover:scale-[1.01] hover:shadow-indigo-900/60 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Play className="h-4 w-4" />
                {isGenerating ? 'Rendering' : 'Generate Loop'}
              </button>
              <button
                type="button"
                onClick={pickRandomScene}
                disabled={isGenerating}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Shuffle className="h-4 w-4" />
                Remix Prompt
              </button>
              {videoUrl ? (
                <button
                  type="button"
                  onClick={downloadVideo}
                  className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/50 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200 hover:border-emerald-300 hover:text-emerald-100"
                >
                  <Download className="h-4 w-4" />
                  Download .webm
                </button>
              ) : null}
            </div>
            {error ? (
              <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            ) : null}
          </div>

          {videoUrl ? (
            <motion.video
              key={videoUrl}
              controls
              src={videoUrl}
              poster=""
              className="w-full overflow-hidden rounded-3xl border border-emerald-400/50 bg-black shadow-xl"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
            />
          ) : null}
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-2xl shadow-blue-900/30">
            <label className="text-xs uppercase tracking-[0.3em] text-slate-500">
              Cinematic Prompt
            </label>
            <div className="mt-3 flex flex-col gap-3">
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                rows={4}
                className="rounded-2xl border border-white/10 bg-black/60 px-4 py-3 text-sm leading-relaxed text-slate-200 outline-none transition focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/30"
                placeholder="Describe your anime shot..."
              />
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <Wand2 className="h-4 w-4 text-blue-300" />
                Use cinematic language: lighting, emotion, movement.
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-2xl shadow-blue-900/30">
            <div className="text-xs uppercase tracking-[0.3em] text-slate-500">
              Palette & Motion
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-sm font-semibold text-slate-200">Visual Style</p>
                <div className="mt-3 grid gap-3">
                  {animeStyles.map((animeStyle) => (
                    <button
                      key={animeStyle.id}
                      type="button"
                      onClick={() => setStyle(animeStyle)}
                      className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                        style.id === animeStyle.id
                          ? 'border-blue-400/60 bg-blue-500/10 text-slate-50'
                          : 'border-white/10 bg-black/40 text-slate-300 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {animeStyle.palette.map((color) => (
                          <span
                            key={color}
                            className="h-6 w-6 rounded-full border border-white/20"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{animeStyle.name}</div>
                        <p className="text-xs text-slate-400">{animeStyle.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-200">Camera Motion</p>
                <div className="mt-3 grid gap-3">
                  {motionPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setMotionPreset(preset)}
                      className={`rounded-2xl border px-4 py-3 text-left transition ${
                        motionPreset.id === preset.id
                          ? 'border-emerald-400/60 bg-emerald-500/10 text-slate-50'
                          : 'border-white/10 bg-black/40 text-slate-300 hover:border-white/30'
                      }`}
                    >
                      <div className="text-sm font-semibold">{preset.label}</div>
                      <p className="text-xs text-slate-400">{preset.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm text-slate-200">
                <label className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
                  <span className="text-xs uppercase tracking-wide text-slate-400">
                    Duration (seconds)
                  </span>
                  <input
                    type="number"
                    min={4}
                    max={16}
                    value={duration}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (Number.isFinite(value)) {
                        setDuration(Math.min(16, Math.max(4, value)));
                      }
                    }}
                    className="w-full rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-right text-sm text-slate-200 focus:border-blue-400/50 focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
                  <span className="text-xs uppercase tracking-wide text-slate-400">
                    Frame Rate
                  </span>
                  <input
                    type="number"
                    min={12}
                    max={60}
                    value={fps}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (Number.isFinite(value)) {
                        setFps(Math.min(60, Math.max(12, value)));
                      }
                    }}
                    className="w-full rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-right text-sm text-slate-200 focus:border-blue-400/50 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm text-slate-200">
                <label className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
                  <span className="text-xs uppercase tracking-wide text-slate-400">
                    Mood
                  </span>
                  <select
                    value={mood}
                    onChange={(event) => setMood(event.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-sm text-slate-200 focus:border-blue-400/50 focus:outline-none"
                  >
                    {moods.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/40 px-4 py-3">
                  <span className="text-xs uppercase tracking-wide text-slate-400">
                    Kanji Symbol
                  </span>
                  <select
                    value={symbol}
                    onChange={(event) => setSymbol(event.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-sm text-slate-200 focus:border-blue-400/50 focus:outline-none"
                  >
                    {symbols.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-2xl shadow-blue-900/30">
            <div className="flex items-center gap-3 text-sm font-semibold text-slate-200">
              <Sparkles className="h-4 w-4 text-blue-300" />
              Anime Director Notes
            </div>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li>• Layered parallax bands emulate depth and atmospheric haze.</li>
              <li>• Cel outlines adapt to motion preset for dynamic silhouettes.</li>
              <li>• Bloom and kanji overlays reinforce stylized storytelling.</li>
              <li>• WebM exports suited for mood reels and animatics.</li>
            </ul>
          </div>
        </aside>
      </section>
    </div>
  );
}
