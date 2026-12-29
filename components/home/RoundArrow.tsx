import styles from "./Home.module.css";

interface RoundArrowProps {
  direction: "prev" | "next";
  label: string;
  onClick: () => void;
}

export default function RoundArrow({ direction, label, onClick }: RoundArrowProps) {
  return (
    <button type="button" className={styles.round} aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={direction === "prev" ? "M15.75 19.5 8.25 12l7.5-7.5" : "m8.25 4.5 7.5 7.5-7.5 7.5"} />
      </svg>
    </button>
  );
}
