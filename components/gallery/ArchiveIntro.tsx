import { useEffect, useState } from 'react';
import styles from './ArchiveIntro.module.css';

// Short intro over the 3D scene. It fades out as the scene opens up on scroll
// and never catches clicks, so the photos behind it stay clickable.
// Keep the text to two lines: each span below is one line at every screen size.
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
      <span className={styles.line}>A selection of our past work: single frames </span>
      <span className={styles.line}>from different shoots, clients and years.</span>
    </p>
  );
}
