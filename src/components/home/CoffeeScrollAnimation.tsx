"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { Button } from "@/components/ui/Button";

gsap.registerPlugin(ScrollTrigger);

function getFramePath(index: number): string {
  const { basePath, filePrefix, fileExtension, padLength } =
    siteConfig.heroAnimation;
  const frameNumber = String(index + 1).padStart(padLength, "0");
  return `${basePath}/${filePrefix}${frameNumber}.${fileExtension}`;
}

/**
 * Builds an intelligent preload order:
 * 1. First frame (already triggered at priority) & final frame
 * 2. Coarse keyframes every 8 frames so rapid scrubbing always has sharp visual anchors
 * 3. Remaining intermediate frames in sequential order
 */
function buildPreloadOrder(totalFrames: number): number[] {
  const order: number[] = [];
  const seen = new Set<number>();

  const add = (idx: number) => {
    if (idx >= 0 && idx < totalFrames && !seen.has(idx)) {
      seen.add(idx);
      order.push(idx);
    }
  };

  add(0);
  add(totalFrames - 1);
  for (let i = 0; i < totalFrames; i += 8) {
    add(i);
  }
  for (let i = 0; i < totalFrames; i++) {
    add(i);
  }
  return order;
}

function subscribeReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function CoffeeScrollAnimation() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const targetFrameRef = useRef<number>(0);
  const drawnFrameRef = useRef<number>(-1);
  const rafIdRef = useRef<number | null>(null);

  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);
  const [showScrollHint, setShowScrollHint] = useState<boolean>(true);
  const [firstFrameReady, setFirstFrameReady] = useState<boolean>(false);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const {
    totalFrames,
    width: frameWidth,
    height: frameHeight,
    stages,
    initialSubheading,
    primaryCta,
    secondaryCta,
    scrollIndicator,
  } = siteConfig.heroAnimation;

  // Draw helper that preserves original 16:9 aspect ratio without cropping or stretching
  const drawFrameToCanvas = (frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const frames = framesRef.current;
    let resolvedIndex = frameIndex;
    let img = frames[frameIndex];

    // If requested frame hasn't finished downloading yet, fall back to nearest loaded frame
    if (!img || !img.complete || img.naturalWidth === 0) {
      let fallbackImg: HTMLImageElement | null = null;
      for (let offset = 1; offset < totalFrames; offset++) {
        const lower = frameIndex - offset;
        const upper = frameIndex + offset;
        if (
          lower >= 0 &&
          frames[lower]?.complete &&
          frames[lower]!.naturalWidth > 0
        ) {
          fallbackImg = frames[lower];
          resolvedIndex = lower;
          break;
        }
        if (
          upper < totalFrames &&
          frames[upper]?.complete &&
          frames[upper]!.naturalWidth > 0
        ) {
          fallbackImg = frames[upper];
          resolvedIndex = upper;
          break;
        }
      }
      if (!fallbackImg) return;
      img = fallbackImg;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;
    if (displayWidth === 0 || displayHeight === 0) return;

    const targetCanvasWidth = Math.round(displayWidth * dpr);
    const targetCanvasHeight = Math.round(displayHeight * dpr);

    if (
      canvas.width !== targetCanvasWidth ||
      canvas.height !== targetCanvasHeight
    ) {
      canvas.width = targetCanvasWidth;
      canvas.height = targetCanvasHeight;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, displayWidth, displayHeight);

    const imgAspect = frameWidth / frameHeight;
    const canvasAspect = displayWidth / displayHeight;

    let drawWidth: number;
    let drawHeight: number;

    if (canvasAspect > imgAspect) {
      drawHeight = displayHeight;
      drawWidth = drawHeight * imgAspect;
    } else {
      drawWidth = displayWidth;
      drawHeight = drawWidth / imgAspect;
    }

    // Center vertically; on wide desktop screens, offset gently to the right
    // so the editorial left column never covers the coffee cup or floating beans.
    const isDesktop = displayWidth >= 1024;
    const centeredX = (displayWidth - drawWidth) / 2;
    const maxRightShift = Math.max(0, displayWidth - drawWidth - centeredX);
    const desktopRightBias = isDesktop
      ? Math.min(displayWidth * 0.08, Math.max(displayWidth * 0.06, maxRightShift))
      : 0;
    const drawX = centeredX + desktopRightBias;
    const drawY = (displayHeight - drawHeight) / 2;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
    drawnFrameRef.current = resolvedIndex;
  };

  // Progressive non-blocking frame preloader
  useEffect(() => {
    let isCancelled = false;
    framesRef.current = new Array<HTMLImageElement | null>(totalFrames).fill(
      null
    );
    drawnFrameRef.current = -1;

    const preloadQueue = buildPreloadOrder(totalFrames);
    let cursor = 0;

    // Load Frame 0 immediately at high priority
    const firstImg = new window.Image();
    firstImg.decoding = "async";
    if ("fetchPriority" in firstImg) {
      (
        firstImg as HTMLImageElement & { fetchPriority: string }
      ).fetchPriority = "high";
    }
    firstImg.onload = () => {
      if (isCancelled) return;
      framesRef.current[0] = firstImg;
      setFirstFrameReady(true);
      drawFrameToCanvas(
        prefersReducedMotion ? totalFrames - 1 : targetFrameRef.current
      );
    };
    firstImg.src = getFramePath(0);

    // If reduced motion is preferred, also prioritize the final exploded composition
    if (prefersReducedMotion) {
      const lastImg = new window.Image();
      lastImg.decoding = "async";
      lastImg.onload = () => {
        if (isCancelled) return;
        framesRef.current[totalFrames - 1] = lastImg;
        drawFrameToCanvas(totalFrames - 1);
      };
      lastImg.src = getFramePath(totalFrames - 1);
      return () => {
        isCancelled = true;
      };
    }

    const navConnection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const isSlowConnection =
      Boolean(navConnection?.saveData) ||
      navConnection?.effectiveType === "2g" ||
      navConnection?.effectiveType === "slow-2g";
    const concurrency = isSlowConnection ? 3 : 6;

    const loadNext = () => {
      if (isCancelled || cursor >= preloadQueue.length) return;
      const frameIdx = preloadQueue[cursor++];
      if (frameIdx === 0) {
        loadNext();
        return;
      }

      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        if (isCancelled) return;
        framesRef.current[frameIdx] = img;
        // If user is currently waiting on this exact frame (or we only had a fallback), redraw sharply
        if (
          frameIdx === targetFrameRef.current &&
          drawnFrameRef.current !== frameIdx
        ) {
          drawFrameToCanvas(frameIdx);
        }
        loadNext();
      };
      img.onerror = () => {
        if (!isCancelled) loadNext();
      };
      img.src = getFramePath(frameIdx);
    };

    const startTimer = window.setTimeout(() => {
      for (let i = 0; i < concurrency; i++) {
        loadNext();
      }
    }, 40);

    return () => {
      isCancelled = true;
      window.clearTimeout(startTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion, totalFrames]);

  // Handle canvas resizing cleanly
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const redrawCurrent = () => {
      drawFrameToCanvas(
        prefersReducedMotion ? totalFrames - 1 : targetFrameRef.current
      );
    };

    const resizeObserver = new ResizeObserver(() => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        redrawCurrent();
      });
    });

    const handleWindowResize = () => {
      redrawCurrent();
      ScrollTrigger.refresh();
    };

    resizeObserver.observe(canvas);
    window.addEventListener("resize", handleWindowResize, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleWindowResize);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion]);

  // GSAP ScrollTrigger scrub binding across the outer 300svh (desktop) / 220svh (mobile) track
  useEffect(() => {
    if (prefersReducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const frameState = { frame: 0 };

    const scheduleRender = (nextFrame: number) => {
      targetFrameRef.current = nextFrame;
      if (rafIdRef.current !== null) return;
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        if (drawnFrameRef.current !== targetFrameRef.current) {
          drawFrameToCanvas(targetFrameRef.current);
        }
      });
    };

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)",
      },
      () => {
        const tween = gsap.to(frameState, {
          frame: totalFrames - 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.25,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            const clampedFrame = Math.min(
              totalFrames - 1,
              Math.max(0, Math.round(frameState.frame))
            );
            const progress = clampedFrame / Math.max(1, totalFrames - 1);

            scheduleRender(clampedFrame);

            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${progress})`;
            }

            const shouldShowHint = progress < 0.1;
            setShowScrollHint((prev) =>
              prev === shouldShowHint ? prev : shouldShowHint
            );

            const nextStage = stages.findIndex(
              (stage, index) =>
                progress >= stage.startProgress &&
                (progress < stage.endProgress || index === stages.length - 1)
            );
            if (nextStage !== -1) {
              setActiveStageIndex((prev) =>
                prev === nextStage ? prev : nextStage
              );
            }
          },
        });

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      }
    );

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion, totalFrames]);

  const currentStage = stages[activeStageIndex] ?? stages[0];
  const staticFallbackSrc = prefersReducedMotion
    ? getFramePath(totalFrames - 1)
    : getFramePath(0);

  return (
    <section
      ref={sectionRef}
      aria-label="Coffee craftsmanship interactive showcase"
      className={`relative w-full bg-black text-cream ${
        prefersReducedMotion
          ? "h-[100svh] md:h-screen"
          : "h-[220svh] md:h-[300vh]"
      }`}
    >
      {/* Sticky pinned viewport stage */}
      <div className="sticky top-0 flex h-[100svh] md:h-screen w-full flex-col justify-between overflow-hidden bg-black pt-20 pb-6 md:block md:py-0">
        {/* Canvas Stage: Dedicated 16:9 box on mobile (no cropping); full-bleed on desktop */}
        <div className="relative w-full aspect-video max-h-[44svh] shrink-0 md:aspect-auto md:max-h-none md:absolute md:inset-0">
          {/* Static priority fallback image so first paint is never blank */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={staticFallbackSrc}
            alt="Ember & Bean signature coffee cup with latte art and floating roasted coffee ingredients"
            fetchPriority="high"
            className={`pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${
              firstFrameReady ? "opacity-0" : "opacity-100"
            }`}
          />

          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="block h-full w-full"
          />

          {/* Subtle desktop left-side gradient scrim for crisp editorial contrast without dimming the coffee */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute inset-0 bg-gradient-to-r from-black/85 via-black/30 to-transparent lg:w-[58%]"
          />
        </div>

        {/* Bottom seamless transition gradient into obsidian main background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-obsidian via-obsidian/45 to-transparent z-10"
        />

        {/* Editorial Storytelling Overlay (positioned in negative space, never obscuring cup) */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 md:flex md:h-full md:items-center">
          <div className="w-full max-w-lg lg:max-w-xl">
            {/* Stage Progress Indicator */}
            {!prefersReducedMotion ? (
              <div
                aria-hidden="true"
                className="mb-3 md:mb-6 flex items-center gap-3"
              >
                {stages.map((stage, idx) => {
                  const isActive = idx === activeStageIndex;
                  return (
                    <span
                      key={stage.id}
                      className={`h-0.5 transition-all duration-500 ${
                        isActive ? "w-10 bg-caramel" : "w-4 bg-subtle"
                      }`}
                    />
                  );
                })}
                <span className="ml-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
                  0{activeStageIndex + 1} / 0{stages.length}
                </span>
              </div>
            ) : null}

            {/* Non-overlapping animated text stage */}
            <div className="relative min-h-[145px] sm:min-h-[180px] md:min-h-[215px]">
              <div key={currentStage.id} className="animate-hero-stage">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-caramel">
                  {currentStage.eyebrow}
                </p>
                <h1 className="mt-2.5 sm:mt-3 font-serif text-3xl sm:text-5xl lg:text-[3.5rem] font-medium leading-[1.08] tracking-tight text-cream">
                  {currentStage.heading}
                </h1>
                <p className="mt-3 sm:mt-4 text-sm sm:text-base lg:text-lg leading-relaxed text-latte/95 max-w-md">
                  {currentStage.description}
                </p>
                {activeStageIndex === 0 ? (
                  <p className="mt-2 hidden sm:block text-xs sm:text-sm leading-relaxed text-muted max-w-md">
                    {initialSubheading}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-3 sm:gap-4">
              <Button href={primaryCta.href} variant="primary" size="md">
                <span>{primaryCta.label}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <Button href={secondaryCta.href} variant="secondary" size="md">
                {secondaryCta.label}
              </Button>
            </div>
          </div>
        </div>

        {/* Minimal bottom scroll progress hairline */}
        {!prefersReducedMotion ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-subtle/40"
          >
            <span
              ref={progressBarRef}
              style={{ transform: "scaleX(0)" }}
              className="block h-full w-full origin-left bg-caramel/85"
            />
          </div>
        ) : null}

        {/* Scroll Indicator */}
        {!prefersReducedMotion ? (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-5 right-5 sm:bottom-8 sm:right-10 z-20 flex items-center gap-2.5 transition-opacity duration-500 ${
              showScrollHint ? "opacity-90" : "opacity-0"
            }`}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-latte">
              {scrollIndicator}
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-subtle/80 bg-obsidian/70 text-caramel">
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
