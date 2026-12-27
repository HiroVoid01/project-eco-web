import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  ChevronRight,
  Clock,
  Film,
  Maximize2,
  Minimize2,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { EDUCATIONAL_VIDEOS } from '../data/ecoData';
import { extractYouTubeEmbedUrl, formatSeconds } from '../utils/formatters';

const CUSTOM_VIDEOS_STORAGE_KEY = 'ecobottle_custom_videos_v1';

function loadVideoList() {
  try {
    const raw = window.localStorage.getItem(CUSTOM_VIDEOS_STORAGE_KEY);
    if (!raw) return EDUCATIONAL_VIDEOS;
    const overrides = JSON.parse(raw);
    return EDUCATIONAL_VIDEOS.map((base) => {
      const custom = overrides?.[base.id];
      return custom ? { ...base, ...custom } : base;
    });
  } catch {
    return EDUCATIONAL_VIDEOS;
  }
}

export default function VideoSection({ onNotify }) {
  const [videos, setVideos] = useState(loadVideoList);
  const [activeVideoId, setActiveVideoId] = useState(EDUCATIONAL_VIDEOS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Edit / Replace Video Modal state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editSourceUrl, setEditSourceUrl] = useState('');
  const [localPreviewMap, setLocalPreviewMap] = useState({});

  const playerContainerRef = useRef(null);

  const activeVideo = useMemo(
    () => videos.find((v) => v.id === activeVideoId) || videos[0],
    [videos, activeVideoId]
  );

  const activeLocalObjectUrl = localPreviewMap[activeVideo.id] || '';
  const activeCustomUrl = activeLocalObjectUrl || activeVideo.customUrl || '';
  const activeYouTubeEmbed = useMemo(
    () => (activeLocalObjectUrl ? null : extractYouTubeEmbedUrl(activeCustomUrl)),
    [activeCustomUrl, activeLocalObjectUrl]
  );
  const isNativeVideoMode = Boolean(activeCustomUrl && !activeYouTubeEmbed);
  const isBuiltInInteractiveMode = !activeCustomUrl;

  useEffect(() => {
    if (!isPlaying || !isBuiltInInteractiveMode) return undefined;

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
  }, [isPlaying, playbackRate, activeVideo.durationSeconds, isBuiltInInteractiveMode]);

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

  const persistVideoOverrides = (updatedVideos) => {
    try {
      const overrides = {};
      updatedVideos.forEach((v) => {
        overrides[v.id] = {
          title: v.title,
          category: v.category,
          summary: v.summary,
          customUrl: v.customUrl || '',
        };
      });
      window.localStorage.setItem(CUSTOM_VIDEOS_STORAGE_KEY, JSON.stringify(overrides));
    } catch {
      // Abaikan jika penyimpanan lokal penuh
    }
  };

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
    setCurrentTime(Number(event.target.value));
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

  const handleOpenEditModal = () => {
    setIsPlaying(false);
    setEditTitle(activeVideo.title);
    setEditCategory(activeVideo.category);
    setEditSummary(activeVideo.summary);
    setEditSourceUrl(activeVideo.customUrl || '');
    setIsEditOpen(true);
  };

  const handleLocalFilePick = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setLocalPreviewMap((prev) => ({ ...prev, [activeVideo.id]: objectUrl }));
    setEditSourceUrl('');
    if (!editTitle.trim()) {
      setEditTitle(file.name.replace(/\.[^.]+$/, ''));
    }
    onNotify?.('File Video Dipilih', `${file.name} siap diputar pada episode ini.`);
    setIsEditOpen(false);
  };

  const handleSaveVideoEdit = (event) => {
    event.preventDefault();
    const cleanedUrl = editSourceUrl.trim();
    const updated = videos.map((v) =>
      v.id === activeVideo.id
        ? {
            ...v,
            title: editTitle.trim() || v.title,
            category: editCategory.trim() || v.category,
            summary: editSummary.trim() || v.summary,
            customUrl: cleanedUrl,
          }
        : v
    );
    setVideos(updated);
    persistVideoOverrides(updated);
    if (cleanedUrl) {
      setLocalPreviewMap((prev) => {
        const copy = { ...prev };
        delete copy[activeVideo.id];
        return copy;
      });
    }
    setIsEditOpen(false);
    onNotify?.('Video Diperbarui', 'Judul, deskripsi, atau sumber video berhasil disimpan.');
  };

  const handleResetVideoDefault = () => {
    const base = EDUCATIONAL_VIDEOS.find((b) => b.id === activeVideo.id);
    if (!base) return;
    const updated = videos.map((v) => (v.id === activeVideo.id ? base : v));
    setVideos(updated);
    persistVideoOverrides(updated);
    setLocalPreviewMap((prev) => {
      const copy = { ...prev };
      delete copy[activeVideo.id];
      return copy;
    });
    setIsEditOpen(false);
    onNotify?.('Video Dikembalikan', 'Video episode ini kembali ke materi bawaan EcoBottle.', 'info');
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

      {/* Video Player Card */}
      <div className="glass-card overflow-hidden rounded-2xl border border-emerald-900/10 shadow-[0_12px_36px_rgba(16,185,129,0.08)]">
        <div
          ref={playerContainerRef}
          role="region"
          aria-label={`Pemutar video edukasi: ${activeVideo.title}`}
          className="group relative aspect-video w-full overflow-hidden bg-slate-900"
        >
          {activeYouTubeEmbed ? (
            <iframe
              src={activeYouTubeEmbed}
              title={activeVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : isNativeVideoMode ? (
            <video
              key={activeCustomUrl}
              src={activeCustomUrl}
              controls
              playsInline
              className="h-full w-full bg-black object-contain"
            />
          ) : (
            <>
              <img
                src={activeVideo.image}
                alt={activeVideo.title}
                className={`h-full w-full object-cover transition-opacity duration-500 ${
                  isPlaying ? 'animate-ken-burns opacity-95' : 'animate-ken-burns-paused opacity-85'
                }`}
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-slate-950/35" />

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

              {showCaptions && (
                <div className="pointer-events-none absolute right-4 bottom-16 left-4 hidden justify-center sm:flex sm:bottom-18">
                  <p className="max-w-xl rounded-xl bg-slate-950/75 px-3.5 py-2 text-center text-sm leading-relaxed font-medium text-white shadow-lg backdrop-blur-md">
                    {currentCaption}
                  </p>
                </div>
              )}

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
            </>
          )}
        </div>

        {/* Docked Indonesian Subtitles on Mobile */}
        {isBuiltInInteractiveMode && showCaptions && (
          <div className="border-b border-emerald-100 bg-slate-900 px-4 py-2.5 sm:hidden">
            <p className="text-center text-xs leading-relaxed font-medium text-emerald-50">
              {currentCaption}
            </p>
          </div>
        )}

        {/* Active Video Details & Replace Video Button */}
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
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                {activeVideo.durationLabel}
              </span>
              <button
                type="button"
                id="video-edit-btn"
                onClick={handleOpenEditModal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/90 px-3 py-1.5 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100"
              >
                <Pencil className="h-3.5 w-3.5" />
                Ganti Video
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">{activeVideo.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{activeVideo.summary}</p>
          </div>

          {isBuiltInInteractiveMode && (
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
          )}
        </div>
      </div>

      {/* Playlist: 4 Educational Video Choices */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">
            Pilih Materi Video Edukasi ({videos.length} Episode)
          </h3>
          <span className="text-xs font-medium text-slate-500">Klik untuk memutar</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {videos.map((video, index) => {
            const isActive = video.id === activeVideo.id;
            const hasCustomSource = Boolean(localPreviewMap[video.id] || video.customUrl);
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
                    {hasCustomSource ? 'Custom' : video.durationLabel}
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

      {/* Modal Ganti / Custom Video */}
      {isEditOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-video-title"
          onClick={() => setIsEditOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-emerald-100 bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Film className="h-5 w-5" />
                </span>
                <div>
                  <h3 id="edit-video-title" className="text-base font-extrabold text-slate-900">
                    Ganti atau Sesuaikan Video
                  </h3>
                  <p className="text-xs text-slate-500">
                    Pakai link YouTube, URL file MP4, atau unggah video dari perangkat Anda.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVideoEdit} className="mt-5 space-y-4">
              <label className="block text-xs font-bold text-slate-700">
                Link YouTube atau URL Video (.mp4 / .webm)
                <input
                  type="text"
                  value={editSourceUrl}
                  onChange={(e) => setEditSourceUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... atau https://.../video.mp4"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </label>

              <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 p-3.5">
                <label className="flex cursor-pointer items-center justify-between gap-3 text-xs font-bold text-emerald-800">
                  <span className="inline-flex items-center gap-2">
                    <Upload className="h-4 w-4 text-emerald-600" />
                    Atau pilih file video lokal (.mp4 / .webm)
                  </span>
                  <span className="rounded-lg bg-emerald-500 px-3 py-1.5 text-white">Pilih File</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/*"
                    onChange={handleLocalFilePick}
                    className="hidden"
                  />
                </label>
              </div>

              <label className="block text-xs font-bold text-slate-700">
                Judul Video
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Kategori
                <input
                  type="text"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </label>

              <label className="block text-xs font-bold text-slate-700">
                Ringkasan Materi
                <textarea
                  rows={3}
                  value={editSummary}
                  onChange={(e) => setEditSummary(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleResetVideoDefault}
                  className="text-xs font-bold text-slate-500 hover:text-rose-600"
                >
                  Kembalikan Default
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-600"
                  >
                    Simpan Video
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
