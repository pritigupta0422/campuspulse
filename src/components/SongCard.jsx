import React, { useState } from 'react';
import { Play, Pause } from 'lucide-react';

export default function SongCard({ song, isActive, isPlaying, onPlay }) {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onPlay(song)}
      className={`group text-left w-[108px] sm:w-[116px] shrink-0 focus:outline-none cursor-pointer`}
    >
      <div
        className={`relative aspect-square w-full rounded-[14px] overflow-hidden bg-[#1D1E26] border transition-all duration-300 ${
          isActive
            ? 'border-emerald-400/70 shadow-[0_0_20px_rgba(23,208,89,0.28)]'
            : 'border-white/[0.08] group-hover:border-white/[0.2]'
        }`}
      >
        {!imgError ? (
          <img
            src={song.cover}
            alt={song.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-emerald-900/60 via-[#15161C] to-blue-900/50" />
        )}

        {/* Hover / Active Play Overlay */}
        <div
          className={`absolute inset-0 bg-black/35 flex items-center justify-center transition-opacity duration-200 ${
            isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <span className="w-9 h-9 rounded-full bg-white/95 text-[#08090D] flex items-center justify-center shadow-lg transform transition-transform duration-200 group-hover:scale-105">
            {isActive && isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </span>
        </div>
      </div>

      <div className="mt-2 px-0.5">
        <p
          className={`text-[13px] font-semibold truncate transition-colors ${
            isActive ? 'text-emerald-300' : 'text-white group-hover:text-emerald-200'
          }`}
        >
          {song.title}
        </p>
        <p className="text-[11px] text-[#92929D] truncate mt-0.5">{song.artist}</p>
      </div>
    </button>
  );
}
