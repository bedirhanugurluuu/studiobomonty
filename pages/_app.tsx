// pages/_app.tsx
import Layout from '@/components/Layout'
import '@/styles/globals.css'
import type { AppProps } from 'next/app'
import { GeistSans } from 'geist/font/sans'
import { useEffect } from 'react'
import { useRouter } from 'next/router'

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  useEffect(() => {
    // Scroll to top on page refresh/load
    if (typeof window !== 'undefined') {
      // Scroll to top when page loads
      window.scrollTo(0, 0);
      
      // Also handle beforeunload for refresh
      const handleBeforeUnload = () => {
        sessionStorage.setItem('scrollToTop', 'true');
      };

      const handleLoad = () => {
        if (sessionStorage.getItem('scrollToTop') === 'true') {
          window.scrollTo(0, 0);
          sessionStorage.removeItem('scrollToTop');
        }
      };

      window.addEventListener('beforeunload', handleBeforeUnload);
      window.addEventListener('load', handleLoad);
      
      return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
        window.removeEventListener('load', handleLoad);
      };
    }
  }, []);

  useEffect(() => {
    // Register Service Worker
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((registration) => {
            // Service Worker registered successfully
          })
          .catch((error) => {
            // Service Worker registration failed
          });
      });
    }

  }, []);

  // Maintenance sayfası için Layout kullanma
  if (Component.displayName === 'MaintenancePage' || router.pathname === '/maintenance') {
    return (
      <div className={GeistSans.className}>
        <Component {...pageProps} />
      </div>
    );
  }

  // Gallery sayfası için Layout kullan ama footer'ı gizle
  const isGalleryPage = router.pathname === '/gallery';

  return (
    <div className={GeistSans.className}>
      <Layout hideFooter={isGalleryPage}>
        <Component {...pageProps} />
      </Layout>
    </div>
  );
}