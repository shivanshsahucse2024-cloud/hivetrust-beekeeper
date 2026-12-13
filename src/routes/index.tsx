
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  AudioLines,
  Flower2,
  Hexagon,
  HeartPulse,
  Leaf,
  Layers3,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HiveTrust — Where Every Drop Tells a Story" },
      {
        name: "description",
        content: "Discover HiveTrust — a smarter way to care for colonies, manage apiaries and trace every honey harvest.",
      },
    ],
  }),
  component: WelcomePage,
});

function WelcomePage() {
  return (
    <main className="hive-welcome relative min-h-screen overflow-hidden bg-[#071b12] text-white">
      <style>{`
        @keyframes heroZoom {
          from { transform: scale(1.08); }
          to { transform: scale(1.16); }
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(32px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes revealLine {
          from { opacity: 0; transform: translateY(45px); filter: blur(8px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }

        @keyframes floatCard {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 20px rgba(242,198,109,.18); }
          50% { box-shadow: 0 0 38px rgba(242,198,109,.38); }
        }

        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }

        .hero-image {
          animation: heroZoom 24s ease-in-out infinite alternate;
        }

        .enter-down { animation: fadeDown 1s ease-out both; }
        .enter-up { animation: fadeUp 1s ease-out both; }
        .line-one { animation: revealLine 1s .25s cubic-bezier(.2,.7,.2,1) both; }
        .line-two { animation: revealLine 1s .5s cubic-bezier(.2,.7,.2,1) both; }
        .line-three { animation: revealLine 1s .75s cubic-bezier(.2,.7,.2,1) both; }
        .line-four { animation: revealLine 1s 1s cubic-bezier(.2,.7,.2,1) both; }
        .feature-one { animation: fadeUp .9s 1.1s both, floatCard 5s 2s ease-in-out infinite; }
        .feature-two { animation: fadeUp .9s 1.35s both, floatCard 5s 2.5s ease-in-out infinite; }
        .feature-three { animation: fadeUp .9s 1.6s both, floatCard 5s 3s ease-in-out infinite; }
        .feature-four { animation: fadeUp .9s 1.85s both, floatCard 5s 3.5s ease-in-out infinite; }
        .cta-glow { animation: fadeUp .9s 1.3s both, glowPulse 3s 2.2s ease-in-out infinite; }

        .gold-text {
          background: linear-gradient(100deg, #f3c969 20%, #fff1b7 45%, #e9ae3e 65%);
          background-size: 200% auto;
          color: #f3c969;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 7s linear infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .hive-welcome *, .hive-welcome *::before, .hive-welcome *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      {/* Cinematic background */}
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="hero-image absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/hivetrust-hero.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#061b11]/10 via-transparent to-transparent" />
       <div className="absolute inset-0 bg-gradient-to-t from-[#06180f]/20 via-transparent to-transparent" />
      </div>

      {/* Ambient light */}
      <div className="pointer-events-none absolute -right-40 top-10 h-96 w-96 rounded-full bg-amber-300/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 left-20 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />

       <div className="relative z-10 flex min-h-screen flex-col px-6 py-3 sm:px-10 lg:px-14">
        {/* Header */}
        <header className="enter-down flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full border border-[#eac15d]/50 bg-[#eac15d]/10 text-[#f3c969]">
              <Hexagon size={25} />
            </span>
            <div>
              <p className="font-display text-xl font-bold tracking-[0.2em]">
                HIVETRUST
              </p>
              <p className="text-[9px] tracking-[0.28em] text-white/60">
                BEEKEEPING · INTELLIGENCE
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-white/85 backdrop-blur-xl sm:flex">
            <span className="size-2 rounded-full bg-[#f3c969] shadow-[0_0_12px_#f3c969]" />
            A smarter way to keep bees
          </div>
        </header>

        {/* Main hero */}
        <section className="relative flex flex-1 items-center py-6 lg:py-8">
          <div className="max-w-[650px]">
            <div className="enter-up mb-7 inline-flex items-center gap-2 rounded-full border border-[#eac15d]/40 bg-[#eac15d]/10 px-4 py-2 text-[11px] font-semibold tracking-[0.16em] text-[#f5d98e] backdrop-blur-md">
              <Sparkles size={14} />
              WELCOME TO A NEW WAY OF BEEKEEPING
            </div>

            <h1 className="font-display text-[clamp(3.5rem,7vw,6.8rem)] font-medium leading-[.99] tracking-[-.045em]">
              <span className="line-one block">Every colony</span>
              <span className="line-two block">has a story.</span>
              <span className="line-three gold-text block italic">
                Every drop
              </span>
              <span className="line-four block">tells one.</span>
            </h1>

            <p className="enter-up mt-7 max-w-[510px] text-base leading-8 text-white/75 [animation-delay:1.15s] sm:text-lg">
              Meet HiveTrust — bringing your apiary, colony health and honey
              journey together in one connected experience.
            </p>

            
<div className="mt-9 flex flex-col items-start gap-4">
  {/* Demo access */}
  <Link
    to="/dashboard"
    className="cta-glow group inline-flex min-h-[58px] items-center gap-5 rounded-full bg-gradient-to-r from-[#f1c35d] to-[#ffdc85] py-2 pl-7 pr-2 text-sm font-bold text-[#193322] transition duration-300 hover:-translate-y-1 hover:brightness-110"
  >
    Explore the HiveTrust demo
    <span className="grid size-11 place-items-center rounded-full bg-[#173b28] text-[#f4c967] transition duration-300 group-hover:translate-x-1 group-hover:rotate-[-35deg]">
      <ArrowRight size={21} />
    </span>
  </Link>

  {/* Account actions */}
  <div className="flex flex-wrap items-center gap-4 pl-2">
    <Link
      to="/signup"
      className="rounded-full border border-[#f3c969]/60 bg-[#f3c969]/10 px-5 py-2.5 text-sm font-semibold text-[#f5d98e] transition hover:bg-[#f3c969]/20"
    >
      Create an account
    </Link>

    <Link
      to="/login"
      className="px-3 py-2.5 text-sm font-medium text-white/80 transition hover:text-[#f3c969]"
    >
      Sign in →
    </Link>
  </div>

  <p className="enter-up pl-2 text-xs tracking-wide text-white/55 [animation-delay:1.6s]">
    Explore the demo without signing up, or create your own beekeeper account.
  </p>
</div>

          </div>

          {/* Floating feature cards */}
          <div className="pointer-events-none absolute right-[2%] top-[12%] hidden w-[330px] flex-col gap-5 xl:flex">
            <div className="feature-one ml-8 flex items-center gap-3 rounded-2xl border border-[#f3ca70]/40 bg-[#173b2a]/55 p-4 shadow-xl backdrop-blur-xl">
              <span className="grid size-11 place-items-center rounded-full border border-[#f3ca70]/40 text-[#f3ca70]">
                <HeartPulse size={23} />
              </span>
              <div>
                <p className="text-sm font-semibold">Colony Health</p>
                <p className="mt-1 text-xs text-white/55">Monitor every hive</p>
              </div>
            </div>

            <div className="feature-two mr-10 flex items-center gap-3 rounded-2xl border border-[#f3ca70]/40 bg-[#173b2a]/55 p-4 shadow-xl backdrop-blur-xl">
              <span className="grid size-11 place-items-center rounded-full border border-[#f3ca70]/40 text-[#f3ca70]">
                <AudioLines size={23} />
              </span>
              <div>
                <p className="text-sm font-semibold">Voice Assistant</p>
                <p className="mt-1 text-xs text-white/55">Speak. Record. Manage.</p>
              </div>
            </div>

            <div className="feature-three ml-4 flex items-center gap-3 rounded-2xl border border-[#f3ca70]/40 bg-[#173b2a]/55 p-4 shadow-xl backdrop-blur-xl">
              <span className="grid size-11 place-items-center rounded-full border border-[#f3ca70]/40 text-[#f3ca70]">
                <Layers3 size={23} />
              </span>
              <div>
                <p className="text-sm font-semibold">Apiary Management</p>
                <p className="mt-1 text-xs text-white/55">Everything in one place</p>
              </div>
            </div>

            <div className="feature-four mr-8 flex items-center gap-3 rounded-2xl border border-[#f3ca70]/40 bg-[#173b2a]/55 p-4 shadow-xl backdrop-blur-xl">
              <span className="grid size-11 place-items-center rounded-full border border-[#f3ca70]/40 text-[#f3ca70]">
                <ShieldCheck size={23} />
              </span>
              <div>
                <p className="text-sm font-semibold">Honey Traceability</p>
                <p className="mt-1 text-xs text-white/55">From hive to consumer</p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom feature strip */}
        <footer className="enter-up grid gap-5 border-t border-white/15 py-6 [animation-delay:2s] sm:grid-cols-3 sm:gap-8">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full border border-[#eac15d]/35 bg-[#eac15d]/10 text-[#f3c969]">
              <Leaf size={21} />
            </span>
            <div>
              <p className="text-sm font-semibold">Healthier colonies</p>
              <p className="mt-1 text-xs text-white/55">Stay closer to every hive</p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:border-l sm:border-white/20 sm:pl-8">
            <span className="grid size-11 place-items-center rounded-full border border-[#eac15d]/35 bg-[#eac15d]/10 text-[#f3c969]">
              <AudioLines size={21} />
            </span>
            <div>
              <p className="text-sm font-semibold">Voice-first experience</p>
              <p className="mt-1 text-xs text-white/55">Speak naturally, work smarter</p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:border-l sm:border-white/20 sm:pl-8">
            <span className="grid size-11 place-items-center rounded-full border border-[#eac15d]/35 bg-[#eac15d]/10 text-[#f3c969]">
              <ShieldCheck size={21} />
            </span>
            <div>
              <p className="text-sm font-semibold">Honey traceability</p>
              <p className="mt-1 text-xs text-white/55">Follow every harvest journey</p>
            </div>
          </div>
        </footer>
      </div>

      <div className="pointer-events-none absolute bottom-24 right-8 hidden text-[#f3c969]/20 lg:block">
        <Flower2 size={110} strokeWidth={0.7} />
      </div>
    </main>
  );
}
