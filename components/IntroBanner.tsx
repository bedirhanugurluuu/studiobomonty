"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { fetchIntroBanner, IntroBanner as IntroBannerType, normalizeImageUrl } from "@/lib/api";

interface IntroBannerProps {
  initialBanner?: IntroBannerType | null;
}

const isVideoUrl = (url: string) => /\.(mp4|webm|ogg|mov)$/i.test(url);

export default function IntroBanner({ initialBanner = null }: IntroBannerProps) {
  const [banner, setBanner] = useState<IntroBannerType | null>(initialBanner ?? null);

  useEffect(() => {
    if (initialBanner) {
      setBanner(initialBanner);
    }
  }, [initialBanner]);

  useEffect(() => {
    if (!banner) {
      fetchIntroBanner()
        .then((data) => setBanner(data))
        .catch(() => setBanner(null));
    }
  }, [banner]);

  const words = useMemo(() => {
    if (!banner?.title_line1) return [];
    return banner.title_line1
      .split(/\s+/)
      .map((word) => word.trim())
      .filter(Boolean);
  }, [banner?.title_line1]);

  const [mounted, setMounted] = useState(false);
  const [animateWords, setAnimateWords] = useState(false);
  const joinedWords = useMemo(() => words.join(" "), [words]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !words.length) {
      setAnimateWords(false);
      return;
    }

    setAnimateWords(false);
    const timeout = window.setTimeout(() => setAnimateWords(true), 60);
    return () => window.clearTimeout(timeout);
  }, [mounted, joinedWords, words.length]);

  if (!banner || (!banner.image && !banner.mobile_image_url)) {
    return (
      <section className="relative flex min-h-[70vh] w-full items-center justify-center bg-neutral-900 text-white">
        <div className="text-center space-y-4 px-6">
          <h1 className="text-3xl font-semibold">Intro banner henüz hazırlanmadı.</h1>
          <p className="text-sm opacity-60">
            Admin panelden bir intro banner eklediğinizde burada görüntülenecek.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="relative w-full overflow-hidden transition-[padding] duration-500 ease-out"
      style={{ padding: animateWords ? "15px" : "0px" }}
    >
      <div className="relative w-full overflow-hidden rounded-[10px]" style={{ height: "calc(100vh - 30px)" }}>
        {/* Desktop Banner */}
        {banner.image && (
          <>
            {isVideoUrl(normalizeImageUrl(banner.image)) ? (
              <video
                src={normalizeImageUrl(banner.image)}
                className="w-full object-cover hidden lg:block"
                autoPlay
                muted
                loop
                playsInline
                style={{ minHeight: "calc(100vh - 30px)" }}
                preload="auto"
              />
            ) : (
              <Image
                src={normalizeImageUrl(banner.image)}
                alt={banner.title_line1 || "Intro banner"}
                fill
                priority
                quality={95}
                sizes="100vw"
                style={{ minHeight: "calc(100vh - 30px)" }}
                className="object-cover hidden lg:block"
              />
            )}
          </>
        )}
        
        {/* Mobile Banner */}
        {banner.mobile_image_url && (
          <>
            {isVideoUrl(normalizeImageUrl(banner.mobile_image_url)) ? (
              <video
                src={normalizeImageUrl(banner.mobile_image_url)}
                className="w-full object-cover block lg:hidden"
                autoPlay
                muted
                loop
                playsInline
                style={{ minHeight: "calc(100vh - 30px)" }}
                preload="auto"
              />
            ) : (
              <Image
                src={normalizeImageUrl(banner.mobile_image_url)}
                alt={banner.title_line1 || "Intro banner"}
                fill
                priority
                quality={95}
                sizes="100vw"
                style={{ minHeight: "calc(100vh - 30px)" }}
                className="object-cover block lg:hidden"
              />
            )}
          </>
        )}
        
        {/* Fallback: If no mobile image, show desktop on mobile too */}
        {!banner.mobile_image_url && banner.image && (
          <>
            {isVideoUrl(normalizeImageUrl(banner.image)) ? (
              <video
                src={normalizeImageUrl(banner.image)}
                className="w-full object-cover block lg:hidden"
                autoPlay
                muted
                loop
                playsInline
                style={{ minHeight: "calc(100vh - 30px)" }}
                preload="auto"
              />
            ) : (
              <Image
                src={normalizeImageUrl(banner.image)}
                alt={banner.title_line1 || "Intro banner"}
                fill
                priority
                quality={95}
                sizes="100vw"
                style={{ minHeight: "calc(100vh - 30px)" }}
                className="object-cover block lg:hidden"
              />
            )}
          </>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/10" />

        <div className="absolute inset-x-[13px] bottom-6 text-white md:inset-x-[21px] md:bottom-8 md:grid md:grid-cols-[27fr_73fr]">
          <p className="mb-3.5 text-base font-medium uppercase leading-[1.75] min-[1120px]:text-xl min-[1120px]:leading-[1.4] md:mb-0">Bomonty</p>
          {!!words.length && (
            <h1 className="max-w-3xl text-3xl font-medium uppercase leading-tight md:text-[min(72px,6.3vw)]" style={{ lineHeight: ".9" }}>
              {words.map((word, idx) => (
                <span key={`${word}-${idx}`} className="inline-block" style={{ lineHeight: ".9" }}>
                  <span
                    className="inline-block transition-all duration-500 will-change-transform"
                    style={{
                      transitionDelay: `${idx * 120}ms`,
                      transitionProperty: "opacity, transform, filter",
                      opacity: animateWords ? 1 : 0,
                      transform: animateWords ? "translateY(0)" : "translateY(0.6em)",
                      filter: animateWords ? "blur(0px)" : "blur(6px)",
                    }}
                  >
                    {word}
                  </span>
                  {idx !== words.length - 1 && <span>&nbsp;</span>}
                </span>
              ))}
            </h1>
          )}
        </div>
      </div>
    </section>
  );
}
