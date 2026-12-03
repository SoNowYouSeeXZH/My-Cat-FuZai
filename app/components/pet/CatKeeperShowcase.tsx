"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import styles from "./CatKeeperPromo.module.css";

type FeatureId = "records" | "reminders" | "growth" | "family";
type IconName = FeatureId | "paw" | "arrow" | "check";

const features: {
  id: FeatureId;
  title: string;
  description: string;
  color: string;
  background: string;
}[] = [
  { id: "records", title: "健康小事，一本收好", description: "疫苗、驱虫、就诊和病历照片", color: "#3e7bfa", background: "#e4edff" },
  { id: "reminders", title: "该照顾时，心里有数", description: "把下一次驱虫和体检设为提醒", color: "#d9672a", background: "#fde7d8" },
  { id: "growth", title: "长大的轨迹，看得见", description: "体重曲线与花费统计，慢慢积累", color: "#8e4ec6", background: "#f0e5fb" },
  { id: "family", title: "一家人，一起当管家", description: "多猫档案，邀请家人共同照顾", color: "#27845a", background: "#dff5e8" },
];

function Icon({ name, className }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    records: <><rect x="5" y="4" width="14" height="17" rx="3" /><path d="M9 4V2m6 2V2M9 11h6m-3-3v6M9 17h6" /></>,
    reminders: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" /><path d="M12 2V1" /></>,
    growth: <><path d="M4 3v17h17M8 15l4-5 4 2 5-7" /><path d="M17 5h4v4" /></>,
    family: <><circle cx="9" cy="7" r="3" /><path d="M3 20v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v3" /></>,
    paw: <><ellipse cx="7" cy="7" rx="2" ry="3" transform="rotate(-24 7 7)" /><ellipse cx="16" cy="7" rx="2" ry="3" transform="rotate(24 16 7)" /><ellipse cx="3" cy="12" rx="1.5" ry="2" transform="rotate(-30 3 12)" /><ellipse cx="20" cy="12" rx="1.5" ry="2" transform="rotate(30 20 12)" /><path d="M6 19c-2-2 1-7 5.5-7s7.5 5 5.5 7c-1 2-4 0-5.5 0S7 21 6 19Z" /></>,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    check: <path d="m5 12 4 4L19 6" />,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {paths[name]}
    </svg>
  );
}

// Original vector artwork, not the mini program's logo or a third-party asset.
function CatIllustration({ compact = false }: { compact?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox={compact ? "24 0 164 156" : "0 0 300 250"} className={compact ? styles.catAvatar : styles.catArt}>
      {!compact && (
        <>
          <ellipse cx="152" cy="228" rx="116" ry="12" fill="#e8d7c5" opacity=".5" />
          <path d="M209 166c70-48 102 33 47 49-28 9-46-7-31-20" fill="none" stroke="#efac67" strokeWidth="25" strokeLinecap="round" />
          <path d="M72 129c-57 38-47 100 33 102h93c51-2 61-42 23-83-42-45-112-46-149-19Z" fill="#efac67" />
          <ellipse cx="137" cy="182" rx="57" ry="47" fill="#ffe3b7" />
          <path d="M75 218h46m36 0h43" stroke="#d98a49" strokeWidth="5" strokeLinecap="round" />
          <path d="m189 148 12 16m-5-30 14 17" stroke="#d98a49" strokeWidth="9" strokeLinecap="round" />
        </>
      )}
      <path d="M44 68 37 15q0-13 13-7l43 26m63 0 30-29q11-9 12 5l-1 62" fill="#efac67" stroke="#735548" strokeWidth="3" strokeLinejoin="round" />
      <path d="m50 23 4 35 23-21m89 0 20-19-1 39" fill="#f4b5a0" />
      <path d="M36 82c-1-43 34-60 80-60 48 0 84 23 82 68-2 45-34 65-83 65-47 0-77-23-79-73Z" fill="#f6bd7d" stroke="#735548" strokeWidth="3" />
      <path d="m100 24 5 20m14-21v22m14-20-5 20" stroke="#d98a49" strokeWidth="6" strokeLinecap="round" />
      <path d="M75 86q9-11 18 0m44 0q9-11 18 0" stroke="#735548" strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="68" cy="101" rx="12" ry="7" fill="#ed9981" opacity=".65" />
      <ellipse cx="163" cy="101" rx="12" ry="7" fill="#ed9981" opacity=".65" />
      <path d="M98 110c0-15 32-15 32 0 0 13-32 13-32 0Z" fill="#fff2d9" />
      <path d="m109 102 6 5 6-5Zm6 5v6m0 0q-6 7-12 0m12 0q6 7 12 0M31 96l23 4m-22 9 22-3m124-7 23-5m-23 13 23 3" stroke="#735548" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {!compact && (
        <>
          <path d="M83 155q32 10 66-1" stroke="#88a789" strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="119" cy="166" r="11" fill="#fff2d9" stroke="#d98a49" strokeWidth="2" />
          <path d="m114 166 4 4 6-7" stroke="#d98a49" strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  );
}

function FamilyCatAvatar({ ginger = false }: { ginger?: boolean }) {
  const fur = ginger ? "#f2bd8c" : "#e7d9c9";
  const outline = ginger ? "#a17655" : "#968171";
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={styles.familyAvatar} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="32" cy="32" r="30" fill={ginger ? "#fff0df" : "#fbf4eb"} />
      <path d="m15 27-1-13q0-4 4-2l10 8m9 0 10-8q4-2 4 2l-1 14" fill={fur} stroke={outline} strokeWidth="1.7" />
      <path d="m18 17 1 9 7-5m14 0 7-5-1 10" fill="#e8b4af" />
      <path d="M11 35c0-12 8-18 21-18s21 6 21 18-8 19-21 19-21-7-21-19Z" fill={fur} stroke={outline} strokeWidth="1.7" />
      {ginger && <path d="m26 19 2 6m4-7v6m6-5-2 6" stroke="#d79566" strokeWidth="2.7" />}
      <ellipse cx="23" cy="34" rx="2.2" ry="3" fill={outline} />
      <ellipse cx="41" cy="34" rx="2.2" ry="3" fill={outline} />
      <circle cx="22.5" cy="33" r=".7" fill="white" />
      <circle cx="40.5" cy="33" r=".7" fill="white" />
      <ellipse cx="18" cy="41" rx="4.5" ry="2.7" fill="#e7aea5" opacity=".7" />
      <ellipse cx="46" cy="41" rx="4.5" ry="2.7" fill="#e7aea5" opacity=".7" />
      <ellipse cx="27.5" cy="42" rx="5.5" ry="4.3" fill="#fff8ef" />
      <ellipse cx="36.5" cy="42" rx="5.5" ry="4.3" fill="#fff8ef" />
      <path d="m29.5 38 2.5 2.5 2.5-2.5Z" fill="#bb8c86" />
      <path d="M32 41v3m-5 0q2 3 5 0 3 3 5 0m-27-7 7 1m-6 5 6-1m30-4 7-1m-7 5 6 1" stroke={outline} strokeWidth="1.3" />
    </svg>
  );
}

function RecordRow({ icon, title, date, note, tone = "blue" }: { icon: IconName; title: string; date: string; note: string; tone?: string }) {
  return (
    <div className={styles.recordRow} data-tone={tone}>
      <span className={styles.recordIcon}><Icon name={icon} /></span>
      <div><strong>{title}</strong><p>{note}</p></div>
      <span className={styles.recordDate}>{date}</span>
    </div>
  );
}

function WeightChart() {
  return (
    <svg role="img" aria-label="示例体重曲线：7月至12月分别为3.8、4.0、3.9、4.2、4.1、4.2千克，不代表健康判断" viewBox="0 0 260 126" className={styles.chart}>
      <path d="M27 22h220M27 59h220M27 96h220" stroke="#efe6dd" strokeDasharray="3 4" fill="none" />
      <g fill="#736253" fontSize="9"><text x="0" y="25">4.5</text><text x="0" y="62">4.0</text><text x="0" y="99">3.5</text></g>
      <path d="m30 74 42-15 42 8 42-23 42 8 42-8v52H30Z" fill="#f0e5fb" />
      <path d="m30 74 42-15 42 8 42-23 42 8 42-8" fill="none" stroke="#8e4ec6" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {[[30, 74], [72, 59], [114, 67], [156, 44], [198, 52], [240, 44]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3.5" fill="white" stroke="#8e4ec6" strokeWidth="2" />
      ))}
      <g fill="#736253" fontSize="9" textAnchor="middle">
        {["7月", "8月", "9月", "10月", "11月", "12月"].map((month, i) => <text key={month} x={30 + i * 42} y="118">{month}</text>)}
      </g>
    </svg>
  );
}

export function CatKeeperShowcase() {
  const [active, setActive] = useState<FeatureId>("records");
  const [reminderDone, setReminderDone] = useState(false);
  const selected = features.find((feature) => feature.id === active)!;

  return (
    <div className={styles.showcase}>
      <div className={styles.copy}>
        <div className={styles.brand}>
          <span className={styles.brandMark}><Icon name="paw" /></span>
          <span>我家猫的日记簿 <small>cat-keeper</small></span>
        </div>
        <h2 id="cat-keeper-title" className={styles.title}>
          它负责可爱，<br /><span>你负责好好爱。</span>
        </h2>
        <p className={styles.description}>
          从第一次疫苗，到每一次称重。<br />
          给猫咪一本专属健康手账，让爱有迹可循。
        </p>
        <div className={styles.features} role="group" aria-label="选择我家猫的日记簿功能预览">
          {features.map((feature, index) => (
            <button
              key={feature.id}
              type="button"
              aria-pressed={active === feature.id}
              aria-controls="cat-keeper-demo"
              className={styles.feature}
              style={{ "--feature-color": feature.color, "--feature-bg": feature.background } as CSSProperties}
              onClick={() => setActive(feature.id)}
            >
              <span className={styles.featureIcon}><Icon name={feature.id} /></span>
              <span className={styles.featureText}><strong>{feature.title}</strong><span>{feature.description}</span></span>
              <span className={styles.featureNumber} aria-hidden="true">0{index + 1}</span>
              <Icon name="arrow" className={styles.featureArrow} />
            </button>
          ))}
        </div>
        <p className={styles.interactionHint}><span aria-hidden="true">↳</span> 点一点，翻开它的健康手账</p>
      </div>

      <div className={styles.stage}>
        <span className={styles.orbit} aria-hidden="true" />
        <span className={styles.sparkleOne} aria-hidden="true">✦</span>
        <span className={styles.sparkleTwo} aria-hidden="true">✳</span>
        <span className={styles.handwritten} aria-hidden="true">好好吃饭，慢慢长大。</span>
        <div className={styles.phone} id="cat-keeper-demo" role="region" aria-label="我家猫的日记簿交互式功能示意">
          <div className={styles.phoneStatus} aria-hidden="true"><span>9:41</span><span className={styles.notch} /><span>▮▮▮ ▰</span></div>
          <div className={styles.phoneHeader}><strong>我家猫的日记簿</strong><span aria-hidden="true">••• &nbsp; ◉</span></div>
          <div className={styles.phoneBody}>
            <div className={styles.petProfile}>
              <CatIllustration compact />
              <div><strong>猫咪的小手账</strong><p>每一件小事，都是在乎</p></div>
              <span className={styles.petHeart} aria-hidden="true">♡</span>
            </div>
            <div className={styles.petStats}>
              <div><strong>2 岁</strong><span>猫咪年龄</span></div>
              <div><strong>4.2 <small>kg</small></strong><span>最近体重</span></div>
              <div><strong>12 <small>条</small></strong><span>健康记录</span></div>
            </div>

            <div key={active} className={styles.demoPanel}>
              {active === "records" && (
                <>
                  <div className={styles.panelHeading}><strong>最近的健康记录</strong><span>全部 ↗</span></div>
                  <RecordRow icon="records" title="猫三联疫苗" note="病历照片也一起收好" date="11.08" />
                  <RecordRow icon="check" title="体内驱虫" note="记下用药与下一次日期" date="11.20" tone="green" />
                  <RecordRow icon="growth" title="今日称重" note="又认真吃饭了呢" date="12.01" tone="purple" />
                  <div className={styles.phoneTip}><Icon name="paw" /><span>就诊、体检、驱虫……<br />七类记录，照顾的细节不丢失。</span></div>
                </>
              )}
              {active === "reminders" && (
                <>
                  <div className={styles.panelHeading}><strong>接下来的小事</strong><span>{reminderDone ? "已完成 1 项" : "待办 2 项"}</span></div>
                  <div className={styles.reminder} data-done={reminderDone}>
                    <span className={styles.calendar}><strong>20</strong><span>12 月</span></span>
                    <div><strong>猫咪 · 体内驱虫</strong><p>{reminderDone ? "这一份照顾，记下啦" : "别忘了这位小朋友"}</p></div>
                    <button type="button" aria-label={reminderDone ? "撤销驱虫提醒完成状态（示意）" : "标记驱虫提醒为完成（示意）"} aria-pressed={reminderDone} onClick={() => setReminderDone(!reminderDone)} className={styles.checkButton}>
                      {reminderDone && <Icon name="check" />}
                    </button>
                  </div>
                  <div className={styles.reminder}>
                    <span className={styles.calendar}><strong>28</strong><span>12 月</span></span>
                    <div><strong>年度体检</strong><p>把下次照顾提前记好</p></div>
                    <Icon name="reminders" className={styles.smallIcon} />
                  </div>
                  <div className={styles.phoneTip}><Icon name="reminders" /><span>试着勾掉第一条提醒吧。<br />这里只演示，不会发送通知。</span></div>
                  <p className={styles.phoneFinePrint}>微信通知需订阅授权及可用次数。</p>
                </>
              )}
              {active === "growth" && (
                <>
                  <div className={styles.panelHeading}><strong>体重的小小轨迹</strong><span>近半年 · kg</span></div>
                  <WeightChart />
                  <div className={styles.expenses}><span>今年的照顾花费</span><strong>¥ 680<small>示例金额</small></strong></div>
                  <div className={styles.phoneTip}><Icon name="growth" /><span>体重按月看，花费按年记。<br />记录变化，不替代兽医判断。</span></div>
                </>
              )}
              {active === "family" && (
                <>
                  <div className={styles.panelHeading}><strong>我们家的小朋友</strong><span>2 只猫咪</span></div>
                  <div className={styles.familyPets}><div><FamilyCatAvatar /><strong>猫咪</strong><small>2 岁 · 已绝育</small></div><div><FamilyCatAvatar ginger /><strong>小橘</strong><small>1 岁 · 好奇宝宝</small></div></div>
                  <div className={styles.familyMembers}><div aria-hidden="true"><span>我</span><span>家</span></div><p><strong>不止一个人的牵挂</strong><span>邀请家人，一起记录和照顾</span></p></div>
                  <div className={styles.phoneTip}><Icon name="family" /><span>每只猫有自己的档案，<br />每一份爱，都有人接力。</span></div>
                </>
              )}
            </div>
            <span className={styles.demoLabel}>功能示意 · 虚构数据</span>
          </div>
          <div className={styles.phoneTabbar} aria-hidden="true">
            <span data-active="true"><Icon name="paw" />猫咪</span><span><Icon name="reminders" />提醒</span><span><Icon name="family" />我的</span>
          </div>
          <div className={styles.homeIndicator} aria-hidden="true" />
        </div>
        <div className={styles.floatingNote} aria-hidden="true"><span>♡</span><div>认真照顾的每一天<strong>都值得被记住</strong></div></div>
        <div className={styles.cat}><CatIllustration /></div>
        <p className={styles.previewStatus} role="status">正在预览 · {selected.title}</p>
      </div>
    </div>
  );
}
