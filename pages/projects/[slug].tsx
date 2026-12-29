import React, { useState, useEffect, useMemo } from "react";
import AnimatedText from "@/components/AnimatedText";
import ButtonWithHoverArrow from "@/components/ButtonWithHoverArrow";
import Link from "next/link";
import { GetStaticProps, GetStaticPaths } from "next";
import { fetchProjectBySlugSSR, fetchProjectsSSR, fetchProjectGallery, fetchProjectTeamMembers, normalizeImageUrl, Project, ProjectTeamMember, ProjectGalleryItem } from "@/lib/api";
import SEO from "@/components/SEO";
import Photo, { BannerPhoto } from "@/components/Photo";
import FeaturedProjects from "@/components/FeaturedProjects";

interface ProjectDetailProps {
  project: Project | null;
  moreProjects: Project[];
  galleryItems: ProjectGalleryItem[];
  teamMembers: ProjectTeamMember[];
  featuredProjects: Project[];
}

export default function ProjectDetail({ project, moreProjects, galleryItems, teamMembers, featuredProjects }: ProjectDetailProps) {
  if (!project) return <p>Project not found.</p>;

  // Animation state
  const [animateContent, setAnimateContent] = useState(false);
  const [animateBottomContent, setAnimateBottomContent] = useState(false);

  // Split title and subtitle into words for animation
  const titleWords = useMemo(() => {
    if (!project.title) return [];
    return project.title
      .split(/\s+/)
      .map((word) => word.trim())
      .filter(Boolean);
  }, [project.title]);

  const subtitleWords = useMemo(() => {
    if (!project.subtitle) return [];
    return project.subtitle
      .split(/\s+/)
      .map((word) => word.trim())
      .filter(Boolean);
  }, [project.subtitle]);

  const joinedTitle = useMemo(() => titleWords.join(" "), [titleWords]);
  const joinedSubtitle = useMemo(() => subtitleWords.join(" "), [subtitleWords]);
  const isHorizontalLayoutImage = (imagePath: string) =>
    imagePath.toLowerCase().includes("project-gallery-horizontal-");
  const isVerticalLayoutImage = (imagePath: string) =>
    imagePath.toLowerCase().includes("project-gallery-vertical-");
  const hasTaggedLayout = useMemo(
    () => galleryItems.some((item) => isHorizontalLayoutImage(item.image_path) || isVerticalLayoutImage(item.image_path)),
    [galleryItems]
  );
  const taggedLayoutBlocks = useMemo(() => {
    if (!hasTaggedLayout) return [];

    const sortedItems = [...galleryItems].sort((a, b) => a.sort - b.sort);
    const blocks: Array<
      | { type: "horizontal"; order: number; image: string }
      | { type: "vertical"; order: number; leftImage?: string; rightImage?: string; leftOrder: number; rightOrder: number }
    > = [];

    for (let i = 0; i < sortedItems.length; i++) {
      const item = sortedItems[i];

      if (isHorizontalLayoutImage(item.image_path)) {
        blocks.push({ type: "horizontal", order: item.sort, image: item.image_path });
        continue;
      }

      if (isVerticalLayoutImage(item.image_path)) {
        const nextItem = sortedItems[i + 1];
        if (
          nextItem &&
          isVerticalLayoutImage(nextItem.image_path) &&
          nextItem.sort === item.sort + 1
        ) {
          blocks.push({
            type: "vertical",
            order: item.sort,
            leftImage: item.image_path,
            rightImage: nextItem.image_path,
            leftOrder: item.sort,
            rightOrder: nextItem.sort,
          });
          i++;
          continue;
        }

        const isEvenOrder = item.sort % 2 === 0;
        blocks.push({
          type: "vertical",
          order: isEvenOrder ? item.sort : item.sort - 1,
          leftImage: isEvenOrder ? item.image_path : undefined,
          rightImage: isEvenOrder ? undefined : item.image_path,
          leftOrder: isEvenOrder ? item.sort : item.sort - 1,
          rightOrder: isEvenOrder ? item.sort + 1 : item.sort,
        });
        continue;
      }

      // Untagged kayıtlar tagged mode'da yatay fallback olarak gösterilir
      blocks.push({ type: "horizontal", order: item.sort, image: item.image_path });
    }

    return blocks.sort((a, b) => a.order - b.order);
  }, [galleryItems, hasTaggedLayout]);

  const galleryMap = useMemo(() => {
    return galleryItems.reduce<Record<number, string>>((acc, item) => {
      acc[item.sort] = item.image_path;
      return acc;
    }, {});
  }, [galleryItems]);
  const horizontalImage = galleryMap[0];
  const verticalLeftImage = galleryMap[2];
  const verticalRightImage = galleryMap[3];
  const additionalVerticalRows = useMemo(() => {
    const rows: Array<{ leftOrder: number; rightOrder: number; leftImage?: string; rightImage?: string }> = [];
    const rowMap = new Map<number, { leftOrder: number; rightOrder: number; leftImage?: string; rightImage?: string }>();

    galleryItems
      .filter((item) => item.sort >= 4)
      .forEach((item) => {
        const leftOrder = item.sort % 2 === 0 ? item.sort : item.sort - 1;
        const rightOrder = leftOrder + 1;
        const existing = rowMap.get(leftOrder) || { leftOrder, rightOrder };

        if (item.sort % 2 === 0) {
          existing.leftImage = item.image_path;
        } else {
          existing.rightImage = item.image_path;
        }

        rowMap.set(leftOrder, existing);
      });

    rowMap.forEach((value) => rows.push(value));
    rows.sort((a, b) => a.leftOrder - b.leftOrder);
    return rows;
  }, [galleryItems]);

  const galleryBlocks = useMemo(() => {
    const blocks: Array<{ node: React.ReactNode; maxOrder: number; solo?: string }> = [];

    if (hasTaggedLayout) {
      taggedLayoutBlocks.forEach((block) => {
        if (block.type === "horizontal") {
          const isVideo = block.image.toLowerCase().endsWith('.mp4') || block.image.toLowerCase().endsWith('.webm');
          blocks.push({
            maxOrder: block.order,
            node: <div key={`tagged-horizontal-${block.order}`} className="w-full relative aspect-[16/9] rounded-[10px] bg-white/5">
              {isVideo ? (
                <video
                  src={normalizeImageUrl(block.image)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls={false}
                  className="w-full object-cover h-full rounded-[10px]"
                />
              ) : (
                <Photo
                  src={normalizeImageUrl(block.image)}
                  alt={`${project.title}, project image`}
                  className="rounded-[10px]"
                  sizes="100vw"
                />
              )}
            </div>
          });
          return;
        }

        blocks.push({
          maxOrder: block.rightOrder,
          solo: block.leftImage && block.rightImage ? undefined : block.leftImage || block.rightImage,
          node: <div key={`tagged-vertical-${block.leftOrder}-${block.rightOrder}`} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={block.leftImage ? "relative aspect-[3/4] rounded-[10px] bg-white/5" : "relative aspect-[3/4] hidden md:block"}>
              {block.leftImage ? (
                block.leftImage.toLowerCase().endsWith('.mp4') || block.leftImage.toLowerCase().endsWith('.webm') ? (
                  <video
                    src={normalizeImageUrl(block.leftImage)}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full object-cover h-full rounded-[10px]"
                  />
                ) : (
                  <Photo
                    src={normalizeImageUrl(block.leftImage)}
                    alt={`${project.title}, project image`}
                    className="rounded-[10px]"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                )
              ) : (
                <div className="w-full h-full rounded-[10px] bg-transparent" />
              )}
            </div>
            <div className={block.rightImage ? "relative aspect-[3/4] rounded-[10px] bg-white/5" : "relative aspect-[3/4] hidden md:block"}>
              {block.rightImage ? (
                block.rightImage.toLowerCase().endsWith('.mp4') || block.rightImage.toLowerCase().endsWith('.webm') ? (
                  <video
                    src={normalizeImageUrl(block.rightImage)}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full object-cover h-full rounded-[10px]"
                  />
                ) : (
                  <Photo
                    src={normalizeImageUrl(block.rightImage)}
                    alt={`${project.title}, project image`}
                    className="rounded-[10px]"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                )
              ) : (
                <div className="w-full h-full rounded-[10px] bg-transparent" />
              )}
            </div>
          </div>
        });
      });
      return blocks;
    }

    if (horizontalImage) {
      blocks.push({
        maxOrder: 0,
        node: <div key="legacy-horizontal-0" className="w-full relative aspect-[16/9] rounded-[10px] bg-white/5">
          {horizontalImage.toLowerCase().endsWith('.mp4') || horizontalImage.toLowerCase().endsWith('.webm') ? (
            <video
              src={normalizeImageUrl(horizontalImage)}
              autoPlay
              loop
              muted
              playsInline
              controls={false}
              className="w-full object-cover h-full rounded-[10px]"
            />
          ) : (
            <Photo
              src={normalizeImageUrl(horizontalImage)}
              alt={`${project.title}, project image`}
              className="rounded-[10px]"
              sizes="100vw"
            />
          )}
        </div>
      });
    }

    if (verticalLeftImage || verticalRightImage) {
      blocks.push({
        maxOrder: 3,
        solo: verticalLeftImage && verticalRightImage ? undefined : verticalLeftImage || verticalRightImage,
        node: <div key="legacy-vertical-2-3" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={verticalLeftImage ? "relative aspect-[3/4] rounded-[10px] bg-white/5" : "relative aspect-[3/4] hidden md:block"}>
            {verticalLeftImage ? (
              verticalLeftImage.toLowerCase().endsWith('.mp4') || verticalLeftImage.toLowerCase().endsWith('.webm') ? (
                <video
                  src={normalizeImageUrl(verticalLeftImage)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full object-cover h-full rounded-[10px]"
                />
              ) : (
                <Photo
                  src={normalizeImageUrl(verticalLeftImage)}
                  alt={`${project.title}, project image`}
                  className="rounded-[10px]"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              )
            ) : (
              <div className="w-full h-full rounded-[10px] bg-transparent" />
            )}
          </div>
          <div className={verticalRightImage ? "relative aspect-[3/4] rounded-[10px] bg-white/5" : "relative aspect-[3/4] hidden md:block"}>
            {verticalRightImage ? (
              verticalRightImage.toLowerCase().endsWith('.mp4') || verticalRightImage.toLowerCase().endsWith('.webm') ? (
                <video
                  src={normalizeImageUrl(verticalRightImage)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full object-cover h-full rounded-[10px]"
                />
              ) : (
                <Photo
                  src={normalizeImageUrl(verticalRightImage)}
                  alt={`${project.title}, project image`}
                  className="rounded-[10px]"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              )
            ) : (
              <div className="w-full h-full rounded-[10px] bg-transparent" />
            )}
          </div>
        </div>
      });
    }

    additionalVerticalRows.forEach((row) => {
      blocks.push({
        maxOrder: row.rightOrder,
        solo: row.leftImage && row.rightImage ? undefined : row.leftImage || row.rightImage,
        node: <div key={`vertical-row-${row.leftOrder}`} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={row.leftImage ? "relative aspect-[3/4] rounded-[10px] bg-white/5" : "relative aspect-[3/4] hidden md:block"}>
            {row.leftImage ? (
              row.leftImage.toLowerCase().endsWith('.mp4') || row.leftImage.toLowerCase().endsWith('.webm') ? (
                <video
                  src={normalizeImageUrl(row.leftImage)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full object-cover h-full rounded-[10px]"
                />
              ) : (
                <Photo
                  src={normalizeImageUrl(row.leftImage)}
                  alt={`${project.title}, project image`}
                  className="rounded-[10px]"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              )
            ) : (
              <div className="w-full h-full rounded-[10px] bg-transparent" />
            )}
          </div>
          <div className={row.rightImage ? "relative aspect-[3/4] rounded-[10px] bg-white/5" : "relative aspect-[3/4] hidden md:block"}>
            {row.rightImage ? (
              row.rightImage.toLowerCase().endsWith('.mp4') || row.rightImage.toLowerCase().endsWith('.webm') ? (
                <video
                  src={normalizeImageUrl(row.rightImage)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full object-cover h-full rounded-[10px]"
                />
              ) : (
                <Photo
                  src={normalizeImageUrl(row.rightImage)}
                  alt={`${project.title}, project image`}
                  className="rounded-[10px]"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              )
            ) : (
              <div className="w-full h-full rounded-[10px] bg-transparent" />
            )}
          </div>
        </div>
      });
    });

    return blocks;
  }, [
    hasTaggedLayout,
    taggedLayoutBlocks,
    horizontalImage,
    verticalLeftImage,
    verticalRightImage,
    additionalVerticalRows,
  ]);
  const descriptionInsertIndex = useMemo(() => {
    if (galleryBlocks.length === 0) return 0;
    return 1;
  }, [galleryBlocks]);

  const description = project.description
    ? project.description.split(/\n{3,}/).map((paragraph, idx) => (
        <p key={idx}>
          {paragraph.split("\n").map((line, i) => (
            <React.Fragment key={i}>
              {line}
              <br />
            </React.Fragment>
          ))}
        </p>
      ))
    : null;
  const opening = galleryBlocks[0]?.solo;
  const soloOpening = description && opening && !/\.(mp4|webm)$/i.test(opening) ? opening : null;

  // Trigger animations on mount
  useEffect(() => {
    setAnimateContent(false);
    setAnimateBottomContent(false);
    const timeout1 = window.setTimeout(() => setAnimateContent(true), 60);
    const timeout2 = window.setTimeout(() => setAnimateBottomContent(true), 800);
    return () => {
      window.clearTimeout(timeout1);
      window.clearTimeout(timeout2);
    };
  }, [joinedTitle, joinedSubtitle]);

  // Schema for project detail page
  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "name": project.title,
    "description": project.subtitle,
    "image": project.banner_media ? normalizeImageUrl(project.banner_media) : null,
    "creator": {
      "@type": "Organization",
      "name": "Studio Bomonty"
    },
    "dateCreated": project.created_at,
    "dateModified": project.updated_at,
    "url": `https://studiobomontyy.vercel.app/projects/${project.slug}`,
    "mainEntity": {
      "@type": "Project",
      "name": project.title,
      "description": project.description || project.subtitle,
      "client": project.client_name,
      "url": project.external_link
    }
  };

  return (
    <>
      <SEO 
        title={`${project.title} - Studio Bomonty`}
        description={project.subtitle}
        image={project.banner_media ? normalizeImageUrl(project.banner_media) : "https://studiobomontyy.vercel.app/images/share.jpg"}
        schema={schema}
      />
      <div className="w-full">
      {/* Banner or Video Section */}
      <section 
        className={`relative w-full overflow-hidden lg:transition-[padding] lg:duration-500 lg:ease-out ${animateContent ? 'lg:p-[15px]' : ''}`}
      >
        <div className="relative w-full overflow-hidden md:rounded-[10px]" style={{ height: "calc(100vh - 30px)" }}>
          {(project.banner_media || project.mobile_image_url) && (
            <BannerPhoto
              key={project.slug}
              desktop={normalizeImageUrl(project.banner_media || project.mobile_image_url || "")}
              mobile={normalizeImageUrl(project.mobile_image_url || project.banner_media || "")}
              alt={project.title}
            />
          )}

          {/* Gradient Overlay */}
          <div
            style={{
              background: "linear-gradient(rgba(0, 0, 0, 0) 25%, rgba(0, 0, 0, 0.06) 42%, rgba(0, 0, 0, 0.2) 58%, rgba(0, 0, 0, 0.42) 76%, rgba(0, 0, 0, 0.65) 100%)",
              transform: "none",
              transformOrigin: "50% 50% 0px",
              flex: "none",
              height: "100%",
              left: 0,
              overflow: "hidden",
              position: "absolute",
              top: 0,
              width: "100%",
              zIndex: 1
            }}
          />

          {/* Content Container - Bottom aligned */}
          <div className={`absolute inset-0 flex flex-col items-end justify-end py-6 px-(--g) lg:transition-[padding] lg:duration-500 lg:ease-out z-10 ${animateContent ? "lg:px-[21px]" : ""}`}>
            <div className="w-full max-w-full">
              {/* Title and Subtitle - Same h1 */}
              <h1 className="text-white text-3xl lg:text-5xl font-medium leading-tight mb-9" style={{ lineHeight: ".9" }}>
                {/* Title words */}
                {titleWords.map((word, idx) => (
                  <span key={`title-${word}-${idx}`} className="inline-block" style={{ lineHeight: ".9" }}>
                    <span
                      className="inline-block transition-all duration-500 will-change-transform"
                      style={{
                        transitionDelay: `${idx * 120}ms`,
                        transitionProperty: "opacity, transform, filter",
                        opacity: animateContent ? 1 : 0,
                        transform: animateContent ? "translateY(0)" : "translateY(0.6em)",
                        filter: animateContent ? "blur(0px)" : "blur(6px)",
                      }}
                    >
                      {word}
                    </span>
                    {idx !== titleWords.length - 1 && <span>&nbsp;</span>}
                  </span>
                ))}

                {/* Separator */}
                {titleWords.length > 0 && subtitleWords.length > 0 && (
                  <span className="inline-block mx-2" style={{ lineHeight: ".9" }}>
                    <span
                      className="inline-block transition-all duration-500 will-change-transform"
                      style={{
                        transitionDelay: `${titleWords.length * 120}ms`,
                        transitionProperty: "opacity, transform, filter",
                        opacity: animateContent ? 1 : 0,
                        transform: animateContent ? "translateY(0)" : "translateY(0.6em)",
                        filter: animateContent ? "blur(0px)" : "blur(6px)",
                      }}
                    >
                      —
                    </span>
                  </span>
                )}

                {/* Subtitle words */}
                {subtitleWords.map((word, idx) => (
                  <span key={`subtitle-${word}-${idx}`} className="inline-block" style={{ lineHeight: ".9" }}>
                    <span
                      className="inline-block transition-all duration-500 will-change-transform"
                      style={{
                        transitionDelay: `${(titleWords.length + 1 + idx) * 120}ms`,
                        transitionProperty: "opacity, transform, filter",
                        opacity: animateContent ? 1 : 0,
                        transform: animateContent ? "translateY(0)" : "translateY(0.6em)",
                        filter: animateContent ? "blur(0px)" : "blur(6px)",
                      }}
                    >
                      {word}
                    </span>
                    {idx !== subtitleWords.length - 1 && <span>&nbsp;</span>}
                  </span>
                ))}
              </h1>

              {/* Bottom Content - Client, View Live Site, Tabs */}
              <div className="flex">
                <div
                  className="text-white text-sm flex flex-col flex-1 gap-4 md:grid md:grid-cols-[27fr_73fr] md:items-center md:gap-0"
                  style={{
                    letterSpacing: 0,
                    opacity: animateBottomContent ? 1 : 0,
                    transition: "opacity 0.8s ease-out"
                  }}
                >
                  {/* Left: Client Name */}
                  <div className="font-semibold flex-1">
                    {project.client_name && (
                      <span>
                        <span className="pr-1 opacity-70">Client: </span> {project.client_name}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                   {/* View Live Site: başlık çizgisinde */}
                   {project.external_link && (
                     <div className="font-semibold">
                       <Link
                         href={project.external_link}
                         target="_blank"
                         rel="noopener noreferrer"
                         className="group relative inline-flex items-center gap-2 hover:opacity-80 transition-opacity"
                       >
                         VIEW LIVE SITE
                         <ButtonWithHoverArrow />
                       </Link>
                     </div>
                   )}

                  {/* Right: Tabs */}
                  <div className="font-semibold flex gap-1 md:ml-auto">
                    {project.tab1 && (
                      <div className="text-white px-3 py-2 rounded-sm" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}>
                        <span>
                          {project.tab1}
                        </span>
                      </div>
                    )}
                    {project.tab2 && (
                      <div className="text-white px-3 py-2 rounded-sm" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}>
                        <span>
                          {project.tab2}
                        </span>
                      </div>
                    )}
                  </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery and Description Section */}
      <section className="px-4 py-4 lg:py-0">
        <div className="flex flex-col gap-4">
          {soloOpening ? (
            // Açılışta tek dikey kare varsa metin boş kalan yarıya yerleşir
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="relative aspect-[3/4] rounded-[10px] bg-white/5">
                <Photo
                  src={normalizeImageUrl(soloOpening)}
                  alt={`${project.title}, project image`}
                  className="rounded-[10px]"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
              <div className="flex flex-col justify-between gap-3 px-[calc(var(--g)-16px)] pt-6 pb-11 lg:py-3">
                <h2 className="page-label">About the project</h2>
                <div className="max-w-[860px] text-xl font-medium lg:text-[clamp(16px,1.6vw,28px)]" style={{ lineHeight: "1.2" }}>{description}</div>
              </div>
            </div>
          ) : (
            <>
              {galleryBlocks.slice(0, descriptionInsertIndex).map((block) => block.node)}
              {description && (
                <div className="page-row -mx-4 pt-10 pb-15 md:py-20">
                  <h2 className="page-label mb-3 pr-4 md:mb-0">About the project</h2>
                  <div className="max-w-[860px] text-xl lg:text-3xl font-medium" style={{ lineHeight: "1.2" }}>{description}</div>
                </div>
              )}
            </>
          )}

          {galleryBlocks.slice(descriptionInsertIndex).map((block) => block.node)}
        </div>
      </section>

      {/* Team Members Section */}
      {teamMembers && teamMembers.length > 0 && (
        <section className="page-row py-10 md:py-16">
          <div className="md:col-start-2">
            <div className="flex flex-col gap-1">
              {teamMembers.map((member) => (
                <div key={member.id} className="text-sm">
                  <span className="font-semibold opacity-40 inline-block md:w-1/4">{member.role_title}:</span>{" "}
                  <span className="inline-block font-medium">{member.person_name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Projects Section */}
      {featuredProjects && featuredProjects.length > 0 && (
        <FeaturedProjects initialProjects={featuredProjects} />
      )}
      </div>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  try {
    const projects = await fetchProjectsSSR();
    
    const paths = projects.map((project: Project) => ({
      params: { slug: project.slug },
    }));

    return {
      paths,
      fallback: 'blocking' // Yeni projeler için blocking fallback
    };
  } catch (error) {
    console.error('Error generating static paths:', error);
    return {
      paths: [],
      fallback: 'blocking'
    };
  }
};

export const getStaticProps: GetStaticProps = async (context) => {
  const slug = context.params?.slug as string;

  try {
    const [project, allProjects] = await Promise.all([
      fetchProjectBySlugSSR(slug),
      fetchProjectsSSR()
    ]);
    
    // Mevcut projeyi hariç tut, featured projeleri al ve 3 tane göster
    const moreProjects = allProjects
      .filter((p: Project) => p.slug !== slug && p.is_featured)
      .sort((a, b) => (a.featured_order || 0) - (b.featured_order || 0))
      .slice(0, 3);
    
    // Featured projects (mevcut projeyi hariç tut)
    const featuredProjects = allProjects
      .filter((p: Project) => p.slug !== slug && p.is_featured)
      .sort((a, b) => (a.featured_order || 0) - (b.featured_order || 0));
    
    // Gallery images ve team members'ı parallel fetch et
    const [galleryItems, teamMembers] = project ? await Promise.all([
      fetchProjectGallery(project.id),
      fetchProjectTeamMembers(project.id)
    ]) : [[], []];

    return {
      props: {
        project,
        moreProjects,
        galleryItems,
        teamMembers,
        featuredProjects,
      },
      revalidate: 60 // 1 dakikada bir yenile
    };
  } catch (error) {
    return { notFound: true };
  }
};

