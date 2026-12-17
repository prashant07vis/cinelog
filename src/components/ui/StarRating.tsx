"use client";

import { Star } from "lucide-react";
import { useState } from "react";

/** Half-star rating. Pass onChange to make it interactive. */
export default function StarRating({
  value,
  onChange,
  size = 16,
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value;

  return (
    <div
      className="inline-flex items-center"
      onMouseLeave={() => setHover(null)}
      aria-label={`Rated ${value} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = shown >= i ? 100 : shown >= i - 0.5 ? 50 : 0;
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <Star size={size} className="text-white/20" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill}%` }}>
              <Star size={size} className="max-w-none fill-lb-green text-lb-green" />
            </span>
            {onChange && (
              <>
                <button
                  type="button"
                  aria-label={`${i - 0.5} stars`}
                  className="absolute left-0 top-0 h-full w-1/2"
                  onMouseEnter={() => setHover(i - 0.5)}
                  onClick={() => onChange(i - 0.5)}
                />
                <button
                  type="button"
                  aria-label={`${i} stars`}
                  className="absolute right-0 top-0 h-full w-1/2"
                  onMouseEnter={() => setHover(i)}
                  onClick={() => onChange(i)}
                />
              </>
            )}
          </span>
        );
      })}
    </div>
  );
}
