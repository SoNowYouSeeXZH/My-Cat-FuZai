import styles from "./DiaryCover.module.css";

export function DiaryCover() {
  return (
    <a href="#upload" data-diary-cover className={styles.cover} aria-labelledby="diary-cover-action diary-cover-title">
      <div className={styles.topline}>
        <span className={styles.label}>猫咪日记 · 封面</span>
        <span className={styles.note}>把平凡的小日子，装进相册</span>
      </div>
      <div className={styles.scene} aria-hidden="true">
        <span className={styles.backPage} />
        <span className={styles.tape} />
        <svg viewBox="0 0 440 238" fill="none" className={styles.illustration}>
          <rect x="4" y="4" width="432" height="230" rx="20" fill="#e7f2e9" />
          <path d="M28 194c58-25 118-16 174-1 92 25 136 18 212-4v29H28Z" fill="#cbded0" />
          <circle cx="345" cy="61" r="29" fill="#f6d791" />
          <path d="m56 63 4-11 4 11 11 4-11 4-4 11-4-11-11-4Z" fill="#d9a898" />
          <path d="m386 112 3-8 3 8 8 3-8 3-3 8-3-8-8-3Z" fill="#98b8a9" />
          <path d="M58 125c18-12 34-12 50-3M364 151c11-6 21-6 31 0" stroke="#b6ccbf" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="226" cy="194" rx="118" ry="17" fill="#b3c6ba" opacity=".5" />
          <path d="M150 114c26-41 126-46 160 6 34 50 13 78-57 79h-90c-55-2-58-55-13-85Z" fill="#92aabe" stroke="#526b7c" strokeWidth="3" />
          <ellipse cx="236" cy="155" rx="64" ry="39" fill="#d6e3e9" />
          <path d="M278 124c68-43 91 41 40 64-33 15-67 13-90-3" stroke="#526b7c" strokeWidth="24" strokeLinecap="round" />
          <path d="M278 124c68-43 91 41 40 64-33 15-67 13-90-3" stroke="#92aabe" strokeWidth="18" strokeLinecap="round" />
          <path d="m287 126 8 11m13-6 6 13m7 4 3 12" stroke="#718b9e" strokeWidth="8" strokeLinecap="round" />
          <path d="m109 117-3-47q0-9 9-4l31 22m41 0 28-24q8-6 9 4l-4 51" fill="#92aabe" stroke="#526b7c" strokeWidth="3" strokeLinejoin="round" />
          <path d="m114 77 3 26 19-13m60 0 19-17-3 29" fill="#ddb7ba" />
          <path d="M102 124c-1-31 23-48 64-48 41 0 70 16 67 49-3 36-26 55-67 55-38 0-62-17-64-56Z" fill="#a4b9c8" stroke="#526b7c" strokeWidth="3" />
          <path d="m151 79 4 15m11-16v16m12-14-4 15" stroke="#7d98ac" strokeWidth="5" strokeLinecap="round" />
          <path d="M127 128q8 9 17 0m37 0q8 9 17 0" stroke="#526b7c" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="127" cy="140" rx="10" ry="5" fill="#ddb7ba" />
          <ellipse cx="202" cy="140" rx="10" ry="5" fill="#ddb7ba" />
          <ellipse cx="157" cy="148" rx="11" ry="8" fill="#e3ebef" />
          <ellipse cx="177" cy="148" rx="11" ry="8" fill="#e3ebef" />
          <path d="m160 139 7 5 7-5Z" fill="#b88594" />
          <path d="M167 144v7m-8 1q4 5 8-1 4 6 8 1m-76-17 21 4m-22 7 21-1m90-11 20-5m-20 13 20 3" stroke="#526b7c" strokeWidth="2" strokeLinecap="round" />
          <path d="M156 177c-8 2-8 14 4 15h38c13-2 11-14-1-15" fill="#d6e3e9" stroke="#526b7c" strokeWidth="3" />
          <path d="m172 182-1 8m11-8v9" stroke="#a4b9c8" strokeWidth="2" strokeLinecap="round" />
          <path d="M250 60h16l-16 19h16m14-40h21l-21 25h21" stroke="#829989" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M319 31h13l-13 16h13" stroke="#829989" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className={styles.sticker}>今日份可爱<br /><strong>正在酝酿中</strong></span>
        <span className={styles.caption}>晒太阳 · 打个盹 · 撒个娇</span>
      </div>
      <div className={styles.bottomline}>
        <div>
          <h2 id="diary-cover-title">小小日常，慢慢珍藏。</h2>
          <p>下一页，留给你家的猫咪。</p>
        </div>
        <span id="diary-cover-action" className={styles.action}>添加第一张照片 <span aria-hidden="true">↗</span></span>
      </div>
    </a>
  );
}
