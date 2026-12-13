import React from 'react';
import { CATEGORIES } from '../data/events';

export default function CategoryCards({ selectedCategory, onSelectCategory }) {
  return (
    <section className="rounded-[18px] bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h2 className="font-display text-sm sm:text-base font-semibold text-[var(--text-primary)]">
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
            className="text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
          >
            Reset filter
          </button>
        )}
      </div>

      <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1">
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
                  ? 'border-[var(--accent-primary)] shadow-[var(--shadow-glow)]'
                  : 'border-[var(--border-subtle)] hover:border-[var(--border-hover)]'
              }`}
            >
              <img
                src={cat.image}
                alt={cat.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to top, var(--overlay-scrim-strong), var(--overlay-scrim-soft), transparent)',
                }}
              />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <p className="text-xs font-semibold text-[var(--overlay-text)] leading-tight truncate">
                  {cat.title}
                </p>
                <p className="text-xs text-[var(--overlay-text-muted)] truncate mt-0.5">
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
