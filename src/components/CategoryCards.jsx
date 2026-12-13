import React from 'react';
import { CATEGORIES } from '../data/events';

export default function CategoryCards({ selectedCategory, onSelectCategory }) {
  return (
    <section className="rounded-[18px] bg-[#15161C] border border-white/[0.08] p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h2 className="font-display text-sm sm:text-base font-semibold text-white">
            Explore Campus
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Browse activities across clubs, departments, and arenas
          </p>
        </div>
        {selectedCategory !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="text-xs font-medium text-violet-300 hover:text-violet-200 cursor-pointer"
          >
            Reset filter
          </button>
        )}
      </div>

      <div
        data-lenis-prevent
        className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1"
      >
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                onSelectCategory(isActive ? 'All' : cat.id)
              }
              className={`group relative w-[142px] sm:w-[154px] h-[104px] shrink-0 rounded-[16px] overflow-hidden text-left border transition-[border-color,box-shadow] duration-300 cursor-pointer ${
                isActive
                  ? 'border-violet-400 shadow-[0_0_20px_rgba(139,92,246,0.3)]'
                  : 'border-white/[0.08] hover:border-white/[0.22]'
              }`}
            >
              <img
                src={cat.image}
                alt={cat.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-[#08090D]/55 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <p className="text-xs font-semibold text-white leading-tight truncate">
                  {cat.title}
                </p>
                <p className="text-xs text-[#C4C4D2] truncate mt-0.5">
                  {cat.count} events
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
