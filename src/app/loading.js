"use client";

import { useEffect, useState } from "react";

function Skeleton({ className = "" }) {
  return (
    <div
      className={`rounded-xl bg-gray-200 ${className}`}
    />
  );
}

export default function Loading() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(true);
    }, 200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <main
      aria-busy="true"
      aria-label="Memuat halaman"
      className={`container-store min-h-screen py-5 transition-opacity duration-300 md:py-7 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Hero Banner Skeleton */}

      <div className="grid gap-3 lg:grid-cols-3">
        <Skeleton
          className="h-[260px] rounded-2xl md:h-[350px] lg:col-span-2"
        />

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          <Skeleton className="h-[145px] rounded-2xl lg:h-[168px]" />

          <Skeleton className="h-[145px] rounded-2xl lg:h-[168px]" />
        </div>
      </div>

      {/* Category Skeleton */}

      <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-5 md:p-7">
        <div className="mb-6 flex items-center justify-between">
          <Skeleton className="h-6 w-40" />

          <Skeleton className="h-4 w-24" />
        </div>

        <div className="grid grid-cols-4 gap-4 md:grid-cols-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col items-center gap-3"
            >
              <Skeleton className="h-14 w-14 rounded-2xl md:h-16 md:w-16" />

              <Skeleton className="h-3 w-16 max-w-full" />
            </div>
          ))}
        </div>
      </section>

      {/* Product Header Skeleton */}

      <div className="mt-9 mb-6 flex items-center justify-between">
        <div className="space-y-3">
          <Skeleton className="h-7 w-40" />

          <Skeleton className="h-4 w-28" />
        </div>

        <Skeleton className="h-11 w-32 md:w-44" />
      </div>

      {/* Product Card Skeleton */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-gray-100 bg-white"
          >
            <Skeleton className="aspect-square w-full rounded-none" />

            <div className="space-y-3 p-4">
              <Skeleton className="h-3 w-16" />

              <Skeleton className="h-4 w-full" />

              <Skeleton className="h-4 w-3/4" />

              <Skeleton className="h-5 w-2/3" />

              <div className="flex items-center justify-between pt-2">
                <Skeleton className="h-3 w-14" />

                <Skeleton className="h-9 w-9 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}