import React from 'react';

export default function TrendingSection({
  cards,
  selectedCategory,
  onSelectCard,
}) {
  return (
    <section className="rounded-[18px] bg-[#15161C] border border-white/[0.08] p-4 sm:p-5 flex flex-col">
      <div className="flex items-center justify-between mb-3.5">
        <h2 className="font-display text-sm sm:text-base font-semibold text-white">
          Trending & Discover
        </h2>
        <span className="text-[11px] text-[#92929D]">Curated</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 flex-1">
        {cards.map((card) => {
          const isActive =
            selectedCategory !== 'All' && selectedCategory === card.filter;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectCard(card.filter)}
              className={`group relative overflow-hidden rounded-[14px] p-3 text-left border transition-all duration-200 min-h-[76px] flex flex-col justify-between cursor-pointer bg-gradient-to-br ${card.accent} ${
                isActive
                  ? 'border-violet-400/60 shadow-[0_0_16px_rgba(139,92,246,0.22)]'
                  : 'border-white/[0.07] hover:border-white/[0.18] hover:bg-white/[0.04]'
              }`}
            >
              <div className="relative z-10 pr-8">
                <p className="text-[12px] sm:text-[13px] font-semibold text-white leading-tight truncate">
                  {card.title}
                </p>
                <p className="text-[10px] text-[#92929D] mt-0.5 truncate">
                  {card.subtitle}
                </p>
              </div>

              {/* Small tilted album thumbnail peeking on bottom-right */}
              <div className="absolute -right-1.5 -bottom-1.5 w-11 h-11 rounded-[9px] overflow-hidden border border-white/15 shadow-md rotate-[-10deg] group-hover:rotate-[-4deg] group-hover:scale-105 transition-transform duration-300">
                <img
                  src={card.cover}
                  alt={card.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
