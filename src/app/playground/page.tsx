import type { Metadata } from "next";
import Link from "next/link";
import { PlaygroundBoard } from "@/components/PlaygroundBoard";
import styles from "../page.module.css";

export const metadata: Metadata = {
  title: "Practice board · Chession",
};

export default function PlaygroundPage() {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Practice board</h1>
        <p className={styles.tagline}>Play both sides freely.</p>
      </header>
      <PlaygroundBoard />
      <footer className={styles.footer}>
        <Link href="/">Back to the Daily Dive</Link>
      </footer>
    </main>
  );
}
