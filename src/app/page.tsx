import Link from "next/link";
import { DiveGame } from "@/components/DiveGame";
import { sampleDive } from "@/data/sample-dive";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Chession</h1>
        <p className={styles.tagline}>Find the rare move that still works.</p>
      </header>
      <DiveGame dive={sampleDive} />
      <footer className={styles.footer}>
        <Link href="/playground">Practice board</Link>
      </footer>
    </main>
  );
}
