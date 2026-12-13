import React from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
} from 'lucide-react';

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export default function MusicPlayer({
  song,
  isPlaying,
  currentTime,
  volume,
  isMuted,
  isLiked,
  shuffle,
  repeat,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleLike,
  onToggleShuffle,
  onToggleRepeat,
}) {
  const duration = song?.durationSec || 210;
  const progressPct = Math.min(100, Math.max(0, (currentTime / duration) * 100));
  const volumePct = isMuted ? 0 : Math.round(volume * 100);

  return (
    <aside
      aria-label="Now Playing"
      className="relative rounded-[20px] bg-[#15161C] border border-white/[0.08] p-5 flex flex-col justify-between overflow-hidden h-full"
    >
      {/* Subtle top ambient glow */}
      <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full bg-emerald-600/15 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#92929D]">
          Now Playing
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-400/20 px-2.5 py-0.5 rounded-full">
          <span
            className={`w-1.5 h-1.5 rounded-full bg-emerald-400 ${
              isPlaying ? 'animate-pulse' : ''
            }`}
          />
          {isPlaying ? 'Playing' : 'Paused'}
        </span>
      </div>

      {/* Large Album Artwork */}
      <div className="relative z-10 w-full aspect-square max-w-[290px] mx-auto rounded-[16px] overflow-hidden border border-white/[0.08] bg-[#1D1E26] shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
        <img
          src={song.cover}
          alt={song.title}
          className={`w-full h-full object-cover transition-transform duration-700 ${
            isPlaying ? 'scale-[1.03]' : 'scale-100'
          }`}
        />
      </div>

      {/* Track Info & Favorite */}
      <div className="relative z-10 flex items-center justify-between gap-3 mt-5">
        <div className="min-w-0">
          <h3 className="font-display text-base sm:text-lg font-bold text-white truncate">
            {song.title}
          </h3>
          <p className="text-xs sm:text-[13px] text-[#92929D] truncate mt-0.5">
            {song.artist}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onToggleLike(song.id)}
          aria-label={isLiked ? 'Remove from favorites' : 'Add to favorites'}
          className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all shrink-0 cursor-pointer ${
            isLiked
              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
              : 'bg-white/[0.04] border-white/[0.08] text-[#92929D] hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="relative z-10 mt-5">
        <input
          type="range"
          min={0}
          max={duration}
          value={currentTime}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Playback progress"
          style={{
            background: `linear-gradient(to right, #8b5cf6 0%, #60a5fa ${progressPct}%, rgba(255,255,255,0.12) ${progressPct}%, rgba(255,255,255,0.12) 100%)`,
          }}
          className="studio-slider w-full h-1 rounded-full"
        />
        <div className="flex items-center justify-between text-[11px] text-[#92929D] tabular-nums mt-1.5">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Transport Controls */}
      <div className="relative z-10 flex items-center justify-between mt-4">
        <button
          type="button"
          onClick={onToggleShuffle}
          aria-label="Toggle shuffle"
          className={`p-2 rounded-full transition-colors cursor-pointer ${
            shuffle ? 'text-emerald-400' : 'text-[#92929D] hover:text-white'
          }`}
        >
          <Shuffle className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous track"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/85 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <SkipBack className="w-4 h-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-12 h-12 rounded-full bg-white text-[#08090D] flex items-center justify-center shadow-[0_0_24px_rgba(255,255,255,0.22)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next track"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/85 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4 fill-current" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleRepeat}
          aria-label="Toggle repeat"
          className={`p-2 rounded-full transition-colors cursor-pointer ${
            repeat ? 'text-emerald-400' : 'text-[#92929D] hover:text-white'
          }`}
        >
          <Repeat className="w-4 h-4" />
        </button>
      </div>

      {/* Volume Control */}
      <div className="relative z-10 flex items-center gap-2.5 mt-5 pt-4 border-t border-white/[0.06]">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
          className="text-[#92929D] hover:text-white transition-colors cursor-pointer"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>

        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={isMuted ? 0 : volume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          aria-label="Volume"
          style={{
            background: `linear-gradient(to right, #a78bfa 0%, #60a5fa ${volumePct}%, rgba(255,255,255,0.12) ${volumePct}%, rgba(255,255,255,0.12) 100%)`,
          }}
          className="studio-slider flex-1 h-1 rounded-full"
        />

        <span className="text-[11px] text-[#92929D] tabular-nums w-8 text-right">
          {volumePct}%
        </span>
      </div>
    </aside>
  );
}
