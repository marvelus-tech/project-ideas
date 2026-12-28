"use client";

import Image from "next/image";
import { Suspense, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import {
  landingHeroScenes,
  type LandingHeroListener,
  type LandingHeroScene,
} from "@/components/landing-hero-demo-data";

type DemoPhase = "listen" | "track" | "match";

const EASE: [number, number, number, number] = [0.25, 1, 0.35, 1];

const TIMING = {
  listenMs: 2400,
  trackMs: 2600,
  matchMs: 2200,
  bridgeMs: 600,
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
    <Suspense fallback={<LandingHeroMatchVisualFallback />}>
      <LandingHeroMatchVisualWithParams />
    </Suspense>
  );
}

function LandingHeroMatchVisualFallback() {
  const scene = landingHeroScenes[0];
  return (
    <figure className="sync-landing-match-preview" aria-hidden>
      <motion.div className="sync-landing-match-preview__canvas">
        <div
          className="sync-landing-match-preview__glow"
          style={{ background: scene.glowGradient }}
        />
        <div className="sync-landing-match-preview__art-shell sync-landing-match-preview__art-shell--placeholder" />
      </motion.div>
    </figure>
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
  const activeMatch = scene.matches[matchIndex % scene.matches.length] ?? scene.matches[0];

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
                runScene((index + 1) % landingHeroScenes.length);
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
  const artScale = phase === "listen" ? 0.68 : phase === "match" ? 0.88 : 1;

  return (
    <motion.figure
      className="sync-landing-match-preview"
      {...(reduceMotion
        ? {}
        : {
            initial: { opacity: 0, y: 12 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.55, delay: 0.05, ease: EASE },
          })}
    >
      <figcaption className="sr-only">
        Example: fictional listeners discover same-song matches on popular tracks.
      </figcaption>
      <span className="sync-landing-match-preview__tag">Example</span>

      <div className="sync-landing-match-preview__card" data-scene={scene.id}>
        <HeroCanvas
          scene={scene}
          phase={prefersStatic ? "match" : phase}
          artScale={prefersStatic ? 0.88 : artScale}
          playing={scene.playing}
          match={activeMatch}
          reduceMotion={!!reduceMotion}
          staticPair={prefersStatic}
        />
      </div>
    </motion.figure>
  );
}

function HeroCanvas({
  scene,
  phase,
  artScale,
  playing,
  match,
  reduceMotion,
  staticPair,
}: {
  scene: LandingHeroScene;
  phase: DemoPhase;
  artScale: number;
  playing: LandingHeroListener;
  match: LandingHeroListener;
  reduceMotion: boolean;
  staticPair?: boolean;
}) {
  const motionTransition = reduceMotion ? { duration: 0 } : { duration: 0.65, ease: EASE };

  return (
    <div className="sync-landing-match-preview__canvas" aria-live="polite">
      <motion.div
        className="sync-landing-match-preview__glow"
        style={{ background: scene.glowGradient }}
        animate={{ opacity: phase === "track" ? 1 : 0.72 }}
        transition={{ duration: 0.8, ease: EASE }}
        aria-hidden
      />

      <motion.div
        className="sync-landing-match-preview__art-shell"
        animate={{ scale: artScale }}
        transition={motionTransition}
      >
        <Image
          src={scene.coverSrc}
          alt=""
          width={200}
          height={200}
          priority
          className="sync-landing-match-preview__art-hero"
          sizes="(min-width: 1024px) 200px, 160px"
        />
      </motion.div>

      <motion.div
        className="sync-landing-match-preview__meta"
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={motionTransition}
      >
        <p className="sync-landing-match-preview__track-title">{scene.trackTitle}</p>
        <p className="sync-landing-match-preview__track-artist">{scene.artist}</p>
      </motion.div>

      <div className="sync-landing-match-preview__below">
        <AnimatePresence mode="wait" initial={false}>
          {staticPair ? (
            <motion.div
              key="static-match"
              className="sync-landing-match-preview__duo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <PersonColumn person={playing} caption="You listened" />
              <span className="sync-landing-match-preview__duo-mark" aria-hidden />
              <PersonColumn person={match} caption="Same song" emphasis />
            </motion.div>
          ) : phase === "listen" ? (
            <motion.div
              key={`listen-${scene.id}`}
              className="sync-landing-match-preview__solo"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={motionTransition}
            >
              <PersonColumn person={playing} caption="Listening on Spotify" pulse />
            </motion.div>
          ) : phase === "track" ? (
            <motion.p
              key={`track-${scene.id}`}
              className="sync-landing-match-preview__caption"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={motionTransition}
            >
              Same song · last 24 hours
            </motion.p>
          ) : (
            <motion.div
              key={`match-${scene.id}-${match.id}`}
              className="sync-landing-match-preview__duo"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={motionTransition}
            >
              <PersonColumn person={playing} caption="You listened" />
              <span className="sync-landing-match-preview__duo-mark" aria-hidden />
              <PersonColumn person={match} caption="Same song" emphasis />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function PersonColumn({
  person,
  caption,
  emphasis,
  pulse,
}: {
  person: LandingHeroListener;
  caption: string;
  emphasis?: boolean;
  pulse?: boolean;
}) {
  return (
    <div
      className={
        emphasis
          ? "sync-landing-match-preview__person sync-landing-match-preview__person--emphasis"
          : "sync-landing-match-preview__person"
      }
    >
      <span
        className={
          pulse
            ? "sync-landing-match-preview__avatar sync-landing-match-preview__avatar--pulse"
            : "sync-landing-match-preview__avatar"
        }
      >
        <Image
          src={person.avatarSrc}
          alt=""
          fill
          className="sync-landing-match-preview__avatar-img"
          sizes="52px"
        />
      </span>
      <p className="sync-landing-match-preview__person-name">{person.name}</p>
      <p className="sync-landing-match-preview__person-city">{person.city}</p>
      <p className="sync-landing-match-preview__person-caption">{caption}</p>
    </div>
  );
}