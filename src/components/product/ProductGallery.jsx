"use client";

import Image from "next/image";

import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

import {
  ChevronLeft,
  ChevronRight,
  Package,
} from "lucide-react";

import { getProductImage } from "@/lib/utils";

export default function ProductGallery({
  images = [],
  name,
}) {
  const [selected, setSelected] = useState(0);

  const sortedImages = [...images].sort(
    (a, b) =>
      Number(b.is_primary) - Number(a.is_primary) ||
      a.sort_order - b.sort_order
  );

  const hasMultiple = sortedImages.length > 1;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: hasMultiple,
    watchDrag: hasMultiple,
  });

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelected(emblaApi.selectedScrollSnap());
    };

    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  if (!sortedImages.length) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl bg-gray-50">
        <Package
          size={120}
          strokeWidth={1}
          className="text-gray-300"
        />
      </div>
    );
  }

  return (
    <div className="min-w-0">
      <div className="relative">
        <div
          ref={emblaRef}
          className="overflow-hidden rounded-2xl bg-gray-50"
        >
          <div className="flex touch-pan-y">
            {sortedImages.map((image) => (
              <div
                key={image.id}
                className="aspect-square min-w-0 flex-[0_0_100%] p-6"
              >
                <Image
                  src={getProductImage(image.storage_path)}
                  alt={image.alt_text || name}
                  width={600}
                  height={600}
                  unoptimized
                  className="h-full w-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>

        {hasMultiple && (
          <>
            <button
              aria-label="Gambar sebelumnya"
              onClick={() => emblaApi?.scrollPrev()}
              className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-white p-2 shadow-md"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              aria-label="Gambar berikutnya"
              onClick={() => emblaApi?.scrollNext()}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-white p-2 shadow-md"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {hasMultiple && (
        <div className="mt-4 flex gap-3 overflow-x-auto">
          {sortedImages.map((image, index) => (
            <button
              key={image.id}
              onClick={() => emblaApi?.scrollTo(index)}
              aria-label={`Pilih gambar ${index + 1}`}
              className={`h-20 w-20 shrink-0 rounded-xl border-2 p-2 ${
                selected === index
                  ? "border-green-600"
                  : "border-gray-200"
              }`}
            >
              <Image
                src={getProductImage(image.storage_path)}
                alt={image.alt_text || name}
                width={80}
                height={80}
                unoptimized
                className="h-full w-full object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}