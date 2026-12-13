import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import styles from '@/app/auth.module.css';

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className={styles.authPage}>
      <header className={styles.navbar}>
        <Link href="/" className={styles.brand} aria-label="Social Automater home">
          Social<span>Automater</span>
        </Link>
        <Link href="/" className={styles.backLink}>
          <ArrowLeft aria-hidden="true" />
          Back to home
        </Link>
      </header>
      <div className={styles.content}>{children}</div>
    </main>
  );
}
