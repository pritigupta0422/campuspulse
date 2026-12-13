import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES } from '../data/events';
import CategoryAnimatedArt from './CategoryAnimatedArt';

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
              className={`group relative w-[146px] sm:w-[158px] h-[108px] shrink-0 rounded-[16px] overflow-hidden text-left border transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg cursor-pointer ${
                isActive
                  ? 'border-[var(--accent-primary)] shadow-[var(--shadow-glow)] ring-1 ring-[var(--accent-primary)]/40'
                  : 'border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/60'
              }`}
            >
              <CategoryAnimatedArt categoryId={cat.id} />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to top, rgba(6, 10, 14, 0.9), rgba(6, 10, 14, 0.25) 55%, transparent)',
                }}
              />
              <div className="absolute inset-x-0 bottom-0 p-3 flex items-end justify-between gap-1.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--overlay-text)] leading-tight truncate">
                    {cat.title}
                  </p>
                  <p className="text-[11px] text-[var(--overlay-text-muted)] truncate mt-0.5">
                    {cat.count} events
                  </p>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[var(--accent-text)] opacity-0 -translate-x-1 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
