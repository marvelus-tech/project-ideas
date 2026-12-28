"use client";

import Image from "next/image";
import { Suspense, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import {
  LANDING_HERO_ATTRIBUTION,
  landingHeroScenes,
  type LandingHeroListener,
  type LandingHeroScene,
} from "@/components/landing-hero-demo-data";

type DemoPhase = "listen" | "track" | "match";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TIMING = {
  listenMs: 2200,
  trackMs: 2400,
  matchMs: 2000,
  bridgeMs: 700,
} as const;

function parseMarketingFrame(params: URLSearchParams | null): {
  frozen: boolean;
  sceneIndex: number;
  phase: DemoPhase;
  matchIndex: number;
} {
  const frame = params?.get("marketingHeroFrame")?.toLowerCase();
  const sceneRaw = params?.get("marketingHeroScene");
  const matchRaw = params?.get("marketingHeroMatch");

  if (!frame) {
    return { frozen: false, sceneIndex: 0, phase: "listen", matchIndex: 0 };
  }

  const sceneIndex = Math.min(
    landingHeroScenes.length - 1,
    Math.max(0, Number.parseInt(sceneRaw ?? "0", 10) || 0),
  );
  const matchIndex = Math.max(0, Number.parseInt(matchRaw ?? "0", 10) || 0);

  let phase: DemoPhase = "listen";
  if (frame === "track") phase = "track";
  else if (frame === "match") phase = "match";

  return { frozen: true, sceneIndex, phase, matchIndex };
}

export function LandingHeroMatchVisual() {
  return (
    <Suspense fallback={<LandingHeroMatchVisualInner frozenSnapshot={null} />}>
      <LandingHeroMatchVisualWithParams />
    </Suspense>
  );
}

function LandingHeroMatchVisualWithParams() {
  const params = useSearchParams();
  const frozenSnapshot = useMemo(() => parseMarketingFrame(params), [params]);
  return <LandingHeroMatchVisualInner frozenSnapshot={frozenSnapshot} />;
}

function LandingHeroMatchVisualInner({
  frozenSnapshot,
}: {
  frozenSnapshot: ReturnType<typeof parseMarketingFrame> | null;
}) {
  const reduceMotion = useReducedMotion();
  const frozen = frozenSnapshot?.frozen ?? false;

  const [sceneIndex, setSceneIndex] = useState(frozenSnapshot?.sceneIndex ?? 0);
  const [phase, setPhase] = useState<DemoPhase>(
    reduceMotion || frozen ? (frozenSnapshot?.phase ?? "track") : "listen",
  );
  const [matchIndex, setMatchIndex] = useState(frozenSnapshot?.matchIndex ?? 0);

  const scene = landingHeroScenes[sceneIndex] ?? landingHeroScenes[0];
  const activeMatch = scene.matches[matchIndex % scene.matches.length];

  useEffect(() => {
    if (!frozenSnapshot?.frozen) return;
    setSceneIndex(frozenSnapshot.sceneIndex);
    setPhase(frozenSnapshot.phase);
    setMatchIndex(frozenSnapshot.matchIndex);
  }, [frozenSnapshot]);

  useEffect(() => {
    if (frozen || reduceMotion) return;

    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout>;

    const schedule = (ms: number, fn: () => void) => {
      timeout = setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
    };

    const runScene = (index: number) => {
      const current = landingHeroScenes[index] ?? landingHeroScenes[0];
      setSceneIndex(index);
      setPhase("listen");
      setMatchIndex(0);

      schedule(TIMING.listenMs, () => {
        setPhase("track");
        schedule(TIMING.trackMs, () => {
          setPhase("match");
          let m = 0;
          const cycleMatch = () => {
            setMatchIndex(m);
            m += 1;
            if (m < current.matches.length) {
              schedule(TIMING.matchMs, cycleMatch);
            } else {
              schedule(TIMING.bridgeMs, () => {
                const next = (index + 1) % landingHeroScenes.length;
                runScene(next);
              });
            }
          };
          cycleMatch();
        });
      });
    };

    runScene(0);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [frozen, reduceMotion]);

  const prefersStatic = !!reduceMotion && !frozen;

  return (
    <motion.figure
      className="sync-landing-match-preview"
      {...(reduceMotion
        ? {}
        : {
            initial: { opacity: 0, y: 10 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.5, delay: 0.06, ease: EASE_OUT },
          })}
    >
      <figcaption className="sr-only">
        Animated example: fictional listeners on popular tracks discover same-song matches in
        Syncdify.
      </figcaption>
      <span className="sync-landing-match-preview__tag">Live example</span>

      <div className="sync-landing-match-preview__card">
        <div className="sync-landing-match-preview__stage" aria-live="polite">
          {prefersStatic ? (
            <TrackStage scene={scene} emphasize />
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              {phase === "listen" ? (
                <ListeningStage key={`listen-${scene.id}`} listener={scene.playing} />
              ) : phase === "match" ? (
                <MatchStage
                  key={`match-${scene.id}-${matchIndex}`}
                  scene={scene}
                  match={activeMatch}
                  player={scene.playing}
                />
              ) : (
                <TrackStage key={`track-${scene.id}`} scene={scene} emphasize />
              )}
            </AnimatePresence>
          )}
        </div>

        {prefersStatic ? (
          <ul className="sync-landing-match-preview__listeners">
            {scene.matches.slice(0, 2).map((match) => (
              <ListenerRow key={match.avatarSeed} listener={match} />
            ))}
          </ul>
        ) : null}
      </div>

      <p className="sync-landing-match-preview__fine">
        {LANDING_HERO_ATTRIBUTION.disclaimer} {scene.coverAttribution}{" "}
        {LANDING_HERO_ATTRIBUTION.avatars}
      </p>
    </motion.figure>
  );
}

function transition(reduce: boolean) {
  return reduce
    ? { duration: 0 }
    : { duration: 0.55, ease: EASE_OUT };
}

function ListeningStage({ listener }: { listener: LandingHeroListener }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="sync-landing-match-preview__phase sync-landing-match-preview__phase--listen"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={transition(!!reduceMotion)}
    >
      <p className="sync-landing-match-preview__phase-label">Someone is listening</p>
      <div className="sync-landing-match-preview__listen-row">
        <Avatar listener={listener} size="lg" pulse />
        <div className="min-w-0">
          <p className="truncate text-[0.9375rem] font-medium text-[var(--text-primary)]">
            {listener.name}
          </p>
          <p className="text-xs text-[var(--text-muted)]">{listener.city}</p>
          <p className="sync-landing-match-preview__now-playing mt-2">
            <span className="sync-landing-match-preview__eq" aria-hidden>
              <span />
              <span />
              <span />
            </span>
            Now playing on Spotify
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function TrackStage({ scene, emphasize }: { scene: LandingHeroScene; emphasize: boolean }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="sync-landing-match-preview__phase"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.99 }}
      transition={transition(!!reduceMotion)}
    >
      <p className="sync-landing-match-preview__phase-label">
        {emphasize ? "Same song, last 24 hours" : "Shared listen"}
      </p>
      <div className="sync-landing-match-preview__track sync-landing-match-preview__track--hero">
        <CoverArt src={scene.coverSrc} title={`${scene.trackTitle} cover`} large />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[1rem] font-medium tracking-tight text-[var(--text-primary)]">
            {scene.trackTitle}
          </p>
          <p className="truncate text-sm text-[var(--text-muted)]">{scene.artist}</p>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            We found people on this track
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function MatchStage({
  scene,
  match,
  player,
}: {
  scene: LandingHeroScene;
  match: LandingHeroListener;
  player: LandingHeroListener;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="sync-landing-match-preview__phase sync-landing-match-preview__phase--match"
      initial={{ opacity: 0, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={transition(!!reduceMotion)}
    >
      <p className="sync-landing-match-preview__phase-label">Match</p>
      <div className="sync-landing-match-preview__track sync-landing-match-preview__track--compact">
        <CoverArt src={scene.coverSrc} title={`${scene.trackTitle} cover`} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.875rem] font-medium text-[var(--text-primary)]">
            {scene.trackTitle}
          </p>
          <p className="truncate text-xs text-[var(--text-muted)]">{scene.artist}</p>
        </div>
      </div>

      <motion.div
        className="sync-landing-match-preview__match-pair"
        layout={!reduceMotion}
        transition={transition(!!reduceMotion)}
      >
        <MatchPerson listener={player} caption="You listened" />
        <span className="sync-landing-match-preview__match-link" aria-hidden>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M7 10h6M11 7l3 3-3 3"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <MatchPerson listener={match} caption="Same song" highlight />
      </motion.div>
    </motion.div>
  );
}

function MatchPerson({
  listener,
  caption,
  highlight,
}: {
  listener: LandingHeroListener;
  caption: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "sync-landing-match-preview__match-person sync-landing-match-preview__match-person--hi"
          : "sync-landing-match-preview__match-person"
      }
    >
      <Avatar listener={listener} size="md" />
      <p className="mt-2 truncate text-[0.8125rem] text-[var(--text-primary)]">{listener.name}</p>
      <p className="text-xs text-[var(--text-muted)]">{listener.city}</p>
      <p className="mt-1 text-[0.6875rem] uppercase tracking-wide text-[var(--text-muted)]">
        {caption}
      </p>
    </div>
  );
}

function ListenerRow({ listener }: { listener: LandingHeroListener }) {
  return (
    <li className="sync-landing-match-preview__listener">
      <Avatar listener={listener} size="sm" />
      <span className="min-w-0">
        <span className="block truncate text-[0.8125rem] text-[var(--text-primary)]">
          {listener.name}
        </span>
        <span className="block text-xs text-[var(--text-muted)]">{listener.city}</span>
      </span>
    </li>
  );
}

function Avatar({
  listener,
  size,
  pulse,
}: {
  listener: LandingHeroListener;
  size: "sm" | "md" | "lg";
  pulse?: boolean;
}) {
  const dim = size === "lg" ? 56 : size === "md" ? 44 : 36;
  return (
    <span
      className={
        pulse
          ? "sync-landing-match-preview__avatar-wrap sync-landing-match-preview__avatar-wrap--pulse"
          : "sync-landing-match-preview__avatar-wrap"
      }
      style={{ width: dim, height: dim }}
    >
      <Image
        src={listener.avatarSrc}
        alt=""
        fill
        className="sync-landing-match-preview__avatar-img"
        sizes={`${dim}px`}
      />
    </span>
  );
}

function CoverArt({ src, title, large }: { src: string; title: string; large?: boolean }) {
  const dim = large ? 80 : 60;
  return (
    <Image
      src={src}
      alt={title}
      width={dim}
      height={dim}
      className={
        large
          ? "sync-landing-match-preview__art sync-landing-match-preview__art--lg"
          : "sync-landing-match-preview__art"
      }
      sizes={`${dim}px`}
    />
  );
}