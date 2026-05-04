"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";

export default function ComingSoon() {
  const [showBadges, setShowBadges] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; size: number; delay: number; duration: number; opacity: number }[]>([]);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowBadges(true), 800);

    // Generate floating particles
    const pts = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 8,
      duration: Math.random() * 10 + 12,
      opacity: Math.random() * 0.4 + 0.1,
    }));
    setParticles(pts);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouse);
    return () => window.removeEventListener("mousemove", handleMouse);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Clash+Display:wght@400;500;600;700&family=Cabinet+Grotesk:wght@300;400;500;700;800;900&family=Bricolage+Grotesque:wght@300;400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --ink: #0a0a0f;
          --ink-soft: #1c1c2e;
          --surface: #f0ede8;
          --surface-2: #e8e4dd;
          --surface-card: rgba(255,255,255,0.7);
          --violet: #5b4fff;
          --violet-light: #8b7fff;
          --violet-glow: rgba(91,79,255,0.15);
          --amber: #ff9f47;
          --amber-glow: rgba(255,159,71,0.15);
          --rose: #ff5c87;
          --teal: #00d4aa;
          --cream: #faf8f4;
        }

        body { background: var(--surface); }

        .cs-root {
          min-height: 100vh;
          background: var(--cream);
          font-family: 'Cabinet Grotesk', sans-serif;
          color: var(--ink);
          position: relative;
          overflow: hidden;
          cursor: none;
        }

        /* Custom cursor */
        .cs-cursor {
          position: fixed;
          pointer-events: none;
          z-index: 9999;
          mix-blend-mode: multiply;
        }
        .cs-cursor-dot {
          width: 8px; height: 8px;
          background: var(--violet);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          transition: transform 0.1s;
        }
        .cs-cursor-ring {
          width: 40px; height: 40px;
          border: 1.5px solid rgba(91,79,255,0.4);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          transition: transform 0.15s ease, width 0.2s, height 0.2s;
          position: absolute;
          top: 0; left: 0;
        }

        /* Layered background */
        .cs-bg-noise {
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
          opacity: 0.6;
        }

        .cs-bg-grid {
          position: fixed; inset: 0; pointer-events: none; z-index: 0;
          background-image:
            linear-gradient(rgba(91,79,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(91,79,255,0.04) 1px, transparent 1px);
          background-size: 60px 60px;
        }

        .cs-bg-orb {
          position: fixed; border-radius: 50%; pointer-events: none; z-index: 0;
          filter: blur(80px);
        }
        .cs-orb-1 {
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(91,79,255,0.12) 0%, transparent 70%);
          top: -200px; right: -100px;
          animation: orbFloat1 20s ease-in-out infinite alternate;
        }
        .cs-orb-2 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(255,159,71,0.1) 0%, transparent 70%);
          bottom: -150px; left: -100px;
          animation: orbFloat2 25s ease-in-out infinite alternate;
        }
        .cs-orb-3 {
          width: 350px; height: 350px;
          background: radial-gradient(circle, rgba(0,212,170,0.08) 0%, transparent 70%);
          top: 40%; left: 30%;
          animation: orbFloat1 18s ease-in-out 5s infinite alternate;
        }
        @keyframes orbFloat1 {
          from { transform: translate(0, 0) scale(1); }
          to   { transform: translate(40px, 30px) scale(1.1); }
        }
        @keyframes orbFloat2 {
          from { transform: translate(0, 0) scale(1); }
          to   { transform: translate(-30px, -40px) scale(1.08); }
        }

        /* Particles */
        .cs-particle {
          position: fixed; border-radius: 50%;
          background: var(--violet);
          pointer-events: none; z-index: 0;
          animation: particleDrift linear infinite;
        }
        @keyframes particleDrift {
          0%   { transform: translateY(100vh) rotate(0deg); opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { transform: translateY(-20vh) rotate(720deg); opacity: 0; }
        }

        /* Diagonal stripe accent */
        .cs-stripe {
          position: fixed; pointer-events: none; z-index: 0;
          width: 2px; background: linear-gradient(to bottom, transparent, rgba(91,79,255,0.15), transparent);
          animation: stripeSlide 8s ease-in-out infinite alternate;
        }
        .cs-stripe-1 { height: 40%; top: 30%; left: 15%; animation-delay: 0s; }
        .cs-stripe-2 { height: 30%; top: 20%; right: 20%; animation-delay: 3s; }
        .cs-stripe-3 { height: 50%; top: 10%; left: 50%; animation-delay: 6s; }
        @keyframes stripeSlide {
          from { opacity: 0.3; transform: scaleY(0.8); }
          to   { opacity: 0.7; transform: scaleY(1.1); }
        }

        /* Navbar */
        .cs-navbar {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 2.5rem; height: 68px;
          background: rgba(250,248,244,0.85);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(91,79,255,0.1);
          animation: navDrop 0.8s cubic-bezier(0.16,1,0.3,1) both;
        }
        @keyframes navDrop {
          from { transform: translateY(-100%); opacity: 0; }
          to   { transform: translateY(0); opacity: 1; }
        }
        .cs-nav-brand { display: flex; align-items: center; gap: 12px; text-decoration: none; }
        .cs-nav-mark {
          width: 38px; height: 38px;
          background: var(--ink);
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          position: relative; overflow: hidden;
        }
        .cs-nav-mark::after {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(91,79,255,0.6) 0%, transparent 60%);
          border-radius: inherit;
        }
        .cs-nav-name {
          font-family: 'Clash Display', sans-serif;
          font-size: 17px; font-weight: 600;
          color: var(--ink); letter-spacing: -0.02em;
        }
        .cs-nav-pill {
          font-size: 9px; font-weight: 700;
          letter-spacing: 0.14em; text-transform: uppercase;
          color: var(--violet);
          background: var(--violet-glow);
          border: 1px solid rgba(91,79,255,0.2);
          padding: 4px 10px; border-radius: 100px;
        }
        .cs-nav-right { display: flex; align-items: center; gap: 16px; }
        .cs-nav-signin {
          display: inline-flex; align-items: center; gap: 8px;
          background: var(--ink);
          color: #fff;
          font-family: 'Cabinet Grotesk', sans-serif;
          font-size: 12px; font-weight: 700;
          letter-spacing: 0.05em;
          padding: 10px 22px;
          border-radius: 100px;
          text-decoration: none; border: none; cursor: none;
          position: relative; overflow: hidden;
          transition: transform 0.2s, background 0.2s;
        }
        .cs-nav-signin::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(135deg, var(--violet), var(--rose));
          opacity: 0;
          transition: opacity 0.3s;
        }
        .cs-nav-signin:hover::before { opacity: 1; }
        .cs-nav-signin:hover { transform: translateY(-1px); }
        .cs-nav-signin span { position: relative; z-index: 1; }

        /* Hero */
        .cs-hero {
          position: relative; z-index: 10;
          min-height: 100vh;
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          padding: 100px 2rem 4rem;
          text-align: center;
        }

        /* Status tag */
        .cs-tag {
          display: inline-flex; align-items: center; gap: 10px;
          background: var(--ink);
          border-radius: 100px;
          padding: 8px 20px 8px 8px;
          margin-bottom: 3rem;
          animation: fadeRise 1s cubic-bezier(0.16,1,0.3,1) 0.2s both;
        }
        .cs-tag-badge {
          background: linear-gradient(135deg, var(--violet), var(--rose));
          border-radius: 100px; padding: 4px 12px;
          font-size: 9px; font-weight: 800; letter-spacing: 0.14em;
          text-transform: uppercase; color: #fff;
        }
        .cs-tag-text { font-size: 12px; color: rgba(255,255,255,0.7); font-weight: 400; letter-spacing: 0.03em; }

        /* Logo block */
        .cs-logo-block {
          display: flex; align-items: center; gap: 20px;
          margin-bottom: 2rem;
          animation: fadeRise 1s cubic-bezier(0.16,1,0.3,1) 0.35s both;
        }
        .cs-logo-mark {
          width: 80px; height: 80px;
          background: var(--ink);
          border-radius: 22px;
          display: flex; align-items: center; justify-content: center;
          position: relative; overflow: hidden;
          box-shadow: 0 20px 60px rgba(10,10,15,0.2), 0 0 0 1px rgba(91,79,255,0.3);
        }
        .cs-logo-mark::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(91,79,255,0.5) 0%, rgba(255,92,135,0.3) 100%);
        }
        .cs-logo-mark::after {
          content: '';
          position: absolute; top: -50%; left: -50%;
          width: 200%; height: 200%;
          background: conic-gradient(from 0deg, transparent 0%, rgba(255,255,255,0.05) 25%, transparent 50%);
          animation: logoSpin 8s linear infinite;
        }
        @keyframes logoSpin { to { transform: rotate(360deg); } }
        .cs-logo-text { text-align: left; }
        .cs-logo-name {
          font-family: 'Clash Display', sans-serif;
          font-size: 36px; font-weight: 700;
          color: var(--ink); letter-spacing: -0.03em; line-height: 1;
        }
        .cs-logo-sub {
          font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase;
          color: var(--violet); margin-top: 6px; font-weight: 500;
        }

        /* Main headline */
        .cs-headline {
          margin-bottom: 2rem;
          animation: fadeRise 1s cubic-bezier(0.16,1,0.3,1) 0.45s both;
          position: relative;
        }
        .cs-h1 {
          font-family: 'Clash Display', sans-serif;
          font-size: clamp(52px, 8vw, 96px);
          font-weight: 700; line-height: 0.95;
          letter-spacing: -0.04em;
          color: var(--ink);
        }
        .cs-h1-line2 {
          display: block; position: relative;
          background: linear-gradient(135deg, var(--violet) 0%, var(--rose) 50%, var(--amber) 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
          background-size: 200% 200%;
          animation: gradShift 4s ease-in-out infinite alternate;
        }
        @keyframes gradShift {
          from { background-position: 0% 0%; }
          to   { background-position: 100% 100%; }
        }
        .cs-h1-line2::before {
          content: attr(data-text);
          position: absolute; inset: 0;
          background: linear-gradient(135deg, var(--violet) 0%, var(--rose) 50%, var(--amber) 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
          filter: blur(20px);
          opacity: 0.4;
          animation: gradShift 4s ease-in-out infinite alternate;
        }

        /* Description */
        .cs-desc {
          font-size: 16px; line-height: 1.8;
          color: rgba(10,10,15,0.55); font-weight: 400;
          max-width: 460px; margin-bottom: 3.5rem;
          animation: fadeRise 1s cubic-bezier(0.16,1,0.3,1) 0.55s both;
          font-family: 'Bricolage Grotesque', sans-serif;
        }

        /* CTA row */
        .cs-cta-row {
          display: flex; align-items: center; gap: 16px;
          margin-bottom: 5rem;
          animation: fadeRise 1s cubic-bezier(0.16,1,0.3,1) 0.65s both;
        }
        .cs-btn-primary {
          display: inline-flex; align-items: center; gap: 10px;
          background: var(--ink);
          color: #fff;
          font-family: 'Cabinet Grotesk', sans-serif;
          font-size: 13px; font-weight: 700;
          letter-spacing: 0.06em; text-transform: uppercase;
          padding: 16px 32px;
          border-radius: 100px;
          text-decoration: none; border: none; cursor: none;
          position: relative; overflow: hidden;
          transition: transform 0.2s;
          box-shadow: 0 8px 30px rgba(10,10,15,0.25);
        }
        .cs-btn-primary::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(135deg, var(--violet), var(--rose));
          opacity: 0; transition: opacity 0.3s;
        }
        .cs-btn-primary:hover::before { opacity: 1; }
        .cs-btn-primary:hover { transform: translateY(-2px) scale(1.02); }
        .cs-btn-primary span { position: relative; z-index: 1; }
        .cs-btn-primary .cs-btn-arrow {
          width: 20px; height: 20px; border-radius: 50%;
          background: rgba(255,255,255,0.2);
          display: flex; align-items: center; justify-content: center;
          position: relative; z-index: 1;
          transition: transform 0.2s;
        }
        .cs-btn-primary:hover .cs-btn-arrow { transform: translateX(3px) translateY(-3px); }

        .cs-btn-ghost {
          display: inline-flex; align-items: center; gap: 8px;
          background: transparent;
          color: var(--ink);
          font-family: 'Cabinet Grotesk', sans-serif;
          font-size: 13px; font-weight: 600;
          letter-spacing: 0.04em;
          padding: 15px 28px;
          border-radius: 100px;
          border: 1.5px solid rgba(10,10,15,0.15);
          text-decoration: none; cursor: none;
          transition: all 0.2s;
        }
        .cs-btn-ghost:hover {
          background: var(--ink); color: #fff;
          border-color: var(--ink);
          transform: translateY(-2px);
        }

        /* Social proof avatars */
        .cs-social-proof {
          display: flex; align-items: center; gap: 14px;
          animation: fadeRise 1s cubic-bezier(0.16,1,0.3,1) 0.75s both;
          margin-bottom: 5rem;
        }
        .cs-avatars { display: flex; }
        .cs-avatar {
          width: 36px; height: 36px; border-radius: 50%;
          border: 2.5px solid var(--cream);
          margin-left: -10px; font-size: 12px; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          color: #fff; font-family: 'Cabinet Grotesk', sans-serif;
        }
        .cs-avatar:first-child { margin-left: 0; }
        .av1 { background: linear-gradient(135deg, var(--violet), var(--violet-light)); }
        .av2 { background: linear-gradient(135deg, var(--rose), var(--amber)); }
        .av3 { background: linear-gradient(135deg, var(--teal), #00a8ff); }
        .av4 { background: linear-gradient(135deg, var(--amber), var(--rose)); }
        .av5 { background: linear-gradient(135deg, #7c3aed, var(--rose)); }
        .cs-proof-text { font-size: 13px; color: rgba(10,10,15,0.55); line-height: 1.4; }
        .cs-proof-text strong { color: var(--ink); font-weight: 700; }

        /* Feature cards row */
        .cs-cards {
          display: flex; gap: 16px; margin-bottom: 2rem;
          animation: fadeRise 1s cubic-bezier(0.16,1,0.3,1) 0.85s both;
          flex-wrap: wrap; justify-content: center;
        }
        .cs-card {
          background: var(--surface-card);
          border: 1px solid rgba(91,79,255,0.1);
          border-radius: 20px;
          padding: 20px 24px;
          display: flex; align-items: center; gap: 14px;
          backdrop-filter: blur(12px);
          box-shadow: 0 4px 20px rgba(10,10,15,0.06), inset 0 1px 0 rgba(255,255,255,0.8);
          transition: all 0.3s cubic-bezier(0.16,1,0.3,1);
          cursor: default;
          min-width: 160px;
        }
        .cs-card:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 12px 40px rgba(91,79,255,0.15), inset 0 1px 0 rgba(255,255,255,0.9);
          border-color: rgba(91,79,255,0.25);
        }
        .cs-card-icon {
          width: 40px; height: 40px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .ci-violet { background: var(--violet-glow); }
        .ci-amber  { background: var(--amber-glow); }
        .ci-teal   { background: rgba(0,212,170,0.12); }
        .ci-rose   { background: rgba(255,92,135,0.12); }
        .cs-card-label { font-size: 12px; font-weight: 700; color: var(--ink); letter-spacing: -0.01em; }
        .cs-card-sub { font-size: 10px; color: rgba(10,10,15,0.45); margin-top: 2px; font-weight: 400; }

        /* Floating badges */
        .cs-float {
          position: fixed;
          background: var(--surface-card);
          border: 1px solid rgba(91,79,255,0.12);
          border-radius: 20px;
          padding: 16px 22px;
          backdrop-filter: blur(20px);
          box-shadow: 0 8px 40px rgba(10,10,15,0.1), inset 0 1px 0 rgba(255,255,255,0.9);
          display: flex; align-items: center; gap: 14px;
          pointer-events: none;
          opacity: 0; transform: translateY(12px);
          transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.16,1,0.3,1);
          z-index: 5;
        }
        .cs-float.visible { opacity: 1; transform: translateY(0); }
        .cs-float-1 {
          top: 18%; right: 5%;
          animation: floatA 7s ease-in-out infinite alternate;
        }
        .cs-float-2 {
          bottom: 22%; left: 4%;
          animation: floatB 8s ease-in-out infinite alternate;
        }
        .cs-float-3 {
          top: 55%; right: 4%;
          animation: floatA 6s ease-in-out 2s infinite alternate;
        }
        @keyframes floatA { from { transform: translateY(0); } to { transform: translateY(-16px); } }
        @keyframes floatB { from { transform: translateY(-16px); } to { transform: translateY(0); } }
        .cs-float-icon {
          width: 42px; height: 42px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
        }
        .cs-float-label { font-family: 'Clash Display', sans-serif; font-size: 14px; font-weight: 600; color: var(--ink); }
        .cs-float-sub { font-size: 11px; color: rgba(10,10,15,0.45); margin-top: 2px; }

        /* Live dot */
        .cs-live-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: #22c55e;
          box-shadow: 0 0 0 3px rgba(34,197,94,0.2);
          animation: livePulse 2s ease-in-out infinite;
          flex-shrink: 0;
        }
        @keyframes livePulse {
          0%,100% { box-shadow: 0 0 0 3px rgba(34,197,94,0.2); }
          50%      { box-shadow: 0 0 0 7px rgba(34,197,94,0); }
        }

        /* Corner decorations */
        .cs-corner {
          position: fixed; pointer-events: none; z-index: 1;
          width: 120px; height: 120px;
        }
        .cs-corner-tl { top: 0; left: 0; border-top: 1.5px solid rgba(91,79,255,0.2); border-left: 1.5px solid rgba(91,79,255,0.2); border-radius: 0 0 20px 0; }
        .cs-corner-br { bottom: 0; right: 0; border-bottom: 1.5px solid rgba(91,79,255,0.2); border-right: 1.5px solid rgba(91,79,255,0.2); border-radius: 20px 0 0 0; }

        /* Progress bar */
        .cs-progress-wrap {
          width: 100%; max-width: 360px; margin-bottom: 1rem;
          animation: fadeRise 1s cubic-bezier(0.16,1,0.3,1) 0.9s both;
        }
        .cs-progress-label {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 10px;
        }
        .cs-progress-label span { font-size: 11px; color: rgba(10,10,15,0.45); letter-spacing: 0.05em; text-transform: uppercase; }
        .cs-progress-label strong { font-size: 13px; color: var(--violet); font-weight: 700; }
        .cs-progress-track {
          height: 4px; background: rgba(10,10,15,0.08); border-radius: 100px; overflow: hidden;
        }
        .cs-progress-fill {
          height: 100%; width: 0%;
          background: linear-gradient(90deg, var(--violet), var(--rose), var(--amber));
          border-radius: 100px;
          animation: progressFill 2s cubic-bezier(0.16,1,0.3,1) 1.2s forwards;
        }
        @keyframes progressFill { to { width: 72%; } }

        /* Footer */
        .cs-footer {
          display: flex; flex-direction: column; align-items: center; gap: 10px;
          animation: fadeRise 1s cubic-bezier(0.16,1,0.3,1) 1s both;
          padding-top: 2rem;
        }
        .cs-footer-divider {
          width: 1px; height: 40px;
          background: linear-gradient(to bottom, transparent, rgba(10,10,15,0.15), transparent);
          margin-bottom: 6px;
        }
        .cs-footer-copy { font-size: 11px; color: rgba(10,10,15,0.35); letter-spacing: 0.1em; text-transform: uppercase; }
        .cs-footer-links { display: flex; gap: 24px; margin-top: 6px; }
        .cs-footer-links a {
          font-size: 11px; color: rgba(10,10,15,0.35); text-decoration: none;
          letter-spacing: 0.08em; text-transform: uppercase;
          transition: color 0.2s;
          cursor: none;
        }
        .cs-footer-links a:hover { color: var(--violet); }

        @keyframes fadeRise {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Diagonal ribbon */
        .cs-ribbon {
          position: fixed; bottom: 40px; right: -60px;
          background: var(--ink); color: #fff;
          font-family: 'Cabinet Grotesk', sans-serif;
          font-size: 10px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase;
          padding: 8px 80px;
          transform: rotate(-45deg);
          z-index: 20; pointer-events: none;
          opacity: 0.9;
        }
        .cs-ribbon span { position: relative; z-index: 1; }
        .cs-ribbon::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(90deg, var(--violet), var(--rose));
        }
      `}</style>

      {/* Custom cursor */}
      <div
        className="cs-cursor"
        style={{ left: mousePos.x, top: mousePos.y }}
      >
        <div className="cs-cursor-ring" />
        <div className="cs-cursor-dot" />
      </div>

      <div className="cs-root">
        {/* Background layers */}
        <div className="cs-bg-noise" />
        <div className="cs-bg-grid" />
        <div className="cs-bg-orb cs-orb-1" />
        <div className="cs-bg-orb cs-orb-2" />
        <div className="cs-bg-orb cs-orb-3" />

        {/* Decorative stripes */}
        <div className="cs-stripe cs-stripe-1" />
        <div className="cs-stripe cs-stripe-2" />
        <div className="cs-stripe cs-stripe-3" />

        {/* Floating particles */}
        {particles.map((p) => (
          <div
            key={p.id}
            className="cs-particle"
            style={{
              left: `${p.x}%`,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              background: p.id % 3 === 0 ? "var(--violet)" : p.id % 3 === 1 ? "var(--rose)" : "var(--amber)",
            }}
          />
        ))}

        {/* Corner decorations */}
        <div className="cs-corner cs-corner-tl" />
        <div className="cs-corner cs-corner-br" />

        {/* Ribbon */}
        <div className="cs-ribbon"><span>Coming Soon</span></div>

        {/* Navbar */}
        <nav className="cs-navbar">
          <Link href="/" className="cs-nav-brand">
            <div className="cs-nav-mark">
              <svg width="22" height="22" viewBox="0 0 36 36" fill="none" style={{ position: "relative", zIndex: 1 }}>
                <rect x="4" y="4" width="12" height="12" rx="3" fill="white" opacity="0.95" />
                <rect x="20" y="4" width="12" height="12" rx="3" fill="white" opacity="0.5" />
                <rect x="4" y="20" width="12" height="12" rx="3" fill="white" opacity="0.5" />
                <rect x="20" y="20" width="12" height="12" rx="3" fill="white" opacity="0.95" />
              </svg>
            </div>
            <span className="cs-nav-name">IAP HRM</span>
          </Link>
          <div className="cs-nav-right">
            <div className="cs-nav-pill">In Development</div>
            <Link href="/signin" className="cs-nav-signin">
              <span>Sign In</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ position: "relative", zIndex: 1 }}>
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </nav>

        {/* Floating badges */}
        <div className={`cs-float cs-float-1 ${showBadges ? "visible" : ""}`}>
          <div className="cs-float-icon" style={{ background: "rgba(91,79,255,0.1)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5b4fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <div className="cs-float-label">240+ Teams</div>
            <div className="cs-float-sub">on the waitlist</div>
          </div>
        </div>

        <div className={`cs-float cs-float-2 ${showBadges ? "visible" : ""}`} style={{ transitionDelay: "0.2s" }}>
          <div className="cs-live-dot" />
          <div>
            <div className="cs-float-label">Building Live</div>
            <div className="cs-float-sub">72% complete</div>
          </div>
        </div>

        <div className={`cs-float cs-float-3 ${showBadges ? "visible" : ""}`} style={{ transitionDelay: "0.4s" }}>
          <div className="cs-float-icon" style={{ background: "rgba(0,212,170,0.12)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#00d4aa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div>
            <div className="cs-float-label">Enterprise Grade</div>
            <div className="cs-float-sub">99.9% uptime SLA</div>
          </div>
        </div>

        {/* Main hero */}
        <main className="cs-hero" ref={heroRef}>
          {/* Status tag */}
          <div className="cs-tag">
            <span className="cs-tag-badge">New</span>
            <span className="cs-tag-text">Something extraordinary is being built</span>
          </div>

          {/* Logo */}
          <div className="cs-logo-block">
            <div className="cs-logo-mark">
              <svg width="44" height="44" viewBox="0 0 36 36" fill="none" style={{ position: "relative", zIndex: 1 }}>
                <rect x="4" y="4" width="12" height="12" rx="3" fill="white" opacity="0.95" />
                <rect x="20" y="4" width="12" height="12" rx="3" fill="white" opacity="0.5" />
                <rect x="4" y="20" width="12" height="12" rx="3" fill="white" opacity="0.5" />
                <rect x="20" y="20" width="12" height="12" rx="3" fill="white" opacity="0.95" />
              </svg>
            </div>
            <div className="cs-logo-text">
              <div className="cs-logo-name">IAP HRM</div>
              <div className="cs-logo-sub">Human Resource Management</div>
            </div>
          </div>

          {/* Headline */}
          <div className="cs-headline">
            <h1 className="cs-h1">
              The future of
              <span className="cs-h1-line2" data-text="HR is here">HR is here</span>
            </h1>
          </div>

          {/* Description */}
          <p className="cs-desc">
            A next-generation platform designed to streamline your workforce,
            elevate employee experience, and unlock organizational excellence.
          </p>

          {/* CTA */}
          <div className="cs-cta-row">
            <Link href="/signin" className="cs-btn-primary">
              <span>Sign In</span>
              <div className="cs-btn-arrow">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
            <a href="#" className="cs-btn-ghost">
              Learn More
            </a>
          </div>

    
       

    
          {/* Feature cards */}
          <div className="cs-cards">
            {[
              { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5b4fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>, cls: "ci-violet", label: "Employee Lifecycle", sub: "End-to-end HR" },
              { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ff9f47" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>, cls: "ci-amber", label: "Live Analytics", sub: "Real-time insights" },
              { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00d4aa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>, cls: "ci-teal", label: "Leave Management", sub: "Smart scheduling" },
              { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ff5c87" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>, cls: "ci-rose", label: "Payroll Integration", sub: "Automated payroll" },
            ].map((c) => (
              <div key={c.label} className="cs-card">
                <div className={`cs-card-icon ${c.cls}`}>{c.icon}</div>
                <div>
                  <div className="cs-card-label">{c.label}</div>
                  <div className="cs-card-sub">{c.sub}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <footer className="cs-footer">
            <div className="cs-footer-divider" />
            <p className="cs-footer-copy">&copy; 2026 IAP HRM &nbsp;&middot;&nbsp; All rights reserved</p>
            <div className="cs-footer-links">
              <a href="#">Privacy</a>
              <a href="#">Contact</a>
            </div>
          </footer>
        </main>
      </div>
    </>
  );
}