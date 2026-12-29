import React from "react";
import { GetStaticProps } from 'next';
import { fetchContact, ContactContent } from '@/lib/api';
import ContactPage from '../components/ContactPage';
import SEO from '@/components/SEO';

interface ContactPageProps {
  contactContent: ContactContent;
}

export default function Contact({ contactContent }: ContactPageProps) {
  // Schema for contact page
  const schema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "name": "Contact - Studio Bomonty",
    "description": "Get in touch with Studio Bomonty. We're here to help bring your creative vision to life.",
    "url": "https://studiobomontyy.vercel.app/contact",
    "mainEntity": {
      "@type": "Organization",
      "name": "Studio Bomonty",
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": contactContent.phone,
        "email": contactContent.email,
        "contactType": "customer service",
        "availableLanguage": "English"
      },
      "sameAs": contactContent.social_items.map(item => item.link)
    }
  };

  return (
    <>
      <SEO 
        title={`${contactContent.title} - Studio Bomonty`}
        description="Get in touch with Studio Bomonty. We're here to help bring your creative vision to life. Contact us for brand strategy, design, and development services."
        image={contactContent.image_path ? `https://hyjzyillgvjuuuktfqum.supabase.co/storage/v1/object/public/uploads/${contactContent.image_path}` : "https://studiobomontyy.vercel.app/images/contact-og.jpg"}
        schema={schema}
      />
      <ContactPage content={contactContent} />
    </>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  try {
    const contactContent = await fetchContact();
    
    // Eğer contactContent null ise veya social_items yoksa fallback kullan
    if (!contactContent || !contactContent.social_items) {
      return {
        props: {
          contactContent: {
            id: '',
            title: "Contact",
            phone: "",
            email: "",
            social_items: [{ name: "Instagram", link: "https://www.instagram.com/studiobomonty" }],
            image_path: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        },
        revalidate: 60
      };
    }
    
    return {
      props: {
        contactContent
      },
      revalidate: 60 // 1 dakikada bir yenile
    };
  } catch (error) {
    console.error('Contact static props error:', error);
    return {
      props: {
        contactContent: {
          id: '',
          title: "Contact",
          phone: "",
          email: "",
          social_items: [{ name: "Instagram", link: "https://www.instagram.com/studiobomonty" }],
          image_path: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      },
      revalidate: 60
    };
  }
};
