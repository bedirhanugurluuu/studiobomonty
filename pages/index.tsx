import IntroBanner from '@/components/IntroBanner'
import HomeIntro from '@/components/home/HomeIntro';
import SelectedProjects, { HomeProject } from '@/components/home/SelectedProjects';
import HomeServices from '@/components/home/HomeServices';
import ContactCard from '@/components/home/ContactCard';
import styles from '@/components/home/Home.module.css';
import { HOME_PROJECTS } from '@/lib/home-content';
import SEO from '@/components/SEO';
import { GetStaticProps } from 'next';
import { fetchProjectsSSR, fetchIntroBannerSSR, IntroBanner as IntroBannerType } from '@/lib/api';

interface HomeProps {
  projects: HomeProject[];
  introBanner: IntroBannerType | null;
}

export default function Home({ projects, introBanner }: HomeProps) {
  // Schema for homepage
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "StudioBomonty - Creative Portfolio & Design Studio",
    "url": "https://studiobomontyy.vercel.app",
    "description": "StudioBomonty is a creative design studio specializing in brand strategy, visual design, and digital experiences.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://studiobomontyy.vercel.app/projects?search={search_term_string}",
      "query-input": "required name=search_term_string"
    },
    "publisher": {
      "@type": "Organization",
      "name": "StudioBomonty",
      "logo": {
        "@type": "ImageObject",
        "url": "https://studiobomontyy.vercel.app/images/logo.png"
      }
    }
  };

  return (
    <>
      <SEO 
        title="StudioBomonty - Creative Portfolio & Design Studio"
        description="StudioBomonty is a creative design studio specializing in brand strategy, visual design, and digital experiences. We create compelling stories that leave lasting impressions."
        image="https://studiobomontyy.vercel.app/images/og-image.jpg"
        schema={schema}
      />
      <div className={styles.root}>
        <IntroBanner initialBanner={introBanner} />
        <HomeIntro />
        <SelectedProjects projects={projects} />
        <HomeServices />
        <ContactCard />
      </div>
    </>
  )
}

export const getStaticProps: GetStaticProps = async () => {
  try {
    // Paralel olarak verileri çek
    const [allProjects, introBanner] = await Promise.all([
      fetchProjectsSSR(),
      fetchIntroBannerSSR()
    ]);

    // Sıra ve seçim lib/home-content.ts'te, ad ve alt başlık panelden
    const projects = HOME_PROJECTS.flatMap((slug) => {
      const project = allProjects.find((p) => p.slug === slug);
      return project ? [{ slug, title: project.title, subtitle: project.subtitle || '' }] : [];
    });

    return {
      props: {
        projects,
        introBanner
      },
      revalidate: 60 // 1 dakikada bir yenile
    };
  } catch (error) {
    console.error('Static props error:', error);
    return {
      props: {
        projects: [],
        introBanner: null
      },
      revalidate: 60
    };
  }
};