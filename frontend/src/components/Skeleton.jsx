import React from 'react';

/**
 * Reusable Shimmer Skeleton Primitives
 * Eliminates Cumulative Layout Shift (CLS = 0) with layout-matched placeholders
 */
export const ShimmerBase = ({ className = '' }) => (
  <div
    className={`bg-slate-200/80 dark:bg-slate-800/80 rounded-xl animate-pulse ${className}`}
  />
);

export const SubjectCardSkeleton = () => (
  <div className="bg-white dark:bg-surface-darkcard border border-slate-200/90 dark:border-surface-darkborder rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4">
    <div className="space-y-3">
      {/* Code & Credit Hours row */}
      <div className="flex items-center justify-between">
        <ShimmerBase className="h-5 w-20 rounded-lg" />
        <ShimmerBase className="h-4 w-14 rounded-md" />
      </div>

      {/* Title & Description */}
      <div className="space-y-2 pt-1">
        <ShimmerBase className="h-5 w-4/5 rounded-md" />
        <ShimmerBase className="h-3.5 w-full rounded-md" />
        <ShimmerBase className="h-3.5 w-2/3 rounded-md" />
      </div>

      {/* Progress Bar line */}
      <div className="space-y-1.5 pt-2">
        <div className="flex justify-between">
          <ShimmerBase className="h-3 w-16 rounded" />
          <ShimmerBase className="h-3 w-10 rounded" />
        </div>
        <ShimmerBase className="h-2 w-full rounded-full" />
      </div>
    </div>

    {/* Two Action Buttons */}
    <div className="pt-3 border-t border-slate-100 dark:border-surface-darkborder grid grid-cols-2 gap-2.5">
      <ShimmerBase className="h-9 w-full rounded-xl" />
      <ShimmerBase className="h-9 w-full rounded-xl" />
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-8 animate-in fade-in duration-200">
    {/* Welcome Hero Skeleton */}
    <div className="p-6 sm:p-8 rounded-3xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-4">
      <div className="flex justify-between items-start gap-4">
        <div className="space-y-2 w-full max-w-md">
          <ShimmerBase className="h-4 w-32 rounded-full" />
          <ShimmerBase className="h-8 w-64 rounded-xl" />
          <ShimmerBase className="h-4 w-80 rounded-lg" />
        </div>
        <ShimmerBase className="h-10 w-44 rounded-2xl hidden sm:block shrink-0" />
      </div>
    </div>

    {/* Semester Pills Bar Skeleton */}
    <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 overflow-hidden">
        <ShimmerBase className="h-4 w-16 rounded" />
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <ShimmerBase key={n} className="h-8 w-16 rounded-xl shrink-0" />
        ))}
      </div>
      <ShimmerBase className="h-8 w-24 rounded-xl shrink-0 hidden sm:block" />
    </div>

    {/* Subject Cards Grid Skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <SubjectCardSkeleton key={n} />
      ))}
    </div>
  </div>
);

export const ReaderSkeleton = () => (
  <div className="max-w-4xl mx-auto pb-24 space-y-6 animate-in fade-in duration-200">
    {/* Sticky Toolbar Skeleton */}
    <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
      <ShimmerBase className="h-7 w-32 rounded-xl" />
      <div className="flex items-center gap-2">
        <ShimmerBase className="h-7 w-20 rounded-lg" />
        <ShimmerBase className="h-7 w-20 rounded-lg" />
        <ShimmerBase className="h-7 w-28 rounded-lg" />
      </div>
      <div className="flex items-center gap-2">
        <ShimmerBase className="h-7 w-16 rounded-xl" />
        <ShimmerBase className="h-7 w-32 rounded-xl" />
      </div>
    </div>

    {/* Header Card Skeleton */}
    <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
      <div className="flex items-center gap-2">
        <ShimmerBase className="h-5 w-24 rounded-full" />
        <ShimmerBase className="h-5 w-16 rounded-full" />
        <ShimmerBase className="h-5 w-28 rounded-full ml-auto" />
      </div>
      <ShimmerBase className="h-8 w-3/4 rounded-xl" />
      <ShimmerBase className="h-10 w-full rounded-2xl" />

      {/* 3 Tabs Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
        <ShimmerBase className="h-14 rounded-2xl" />
        <ShimmerBase className="h-14 rounded-2xl" />
        <ShimmerBase className="h-14 rounded-2xl" />
      </div>
    </div>

    {/* Reading Canvas Skeleton */}
    <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5 min-h-[450px]">
      <ShimmerBase className="h-6 w-1/3 rounded-lg" />
      <ShimmerBase className="h-4 w-full rounded" />
      <ShimmerBase className="h-4 w-5/6 rounded" />
      <ShimmerBase className="h-4 w-full rounded" />
      <div className="py-4">
        <ShimmerBase className="h-32 w-full rounded-2xl" />
      </div>
      <ShimmerBase className="h-4 w-4/5 rounded" />
      <ShimmerBase className="h-4 w-full rounded" />
      <ShimmerBase className="h-4 w-2/3 rounded" />
    </div>
  </div>
);

export default {
  ShimmerBase,
  SubjectCardSkeleton,
  DashboardSkeleton,
  ReaderSkeleton,
};

