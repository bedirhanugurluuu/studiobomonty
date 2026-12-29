import React from "react";
import { GetStaticProps } from 'next';
import { fetchAbout, AboutContent, fetchProjectsSSR, fetchProjectTabsSSR, ProjectTab } from '@/lib/api';
import AboutPageContent, { AboutProject } from '@/components/about/AboutPageContent';
import SEO from '@/components/SEO';

interface AboutPageProps {
  aboutContent: AboutContent;
  projects: AboutProject[];
  tabs: ProjectTab[];
}

export default function AboutPage({ aboutContent, projects, tabs }: AboutPageProps) {
  // Schema for about page
  const schema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "name": "About - Studio Bomonty",
    "description": aboutContent?.description || "A collective of visionaries shaping tomorrow, where creativity and innovation intersect.",
    "url": "https://studiobomontyy.vercel.app/about",
      "mainEntity": {
        "@type": "Organization",
        "name": "Studio Bomonty",
        "description": aboutContent?.description || "Creative design studio specializing in brand strategy and visual design"
      }
  };

  return (
    <>
      <SEO 
        title={`${aboutContent?.title || "About"} - Studio Bomonty`}
        description={aboutContent?.description || "A collective of visionaries shaping tomorrow, where creativity and innovation intersect. Our studio is built on the belief that bold ideas and meticulous execution drive meaningful design."}
        image={aboutContent?.image_path ? `https://hyjzyillgvjuuuktfqum.supabase.co/storage/v1/object/public/uploads/${aboutContent.image_path}` : "https://studiobomontyy.vercel.app/images/about-og.jpg"}
        schema={schema}
      />
      <AboutPageContent content={aboutContent} projects={projects} tabs={tabs} />
    </>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  try {
    const [aboutContent, allProjects, tabs] = await Promise.all([
      fetchAbout(),
      fetchProjectsSSR(),
      fetchProjectTabsSSR()
    ]);

    // Sayfaya yalnızca kullanılan alanları gönder
    const projects = allProjects.map(({ slug, title, client_name, banner_media, project_tab_ids }) => ({
      slug,
      title,
      client_name: client_name || '',
      banner_media: banner_media || '',
      project_tab_ids: project_tab_ids || []
    }));

    return {
      props: {
        aboutContent,
        projects,
        tabs
      },
      revalidate: 300 // 5 dakikada bir yenile (daha uzun cache)
    };
  } catch (error) {
    console.error('About static props error:', error);
    return {
      props: {
        aboutContent: {
          id: '',
          title: "About Us",
          subtitle: "A collective of visionaries shaping tomorrow",
          description: "A collective of visionaries shaping tomorrow, where creativity and innovation intersect. Our studio is built on the belief that bold ideas and meticulous execution drive meaningful design.",
          about_us_text: "A collective of visionaries shaping tomorrow, where creativity and innovation intersect. Our studio is built on the belief that bold ideas and meticulous execution drive meaningful design.",
          refined_values_title: "REFINED STUDIO BOMONTY VALUES",
          refined_value_1: "Craft with intention",
          refined_value_2: "Radical collaboration",
          refined_value_3: "Clarity in every detail",
          refined_value_4: "System-first thinking",
          refined_value_5: "Measured creativity",
          refined_value_6: "Long-term impact",
          refined_value_image_1: "",
          refined_value_image_2: "",
          refined_value_image_3: "",
          refined_value_image_4: "",
          refined_value_image_5: "",
          refined_value_image_6: "",
          show_recognition: true,
          show_clients: true,
          image_path: "",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        projects: [],
        tabs: []
      },
      revalidate: 60
    };
  }
};

