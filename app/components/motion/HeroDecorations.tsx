"use client";

/**
 * 标题区装饰
 * 复刻 AI+ 社区 hero 的形状语言：彩色药丸、带眼睛的小圆、星芒、虚线路径。
 * 每个形状的浮动周期和相位都不同，看起来是一群东西各自轻轻地动。
 *
 * 注意：.hero-deco 只负责动画与层叠，不设 display / position，
 * 布局一律交给下面的 Tailwind 类，避免自定义样式盖掉工具类。
 */

type Shape = {
  /** 浮动周期（秒） */
  duration: number;
  /** 相位延迟（秒），错开之后不会一起上下 */
  delay: number;
};

const bob = (shape: Shape) => ({
  animationDuration: `${shape.duration}s`,
  animationDelay: `${shape.delay}s`,
});

const FOUR_POINT_STAR =
  "M12 0.6c.9 6.9 4.5 10.5 11.4 11.4-6.9.9-10.5 4.5-11.4 11.4C11.1 16.5 7.5 12.9.6 12 7.5 11.1 11.1 7.5 12 .6Z";

const EYES = ({ size }: { size: string }) => (
  <span className="hero-deco-eyes">
    <span className={`hero-deco-eye block ${size}`} />
    <span className={`hero-deco-eye block ${size}`} />
  </span>
);

export function HeroDecorations() {
  return (
    <>
      {/* 虚线路径：桌面端在标题后面绕一条曲线 */}
      <svg
        className="hero-deco-path -top-6 left-0 hidden h-[220px] w-full md:block"
        viewBox="0 0 620 220"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M4 196C86 196 96 96 186 92c74-3 96 84 196 62 76-17 96-104 230-118" />
      </svg>

      <div
        className="relative z-10 mb-5 flex flex-wrap items-center gap-2.5"
        aria-hidden="true"
      >
        {/* 薄荷药丸 + 箭头 */}
        <span
          className="hero-deco hero-deco-bob hero-deco-pill hero-deco-pill-mint flex h-[38px] w-[104px] items-center justify-center"
          style={bob({ duration: 2.6, delay: 0 })}
        >
          <svg className="block h-[18px] w-[26px] text-white" viewBox="0 0 26 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 9h20M15 2l7 7-7 7" />
          </svg>
        </span>

        {/* 紫罗兰药丸 + 四角星 */}
        <span
          className="hero-deco hero-deco-bob hero-deco-pill hero-deco-pill-violet flex h-[38px] w-[112px] items-center justify-center"
          style={bob({ duration: 3.1, delay: 0.18 })}
        >
          <svg className="block h-[17px] w-[17px] text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d={FOUR_POINT_STAR} />
          </svg>
        </span>

        {/* 琥珀小圆 + 眼睛 */}
        <span
          className="hero-deco hero-deco-bob hero-deco-circle-amber flex h-[46px] w-[46px] items-center justify-center"
          style={bob({ duration: 2.9, delay: 0.34 })}
        >
          <EYES size="h-[11px] w-[11px]" />
        </span>

        {/* 粉色滑块药丸 */}
        <span
          className="hero-deco hero-deco-bob hero-deco-pill hero-deco-pill-pink relative flex h-[38px] w-[120px] items-center px-3"
          style={bob({ duration: 3.4, delay: 0.5 })}
        >
          <span className="block h-[3px] w-[74px] rounded-full bg-white/85" />
          <span className="absolute right-3 h-[17px] w-[17px] rounded-full border-[2.5px] border-white bg-[#f58fd0]" />
        </span>

        {/* 薄荷方圆形 + 眼睛 */}
        <span
          className="hero-deco hero-deco-bob flex h-[44px] w-[44px] items-center justify-center rounded-[14px]"
          style={{
            ...bob({ duration: 2.4, delay: 0.66 }),
            background: "linear-gradient(160deg,#6fd6b4 0%,#a8e6cb 100%)",
            boxShadow: "0 10px 24px rgba(111,214,180,0.3)",
          }}
        >
          <EYES size="h-[10px] w-[10px]" />
        </span>

        {/* 天蓝小圆 */}
        <span
          className="hero-deco hero-deco-bob hero-deco-circle-sky flex h-[30px] w-[30px] items-center justify-center"
          style={bob({ duration: 3.6, delay: 0.82 })}
        >
          <span className="block h-[11px] w-[11px] rounded-full border-[2.5px] border-white" />
        </span>

        {/* 星芒 */}
        <svg
          className="hero-deco hero-deco-star block h-[22px] w-[22px] text-[#f7c948]"
          viewBox="0 0 24 24"
          fill="currentColor"
          style={{ animationDelay: "0.4s" }}
        >
          <path d={FOUR_POINT_STAR} />
        </svg>

        <svg
          className="hero-deco hero-deco-star block h-[14px] w-[14px] text-[#f58fd0]"
          viewBox="0 0 24 24"
          fill="currentColor"
          style={{ animationDelay: "1.3s" }}
        >
          <path d={FOUR_POINT_STAR} />
        </svg>
      </div>
    </>
  );
}
