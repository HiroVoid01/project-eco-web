import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  ChevronRight,
  Clock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { EDUCATIONAL_VIDEOS } from '../data/ecoData';
import { formatSeconds } from '../utils/formatters';

export default function VideoSection() {
  const [activeVideoId, setActiveVideoId] = useState(EDUCATIONAL_VIDEOS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const playerContainerRef = useRef(null);

  const activeVideo = useMemo(
    () => EDUCATIONAL_VIDEOS.find((v) => v.id === activeVideoId) || EDUCATIONAL_VIDEOS[0],
    [activeVideoId]
  );

  useEffect(() => {
    if (!isPlaying) return undefined;

    const intervalMs = 250;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + (intervalMs / 1000) * playbackRate;
        if (next >= activeVideo.durationSeconds) {
          setIsPlaying(false);
          return activeVideo.durationSeconds;
        }
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, playbackRate, activeVideo.durationSeconds]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const currentCaption = useMemo(() => {
    const match = activeVideo.captions.find(
      (cap) => currentTime >= cap.start && currentTime <= cap.end
    );
    return match ? match.text : activeVideo.captions[0]?.text || '';
  }, [activeVideo, currentTime]);

  const activeChapterIndex = useMemo(() => {
    let idx = 0;
    activeVideo.chapters.forEach((chapter, i) => {
      if (currentTime >= chapter.time) idx = i;
    });
    return idx;
  }, [activeVideo, currentTime]);

  const progressPercent = Math.min(
    100,
    Math.max(0, (currentTime / activeVideo.durationSeconds) * 100)
  );

  const handleSelectVideo = (videoId) => {
    setActiveVideoId(videoId);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (currentTime >= activeVideo.durationSeconds) {
      setCurrentTime(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleSeek = (event) => {
    const nextVal = Number(event.target.value);
    setCurrentTime(nextVal);
  };

  const handleJumpChapter = (time) => {
    setCurrentTime(time);
    setIsPlaying(true);
  };

  const handleCycleSpeed = () => {
    const speeds = [1, 1.25, 1.5];
    const nextIdx = (speeds.indexOf(playbackRate) + 1) % speeds.length;
    setPlaybackRate(speeds[nextIdx]);
  };

  const handleToggleFullscreen = async () => {
    const el = playerContainerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Abaikan jika browser membatasi fullscreen programmatic
    }
  };

  return (
    <section id="video-edukasi" className="flex flex-col gap-5">
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
          Pusat Edukasi Lingkungan Interaktif
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[2.15rem] lg:leading-tight">
          Ubah Botol Plastik Bekas Menjadi Nilai Hijau untuk Bumi
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Tonton modul video singkat tentang daur ulang plastik PET, pilah botolmu dengan benar,
          dan kumpulkan saldo Eco-Wallet di setiap setoran.
        </p>
      </div>

      {/* Custom HTML5-style Interactive Video Player */}
      <div className="glass-card overflow-hidden rounded-2xl border border-emerald-900/10 shadow-[0_12px_36px_rgba(16,185,129,0.08)]">
        <div
          ref={playerContainerRef}
          role="region"
          aria-label={`Pemutar video edukasi: ${activeVideo.title}`}
          className="group relative aspect-video w-full overflow-hidden bg-slate-900"
        >
          <img
            src={activeVideo.image}
            alt={activeVideo.title}
            className={`h-full w-full object-cover transition-opacity duration-500 ${
              isPlaying ? 'animate-ken-burns opacity-95' : 'animate-ken-burns-paused opacity-85'
            }`}
          />

          {/* Subtle gradient scrim for legibility */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-slate-950/35" />

          {/* Top overlay status */}
          <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2 sm:top-4 sm:right-4 sm:left-4">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm sm:gap-1.5 sm:px-3 sm:text-xs">
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              {activeVideo.category}
            </span>
            <span className="hidden max-w-[55%] truncate rounded-full bg-slate-950/65 px-3 py-1 text-xs font-medium text-slate-100 backdrop-blur-sm sm:inline-block">
              Bab {activeChapterIndex + 1}/{activeVideo.chapters.length}:{' '}
              {activeVideo.chapters[activeChapterIndex]?.label}
            </span>
          </div>

          {/* Center Play/Pause overlay button */}
          <button
            type="button"
            id="video-center-toggle"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Jeda video' : 'Putar video'}
            className={`absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-emerald-500/95 text-white shadow-xl transition-all duration-200 hover:scale-105 hover:bg-emerald-400 sm:h-16 sm:w-16 ${
              isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
            }`}
          >
            {currentTime >= activeVideo.durationSeconds ? (
              <RotateCcw className="h-5 w-5 sm:h-7 sm:w-7" />
            ) : isPlaying ? (
              <Pause className="h-5 w-5 sm:h-7 sm:w-7" />
            ) : (
              <Play className="ml-0.5 h-5 w-5 fill-current sm:ml-1 sm:h-7 sm:w-7" />
            )}
          </button>

          {/* Indonesian Subtitles (CC) overlay on sm+ */}
          {showCaptions && (
            <div className="pointer-events-none absolute right-4 bottom-16 left-4 hidden justify-center sm:flex sm:bottom-18">
              <p className="max-w-xl rounded-xl bg-slate-950/75 px-3.5 py-2 text-center text-sm leading-relaxed font-medium text-white shadow-lg backdrop-blur-md">
                {currentCaption}
              </p>
            </div>
          )}

          {/* Custom Player Control Bar */}
          <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent px-3 pt-6 pb-3 sm:px-4">
            <div className="mb-2 flex items-center gap-2">
              <input
                type="range"
                id="video-seekbar"
                min={0}
                max={activeVideo.durationSeconds}
                step={1}
                value={Math.floor(currentTime)}
                onChange={handleSeek}
                aria-label="Progres durasi video"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/30 accent-emerald-400"
                style={{
                  background: `linear-gradient(to right, #10b981 ${progressPercent}%, rgba(255,255,255,0.28) ${progressPercent}%)`,
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  id="video-play-btn"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Jeda' : 'Putar'}
                  className="rounded-lg p-1.5 transition-colors hover:bg-white/15"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
                </button>

                <button
                  type="button"
                  id="video-mute-btn"
                  onClick={() => setIsMuted((prev) => !prev)}
                  aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
                  className="rounded-lg p-1.5 transition-colors hover:bg-white/15"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>

                <span className="text-xs font-medium text-slate-200 tabular-nums">
                  {formatSeconds(currentTime)} / {activeVideo.durationLabel}
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  id="video-cc-btn"
                  onClick={() => setShowCaptions((prev) => !prev)}
                  aria-pressed={showCaptions}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                    showCaptions
                      ? 'bg-emerald-500/30 text-emerald-200'
                      : 'text-slate-300 hover:bg-white/15'
                  }`}
                  title="Teks Terjemahan Bahasa Indonesia"
                >
                  <Captions className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Teks</span>
                </button>

                <button
                  type="button"
                  id="video-speed-btn"
                  onClick={handleCycleSpeed}
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-200 tabular-nums transition-colors hover:bg-white/15"
                  title="Kecepatan putar"
                >
                  {playbackRate}x
                </button>

                <button
                  type="button"
                  id="video-fullscreen-btn"
                  onClick={handleToggleFullscreen}
                  aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
                  className="rounded-lg p-1.5 text-slate-200 transition-colors hover:bg-white/15"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Docked Indonesian Subtitles on Mobile */}
        {showCaptions && (
          <div className="border-b border-emerald-100 bg-slate-900 px-4 py-2.5 sm:hidden">
            <p className="text-center text-xs leading-relaxed font-medium text-emerald-50">
              {currentCaption}
            </p>
          </div>
        )}

        {/* Active Video Details & Chapter Quick Jump */}
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {activeVideo.highlights.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                >
                  {tag}
                </span>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              Durasi {activeVideo.durationLabel}
            </span>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">{activeVideo.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{activeVideo.summary}</p>
          </div>

          {/* Clickable Chapters */}
          <div className="flex flex-wrap gap-2 pt-1">
            {activeVideo.chapters.map((chapter, index) => {
              const isCurrent = index === activeChapterIndex;
              return (
                <button
                  key={chapter.label}
                  type="button"
                  onClick={() => handleJumpChapter(chapter.time)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                    isCurrent
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-emerald-200 hover:bg-emerald-50/50'
                  }`}
                >
                  <span className="tabular-nums text-emerald-600">{formatSeconds(chapter.time)}</span>
                  <span>{chapter.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Playlist: 4 Educational Video Choices */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">
            Pilih Materi Video Edukasi ({EDUCATIONAL_VIDEOS.length} Episode)
          </h3>
          <span className="text-xs font-medium text-slate-500">Klik untuk memutar</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {EDUCATIONAL_VIDEOS.map((video, index) => {
            const isActive = video.id === activeVideo.id;
            return (
              <button
                key={video.id}
                type="button"
                id={`video-choice-${video.id}`}
                onClick={() => handleSelectVideo(video.id)}
                className={`group flex items-center gap-3.5 rounded-2xl border p-2.5 text-left transition-all ${
                  isActive
                    ? 'border-emerald-400 bg-emerald-50/85 shadow-sm shadow-emerald-500/10'
                    : 'border-slate-200/80 bg-white/80 hover:border-emerald-200 hover:bg-white'
                }`}
              >
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-200">
                  <img
                    src={video.image}
                    alt={video.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute right-1 bottom-1 rounded bg-slate-950/75 px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                    {video.durationLabel}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold tracking-wide text-emerald-700 uppercase">
                    Ep. {index + 1} · {video.category}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-snug font-bold text-slate-800 sm:text-[13px]">
                    {video.title}
                  </p>
                </div>

                <ChevronRight
                  className={`h-4 w-4 shrink-0 transition-transform ${
                    isActive
                      ? 'text-emerald-600'
                      : 'text-slate-400 group-hover:translate-x-0.5 group-hover:text-emerald-500'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
