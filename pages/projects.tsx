import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { fetchProjectsSSR, fetchProjectTabsSSR, normalizeImageUrl, ProjectTab } from "@/lib/api";
import React, { useState, useEffect } from "react";
import { GetStaticProps } from "next";
import SEO from "@/components/SEO";

interface Project {
  id: number;
  title: string;
  subtitle: string;
  slug: string;
  client_name?: string;
  year?: number;
  role?: string;
  thumbnail_media?: string;
  banner_media?: string;
  description?: string;
  is_featured?: boolean;
  featured_order?: number;
  display_order?: number; // Proje sıralaması için
  tab1?: string;
  tab2?: string;
  project_tab_id?: string; // Eski sistem için (deprecated)
  project_tab_ids?: string[]; // Yeni çoklu kategori sistemi
  created_at: string;
  updated_at: string;
}

type Props = {
  projects: Project[];
  tabs: ProjectTab[];
};

// Eski tek kategori alanı yalnızca yeni kategorisi olmayan projelerde geçerli
const inTab = (project: Project, tabId: string) =>
  project.project_tab_ids?.length ? project.project_tab_ids.includes(tabId) : project.project_tab_id === tabId;

export default function ProjectsPage({ projects: initialProjects, tabs: initialTabs }: Props) {
  const [selectedTabId, setSelectedTabId] = useState<string | null>(null);
  const [tabs, setTabs] = useState<ProjectTab[]>(initialTabs);
  
  // Filter projects based on selected tab (çoklu kategori desteği)
  const filteredProjects = selectedTabId
    ? initialProjects.filter((project) => inTab(project, selectedTabId))
    : initialProjects;
  const normalizeMedia = (path: string) => {
    if (!path) return { type: "unknown", url: "" };
    const fullUrl = normalizeImageUrl(path);
    if (fullUrl.toLowerCase().endsWith(".mp4")) return { type: "video", url: fullUrl };
    if (/\.(jpg|jpeg|png|gif|webp)$/i.test(fullUrl)) return { type: "image", url: fullUrl };
    return { type: "unknown", url: fullUrl };
  };

  // Schema for projects page
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Projects - Studio Bomonty",
    "description": "Explore our creative projects and design work. From brand strategy to visual design, discover how we create compelling stories.",
    "url": "https://studiobomontyy.vercel.app/projects",
    "mainEntity": {
      "@type": "ItemList",
      "numberOfItems": initialProjects.length,
      "itemListElement": initialProjects.map((project: Project, index: number) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
          "@type": "CreativeWork",
          "name": project.title,
          "description": project.subtitle,
          "url": `https://studiobomontyy.vercel.app/projects/${project.slug}`,
          "creator": {
            "@type": "Organization",
            "name": "Studio Bomonty"
          },
          "dateCreated": project.created_at,
          "dateModified": project.updated_at
        }
      }))
    }
  };

  return (
    <>
      <SEO
        title="Projects - Studio Bomonty"
        description="Explore our creative projects and design work. From brand strategy to visual design, discover how we create compelling stories that leave lasting impressions."
        image="https://studiobomontyy.vercel.app/images/share.jpg"
        schema={schema}
      />
      <div className="min-h-screen pt-32 pb-10 md:pt-50">
      {/* Header */}
      <div className="mb-10">
        <div className="page-row">
          <h1 className="mb-6 text-3xl font-medium uppercase leading-9 md:mb-0 xl:text-5xl xl:leading-9">
            Projects
          </h1>
          
          {/* Tabs */}
          {tabs.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setSelectedTabId(null)}
                className={`px-3 py-2 rounded-sm text-sm font-semibold transition-all ${
                  selectedTabId === null
                    ? "bg-white text-black"
                    : "bg-transparent text-white border border-white/20 hover:bg-white/10"
                }`}
              >
                All
              </button>
              {tabs.map((tab) => {
                const tabProjectsCount = initialProjects.filter((p) => inTab(p, tab.id)).length;
                if (tabProjectsCount === 0) return null;
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedTabId(tab.id)}
                    className={`px-3 py-2 rounded-sm text-sm font-semibold transition-all ${
                      selectedTabId === tab.id
                        ? "bg-white text-black"
                        : "bg-transparent text-white border border-white/20 hover:bg-white/10"
                    }`}
                  >
                    {tab.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* GRID VIEW */}
      <div className="grid gap-5 px-(--g) sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project, i) => {
              const media = normalizeMedia(project.banner_media || "");

              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ 
                    opacity: 0, 
                    scale: 0.9, 
                    y: -30,
                    transition: { duration: 0.3 }
                  }}
                  transition={{ 
                    duration: 0.5,
                    delay: i * 0.04,
                    ease: [0.4, 0, 0.2, 1],
                    layout: { duration: 0.5, ease: [0.4, 0, 0.2, 1] }
                  }}
                  className="group cursor-pointer"
                >
                <Link href={`/projects/${project.slug}`} passHref>
                  {/* Image Container */}
                  <div className="relative overflow-hidden rounded-[10px] mb-4" style={{ aspectRatio: 2000 / 1333 }}>
                    {media.type === "video" ? (
                      <video
                        src={media.url}
                        autoPlay
                        muted
                        loop
                        controls={false}
                        playsInline
                        className="w-full object-cover h-full rounded-[10px]"
                      />
                    ) : media.type === "image" ? (
                      <Image
                        src={media.url}
                        alt={project.title}
                        width={600}
                        height={400}
                        quality={85}
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="w-full object-cover h-full scale-105 group-hover:scale-100 transition-transform duration-500 rounded-[10px]"
                      />
                    ) : (
                      <div className="w-full bg-gray-200 flex items-center justify-center h-full rounded-[10px]">
                        <span>Media yok</span>
                      </div>
                    )}

                    {/* Gradient Overlay */}
                    <div 
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: 'linear-gradient(rgba(0, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0) 70%)',
                        opacity: 1
                      }}
                    />

                    {/* Tabs - Top Right */}
                    {(project.tab1 || project.tab2) && (
                      <div className="absolute top-4 right-4 flex gap-2 z-10">
                        {project.tab1 && (
                          <div className="text-white px-3 py-2 rounded-sm text-xs font-semibold" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)", backdropFilter: "blur(10px)" }}>
                            {project.tab1}
                          </div>
                        )}
                        {project.tab2 && (
                          <div className="text-white px-3 py-2 rounded-sm text-xs font-semibold" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)", backdropFilter: "blur(10px)" }}>
                            {project.tab2}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Title and Subtitle - Below Image */}
                  <div className="text-white font-regular flex flex-col md:flex-row justify-between gap-0 md:gap-2">
                    <h2 className="text-lg font-semibold">{project.title}</h2>
                    <p className="text-md opacity-50 group-hover:opacity-100 transition-opacity">
                      {project.subtitle}
                    </p>
                  </div>
                </Link>
                </motion.div>
              );
            })
            ) : (
              <motion.div
                key="no-projects"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="col-span-full text-center py-20"
              >
                <p className="text-white/50 text-lg">No projects in this category yet.</p>
              </motion.div>
            )}
          </AnimatePresence>
      </div>
      </div>
    </>
  );
}

// SSG ile veri çekmek için:
export const getStaticProps: GetStaticProps = async () => {
  try {
    const [projects, tabs] = await Promise.all([
      fetchProjectsSSR(),
      fetchProjectTabsSSR()
    ]);

    return {
      props: {
        projects,
        tabs: tabs || [],
      },
      revalidate: 300 // 5 dakikada bir yenile
    };
  } catch (error) {
    console.error("SSG: Projeler alınamadı:", error);
    return {
      props: {
        projects: [],
        tabs: [],
      },
      revalidate: 300
    };
  }
};
