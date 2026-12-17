import { PlaygroundBoard } from "@/components/PlaygroundBoard";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Chession</h1>
        <p className={styles.tagline}>A daily chess dive. Coming soon.</p>
      </header>
      <PlaygroundBoard />
    </main>
  );
}
