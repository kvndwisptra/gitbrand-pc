"use client";

import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import Image from "next/image";
import Link from "next/link";

import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  CircuitBoard,
} from "lucide-react";

function getBannerImage(path) {
  if (!path) return null;

  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/banners/${path}`;
}

export default function HeroBanner({ banners = [] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [autoplay] = useState(() =>
    Autoplay({
      delay: 5000,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    })
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
    },
    [autoplay]
  );

  useEffect(() => {
    if (!emblaApi) return;

    const updateIndex = () => {
      setSelectedIndex(
        emblaApi.selectedScrollSnap()
      );
    };

    emblaApi.on("select", updateIndex);

    return () => {
      emblaApi.off("select", updateIndex);
    };
  }, [emblaApi]);

  if (!banners.length) return null;

  return (
    <section
      aria-label="Promosi utama"
      className="grid gap-3 lg:grid-cols-3"
    >
      {/* MAIN BANNER */}

      <div
        className={`relative overflow-hidden rounded-2xl ${
          banners.length > 1
            ? "lg:col-span-2"
            : "lg:col-span-3"
        }`}
      >
        <div
          ref={emblaRef}
          className="overflow-hidden"
        >
          <div className="flex">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="relative min-w-0 flex-[0_0_100%] overflow-hidden"
                style={{
                  backgroundColor:
                    banner.background_color,
                }}
              >
                {/* Background Glow */}

                <div
                  className="absolute inset-0"
                  style={{
                    background: `radial-gradient(
                      circle at 80% 45%,
                      ${banner.accent_color}55,
                      transparent 60%
                    )`,
                  }}
                />

                <div className="relative flex min-h-[260px] items-center px-6 py-12 md:min-h-[350px] md:px-12">
                  {/* Text */}

                  <div className="relative z-10 w-[58%]">
                    <span
                      className="text-[10px] font-bold tracking-[0.2em] uppercase md:text-xs"
                      style={{
                        color: banner.accent_color,
                      }}
                    >
                      Gitbrand Exclusive
                    </span>

                    <h1 className="mt-3 text-2xl leading-tight font-extrabold tracking-tight text-white md:text-5xl">
                      {banner.title}
                    </h1>

                    <p className="mt-3 max-w-sm text-xs leading-relaxed text-gray-300 md:text-base">
                      {banner.subtitle}
                    </p>

                    <Link
                      href={banner.target_url}
                      className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-xs font-bold text-gray-950 hover:bg-gray-100 md:text-sm"
                    >
                      {banner.button_text}

                      <ArrowRight size={16} />
                    </Link>
                  </div>

                  {/* Main Product Image */}

                  <div className="pointer-events-none absolute right-1 flex h-[85%] w-[45%] items-center justify-center md:right-5">
                    {banner.storage_path ? (
                      <Image
                        src={getBannerImage(
                          banner.storage_path
                        )}
                        alt={banner.title}
                        width={600}
                        height={450}
                        unoptimized
                        className="h-full w-full object-contain drop-shadow-2xl"
                      />
                    ) : (
                      <CircuitBoard
                        strokeWidth={0.8}
                        className="h-3/4 w-3/4 -rotate-12 opacity-60"
                        style={{
                          color: banner.accent_color,
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Slider Navigation */}

        {banners.length > 1 && (
          <>
            <div className="absolute bottom-5 left-6 flex gap-2 md:left-12">
              {banners.map((banner, index) => (
                <button
                  key={banner.id}
                  aria-label={`Banner ${index + 1}`}
                  onClick={() =>
                    emblaApi?.scrollTo(index)
                  }
                  className={`h-2 rounded-full transition-all duration-300 ${
                    selectedIndex === index
                      ? "w-7 bg-white"
                      : "w-2 bg-white/40"
                  }`}
                />
              ))}
            </div>

            <div className="absolute right-5 bottom-5 flex gap-2">
              <button
                aria-label="Banner sebelumnya"
                onClick={() =>
                  emblaApi?.scrollPrev()
                }
                className="rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                aria-label="Banner berikutnya"
                onClick={() =>
                  emblaApi?.scrollNext()
                }
                className="rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* SMALL BANNERS AMD & INTEL */}

      {banners.length > 1 && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          {banners.slice(1, 3).map((banner) => (
            <Link
              key={banner.id}
              href={banner.target_url}
              className="group relative flex min-h-[145px] items-center overflow-hidden rounded-2xl p-4 md:p-6 lg:min-h-[168px]"
              style={{
                backgroundColor:
                  banner.background_color,
              }}
            >
              {/* Background Glow */}

              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(
                    circle at 85% 50%,
                    ${banner.accent_color}70,
                    transparent 65%
                  )`,
                }}
              />

              {/* Small Banner Text */}

              <div className="relative z-10 w-[65%]">
                <p
                  className="text-[9px] font-bold tracking-wider uppercase md:text-xs"
                  style={{
                    color: banner.accent_color,
                  }}
                >
                  Special Offer
                </p>

                <h2 className="mt-2 text-sm leading-tight font-bold text-white md:text-xl">
                  {banner.title}
                </h2>

                <span className="mt-4 inline-flex items-center gap-1 text-[10px] font-semibold text-white md:text-xs">
                  Lihat Promo

                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </div>

              {/* Small Banner Product Image */}

              <div className="pointer-events-none absolute top-1/2 right-0 flex h-[85%] w-[45%] -translate-y-1/2 items-center justify-center p-1 md:right-2">
                {banner.storage_path ? (
                  <Image
                    src={getBannerImage(
                      banner.storage_path
                    )}
                    alt={banner.title}
                    width={300}
                    height={250}
                    unoptimized
                    className="h-full w-full object-contain drop-shadow-xl transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <CircuitBoard
                    size={100}
                    strokeWidth={1}
                    className="rotate-12 opacity-40"
                    style={{
                      color: banner.accent_color,
                    }}
                  />
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}