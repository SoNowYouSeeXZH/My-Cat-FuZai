import { CatKeeperShowcase } from "./CatKeeperShowcase";
import styles from "./CatKeeperPromo.module.css";

export function CatKeeperPromo() {
  return (
    <section id="cat-keeper" aria-labelledby="cat-keeper-title" className={styles.section}>
      <div className={styles.wrapper}>
        <div data-reveal="up" className={styles.sheet}>
          <header className={styles.header}>
            <span className={styles.eyebrow}>
              <span aria-hidden="true">✳</span> 从日常相册，到健康手账
            </span>
            <span className={styles.platform}>
              <span aria-hidden="true" className={styles.platformDot} />
              微信小程序
            </span>
          </header>

          <CatKeeperShowcase />

          <footer className={styles.footer}>
            <p>
              <span aria-hidden="true">♡</span> 照片留住可爱，我家猫的日记簿记住每一次照顾。
            </p>
            <details className={styles.access}>
              <summary>小程序体验说明 <span aria-hidden="true">↗</span></summary>
              <div className={styles.accessNote}>
                <strong>我家猫的日记簿 · cat-keeper</strong>
                <p>
                  公开体验入口准备中，待接入有效小程序码后即可扫码访问。
                  上方为交互式功能示意，数据均为虚构，不连接小程序。
                </p>
                <p>微信提醒需订阅授权，并受可用通知次数限制。</p>
              </div>
            </details>
          </footer>
        </div>
      </div>
    </section>
  );
}
