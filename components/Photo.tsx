"use client";

import { useState } from "react";
import Image, { getImageProps } from "next/image";

/** Tüm fotoğraflar için tek kalite: gözle fark edilmez, dosya sayısını da az tutar */
export const PHOTO_QUALITY = 85;

interface PhotoProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

/**
 * Kapsayıcısını dolduran fotoğraf. Ekrana uygun boyutta WebP gelir ve ekrana
 * yaklaşınca yüklenir. Küçültme servisi yanıt vermezse özgün dosya gösterilir.
 */
export default function Photo({ src, alt, sizes, className = "", priority }: PhotoProps) {
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      quality={PHOTO_QUALITY}
      priority={priority}
      unoptimized={failed === src}
      onError={() => setFailed(src)}
      className={`object-cover ${className}`}
    />
  );
}

/** Açılış karesi: masaüstü ve telefon için ayrı fotoğraf, yalnızca gereken iner */
export function BannerPhoto({ desktop, mobile, alt }: { desktop: string; mobile: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  const base = { alt, fill: true, sizes: "100vw", quality: PHOTO_QUALITY, priority: true, unoptimized: failed } as const;
  const wide = getImageProps({ ...base, src: desktop }).props;
  const { props: narrow } = getImageProps({ ...base, src: mobile });
  return (
    <picture>
      <source media="(min-width: 1024px)" sizes="100vw" srcSet={wide.srcSet || desktop} />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img {...narrow} fetchPriority="high" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" />
    </picture>
  );
}
