import React, { useState } from 'react';
import { Play, Pause, Heart, MoreHorizontal } from 'lucide-react';

export default function TopCharts({
  songs,
  currentSongId,
  isPlaying,
  likedIds,
  onPlaySong,
  onToggleLike,
  title = 'Top Charts',
}) {
  const [openMenuId, setOpenMenuId] = useState(null);

  return (
    <section className="rounded-[18px] bg-[#15161C] border border-white/[0.08] p-4 sm:p-5 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-sm sm:text-base font-semibold text-white">
          {title}
        </h2>
        <span className="text-[11px] text-[#92929D]">
          {songs.length} {songs.length === 1 ? 'track' : 'tracks'}
        </span>
      </div>

      <div className="flex flex-col divide-y divide-white/[0.04]">
        {songs.length > 0 ? (
          songs.map((song, idx) => {
            const isActive = currentSongId === song.id;
            const isLiked = likedIds.has(song.id);
            const menuOpen = openMenuId === song.id;

            return (
              <div
                key={song.id}
                onClick={() => onPlaySong(song)}
                className={`group relative flex items-center justify-between gap-3 py-2.5 px-2.5 -mx-2.5 rounded-[12px] transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white/[0.07]'
                    : 'hover:bg-white/[0.04]'
                }`}
              >
                {/* Left: Artwork + Title/Artist */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="hidden sm:inline-block w-4 text-[11px] font-medium text-[#92929D] tabular-nums text-center">
                    {idx + 1}
                  </span>

                  <div className="relative w-10 h-10 rounded-[10px] overflow-hidden shrink-0 border border-white/[0.08] bg-[#1D1E26]">
                    <img
                      src={song.cover}
                      alt={song.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div
                      className={`absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity ${
                        isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {isActive && isPlaying ? (
                        <Pause className="w-3.5 h-3.5 text-white fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 text-white fill-current ml-0.5" />
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[13px] font-semibold truncate ${
                        isActive ? 'text-emerald-300' : 'text-white'
                      }`}
                    >
                      {song.title}
                    </p>
                    <p className="text-[11px] text-[#92929D] truncate">
                      {song.artist}
                    </p>
                  </div>
                </div>

                {/* Right: Duration + Like + More Options */}
                <div
                  className="flex items-center gap-2 sm:gap-3 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-[11px] text-[#92929D] tabular-nums w-9 text-right">
                    {song.duration}
                  </span>

                  <button
                    type="button"
                    onClick={() => onToggleLike(song.id)}
                    aria-label={isLiked ? 'Unlike song' : 'Like song'}
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isLiked
                        ? 'text-emerald-400 hover:text-emerald-300'
                        : 'text-[#92929D] hover:text-white'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenMenuId(menuOpen ? null : song.id)}
                      aria-label="More options"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[#92929D] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>

                    {menuOpen && (
                      <div className="absolute right-0 bottom-8 z-30 w-40 rounded-xl bg-[#1D1E26] border border-white/[0.1] shadow-xl py-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            onPlaySong(song);
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-3 py-1.5 text-white hover:bg-white/[0.07] cursor-pointer"
                        >
                          {isActive && isPlaying ? 'Pause' : 'Play Now'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onToggleLike(song.id);
                            setOpenMenuId(null);
                          }}
                          className="w-full text-left px-3 py-1.5 text-white hover:bg-white/[0.07] cursor-pointer"
                        >
                          {isLiked ? 'Remove from Favorites' : 'Add to Favorites'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-8 text-center text-xs text-[#92929D]">
            No songs found matching your selection.
          </div>
        )}
      </div>
    </section>
  );
}
