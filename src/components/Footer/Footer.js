import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <span className={styles.footerBrand}>HentaiSea</span>
        <span className={styles.footerLine} />
        <Link href="/status" className={styles.footerLink} id="footer-status-link">
          Sistem Durumu
        </Link>
      </div>
    </footer>
  );
}
