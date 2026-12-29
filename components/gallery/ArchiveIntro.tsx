import { useEffect, useState } from 'react';
import styles from './ArchiveIntro.module.css';

// Short intro over the 3D scene. It fades out as the scene opens up on scroll
// and never catches clicks, so the photos behind it stay clickable.
export default function ArchiveIntro() {
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    const handleScroll = () => setOpacity(Math.max(0, 1 - window.scrollY / 200));
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <p className={styles.intro} style={{ opacity }}>
      A selection of our past work: single frames from different shoots, clients
      and years.
    </p>
  );
}
