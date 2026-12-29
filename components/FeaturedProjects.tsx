"use client";

import { useState } from "react";
import Link from "next/link";
import { Project, normalizeImageUrl } from "@/lib/api";
import Photo from "@/components/Photo";

const isVideo = (url: string) => /\.(mp4|webm|mov)$/i.test(url);

function Media({ project, sizes }: { project: Project; sizes: string }) {
  const url = normalizeImageUrl(project.banner_media || "");
  if (!url) return null;
  return isVideo(url) ? (
    <video src={url} autoPlay muted loop playsInline className="h-full w-full object-cover" />
  ) : (
    <Photo src={url} alt="" sizes={sizes} />
  );
}

// Proje sayfasının sonundaki liste: telefonda ana sayfadaki gibi kaydırılan şerit,
// geniş ekranda üzerine gelinen ismin fotoğrafı yanında açılır
export default function FeaturedProjects({ initialProjects }: { initialProjects: Project[] }) {
  const [active, setActive] = useState(0);
  if (!initialProjects.length) return null;

  return (
    <section id="featured-projects" className="pt-18 text-white md:pt-32">
      <div className="lg:hidden">
        <div className="flex items-baseline justify-between px-(--g)">
          <h2 className="page-label">More Projects</h2>
          <Link href="/projects" className="border-b border-white/50 pb-0.5 font-medium">
            All Projects
          </Link>
        </div>
        <ul className="mt-7 flex snap-x snap-mandatory scroll-px-(--g) gap-3 overflow-x-auto px-(--g) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {initialProjects.map((project) => (
            <li key={project.id} className="w-[78vw] max-w-[420px] flex-none snap-start">
              <Link href={`/projects/${project.slug}`}>
                <span className="relative block aspect-[4/5] overflow-hidden rounded-[10px] bg-white/5">
                  <Media project={project} sizes="(max-width: 540px) 156vw, 840px" />
                </span>
                <span className="mt-3 block font-medium leading-snug">{project.title}</span>
                <span className="block font-medium leading-snug text-[#9b9b9b]">{project.subtitle}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="page-row max-lg:hidden!">
        <h2 className="page-label">More Projects</h2>
        <div className="grid grid-cols-2 gap-10">
          <div className="flex flex-col justify-between gap-12">
            <ul>
              {initialProjects.map((project, i) => (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.slug}`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className={`block py-1.5 text-[clamp(28px,2.9vw,46px)] font-medium uppercase leading-none tracking-[-0.03em] transition-opacity duration-300 ${
                      i === active ? "" : "opacity-40"
                    }`}
                  >
                    {project.title}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/projects" className="self-start border-b border-white/50 pb-0.5 text-lg font-medium transition-colors hover:border-white">
              All Projects
            </Link>
          </div>
          <Link
            href={`/projects/${initialProjects[active].slug}`}
            tabIndex={-1}
            aria-hidden="true"
            className="relative block aspect-[4/3] overflow-hidden rounded-[10px] bg-white/5"
          >
            {initialProjects.map((project, i) => (
              <span key={project.id} className={`absolute inset-0 transition-opacity duration-500 ${i === active ? "" : "opacity-0"}`}>
                <Media project={project} sizes="37vw" />
              </span>
            ))}
          </Link>
        </div>
      </div>
    </section>
  );
}
