import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import SongCard from './SongCard';

const CATEGORIES = ['All', 'Pop', 'Electronic', 'Chillout', 'Indie', 'Hip-Hop'];

export default function GenreSection({
  songs,
  selectedCategory,
  onSelectCategory,
  currentSongId,
  isPlaying,
  onPlaySong,
}) {
  const scrollRef = useRef(null);

  const scrollByAmount = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  return (
    <section className="rounded-[18px] bg-[#15161C] border border-white/[0.08] p-4 sm:p-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
          <h2 className="font-display text-sm sm:text-base font-semibold text-white shrink-0">
            Music Categories
          </h2>

          <div className="flex items-center gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all shrink-0 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-violet-500/80 to-purple-500/80 text-white shadow-[0_0_12px_rgba(139,92,246,0.3)]'
                      : 'bg-white/[0.04] text-[#92929D] hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scroll Controls */}
        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll categories left"
            className="w-7 h-7 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#92929D] hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll categories right"
            className="w-7 h-7 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#92929D] hover:text-white hover:bg-white/[0.1] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Card Row */}
      <div
        ref={scrollRef}
        className="flex items-start gap-3.5 overflow-x-auto no-scrollbar pb-1"
      >
        {songs.length > 0 ? (
          songs.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              isActive={currentSongId === song.id}
              isPlaying={isPlaying}
              onPlay={onPlaySong}
            />
          ))
        ) : (
          <p className="text-xs text-[#92929D] py-6">
            No categories match your current filter.
          </p>
        )}
      </div>
    </section>
  );
}
