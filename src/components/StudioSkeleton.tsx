import React from 'react';

export const StudioSkeleton: React.FC<{ variant?: 'studio' | 'panel' | 'page' | 'modal' }> = ({
  variant = 'studio',
}) => {
  if (variant === 'modal') {
    return null;
  }

  if (variant === 'panel') {
    return (
      <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Loading panel">
        <div className="h-4 w-2/3 rounded-lg bg-[#EDE6E3]" />
        <div className="h-12 w-full rounded-2xl bg-[#F4EFEC]" />
        <div className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-10 rounded-xl bg-[#EDE6E3]" />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-10 rounded-xl bg-[#F4EFEC]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6 animate-pulse"
      aria-busy="true"
      aria-label="Loading studio"
    >
      <div className="h-10 w-64 rounded-2xl bg-[#EDE6E3]" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 h-[360px] sm:h-[440px] rounded-3xl bg-[#F2ECE9]" />
        <div className="lg:col-span-5 h-[360px] sm:h-[440px] rounded-3xl bg-[#F7F3F1]" />
      </div>
    </div>
  );
};
