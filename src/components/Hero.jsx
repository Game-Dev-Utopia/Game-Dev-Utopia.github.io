"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HERO, SHOWCASE } from "../data/site.js";

function useClock() {
  // null until mounted so server and client render the same markup.
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now ? now.toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour12: false }) : "00:00:00";
}

export default function Hero() {
  const videoRef = useRef(null);
  const barRef = useRef(null);
  const sectionRef = useRef(null);
  const time = useClock();

  // Pause the background film when it's off-screen; drive the HUD progress bar.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(sectionRef.current);
    const onTime = () => {
      if (barRef.current && video.duration) {
        barRef.current.style.transform = `scaleX(${video.currentTime / video.duration})`;
      }
    };
    video.addEventListener("timeupdate", onTime);
    return () => {
      io.disconnect();
      video.removeEventListener("timeupdate", onTime);
    };
  }, []);

  return (
    <section className="hero" id="top" ref={sectionRef}>
      <video
        ref={videoRef}
        className="hero-video"
        src={SHOWCASE.heroVideo}
        poster={SHOWCASE.heroPoster}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-scan" aria-hidden="true" />

      <div className="hero-hud hero-hud-top" aria-hidden="true">
        <span className="hud-rec">
          <i /> REC
        </span>
        <span>GDU://NETWORK</span>
        <span className="hud-right">IST {time}</span>
        <span className="hud-right hud-coords">PUNE · KOTTAYAM</span>
      </div>

      <div className="wrap hero-main">
        <p className="hero-kicker" data-reveal>
          <span className="hero-kicker-bar" />
          {HERO.kicker}
        </p>
        <h1 className="hero-title display">
          <span className="hero-line extrude">
            <span>GameDev</span>
          </span>
          <span className="hero-row">
            <span className="hero-line hero-line-gold">
              <span>Utopia</span>
            </span>
            <span className="hero-sticker">PICT × IIITK</span>
          </span>
        </h1>
        <p className="hero-sub" data-reveal style={{ "--d": "0.15s" }}>
          {HERO.sub}
        </p>
        <div className="hero-ctas" data-reveal style={{ "--d": "0.25s" }}>
          <Link href="/games" className="btn">
            <span className="btn-tri" aria-hidden="true" /> Games
          </Link>
          <Link href="/designs" className="btn btn-ghost">
            Designs
          </Link>
        </div>
      </div>

      <div className="hero-hud hero-hud-bottom">
        <dl className="hero-stats">
          {HERO.stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
        <div className="hero-now">
          <p className="hero-now-label">
            <span className="hud-rec">
              <i />
            </span>
            Now showing - member work
          </p>
          <p className="hero-now-title">{SHOWCASE.title}</p>
          <p className="hero-now-credit">{SHOWCASE.credit}</p>
          <div className="hero-now-bar">
            <span ref={barRef} />
          </div>
        </div>
      </div>
    </section>
  );
}
