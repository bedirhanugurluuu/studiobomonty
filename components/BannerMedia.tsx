"use client";

import { useEffect, useRef, useState } from "react";
import { normalizeImageUrl } from "@/lib/api";
import { STUDIO_BANNER } from "@/lib/home-content";

type Source = { src: string; type?: string };

const isVideoUrl = (url: string) => /\.(mp4|webm|ogg|mov)$/i.test(url);
const DESKTOP = "(min-width: 1024px)";
const FILL = "absolute inset-0 h-full w-full object-cover";

/**
 * Banner görseli: önce hafif bir ilk kare görünür, sayfa yüklendikten sonra
 * yalnızca o ekrana ait video iner. Panelden yeni bir görsel ya da video
 * girilirse stüdyonun kendi filmi yerine o gösterilir.
 */
export default function BannerMedia({ image, mobileImage, alt }: { image?: string | null; mobileImage?: string | null; alt: string }) {
  const ownFilm = !mobileImage && (!image || image === STUDIO_BANNER.replaces);
  const desktop = normalizeImageUrl(image || mobileImage || "");
  const mobile = normalizeImageUrl(mobileImage || image || "");

  const [sources, setSources] = useState<Source[] | null>(null);
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const query = window.matchMedia(DESKTOP);
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || saveData;

    const pick = () => {
      setPlaying(false);
      if (ownFilm) {
        const film = query.matches ? STUDIO_BANNER.desktop : STUDIO_BANNER.mobile;
        setSources(still ? null : film.sources);
        return;
      }
      const url = query.matches ? desktop : mobile;
      setSources(isVideoUrl(url) ? [{ src: url }] : null);
    };

    // Video, sayfanın geri kalanıyla yarışmasın
    if (document.readyState === "complete") pick();
    else window.addEventListener("load", pick, { once: true });
    query.addEventListener("change", pick);
    return () => {
      window.removeEventListener("load", pick);
      query.removeEventListener("change", pick);
    };
  }, [ownFilm, desktop, mobile]);

  useEffect(() => {
    video.current?.play().catch(() => {});
  }, [sources]);

  const poster = ownFilm
    ? { desktop: STUDIO_BANNER.desktop.poster, mobile: STUDIO_BANNER.mobile.poster }
    : { desktop: isVideoUrl(desktop) ? "" : desktop, mobile: isVideoUrl(mobile) ? "" : mobile };

  return (
    <div className="absolute inset-0 bg-black">
      {(poster.desktop || poster.mobile) && (
        <picture>
          {poster.desktop && <source media={DESKTOP} srcSet={poster.desktop} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster.mobile || poster.desktop} alt={alt} fetchPriority="high" className={FILL} />
        </picture>
      )}
      {sources && (
        <video
          key={sources[0].src}
          ref={video}
          className={FILL}
          style={{ opacity: playing ? 1 : 0 }}
          onPlaying={() => setPlaying(true)}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        >
          {sources.map((s) => (
            <source key={s.src} src={s.src} type={s.type} />
          ))}
        </video>
      )}
    </div>
  );
}
