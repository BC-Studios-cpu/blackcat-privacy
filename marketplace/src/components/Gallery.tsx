"use client";
import { useState } from "react";

export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) return <div className="aspect-[4/5] rounded-md bg-neutral-100" />;
  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={images[active]} alt={alt} className="aspect-[4/5] w-full rounded-md bg-neutral-100 object-cover" />
      {images.length > 1 && (
        <div className="mt-2 grid grid-cols-6 gap-2">
          {images.map((src, i) => (
            <button key={src} onClick={() => setActive(i)} className={`overflow-hidden rounded ${i === active ? "ring-2 ring-brand-600" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="aspect-square w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
