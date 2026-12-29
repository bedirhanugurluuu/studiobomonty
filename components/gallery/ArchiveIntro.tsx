import styles from './ArchiveIntro.module.css';

// Short intro over the 3D scene. It stays in place while the scene moves behind
// it and never catches clicks, so the photos stay clickable.
// Keep the text to two lines: each span below is one line at every screen size.
export default function ArchiveIntro() {
  return (
    <p className={styles.intro}>
      <span className={styles.line}>A selection of our past work: single frames </span>
      <span className={styles.line}>from different shoots, clients and years.</span>
    </p>
  );
}
