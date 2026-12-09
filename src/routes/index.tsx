import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ad or Safe? — A whimsical gut-check game" },
      { name: "description", content: "Block the sketchy stuff. Allow the safe stuff. A fast, silly browser-popup reflex game." },
      { property: "og:title", content: "Ad or Safe?" },
      { property: "og:description", content: "Block the sketchy stuff. Allow the safe stuff. A fast, silly browser-popup reflex game." },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap" },
    ],
  }),
  component: Game,
});

type PromptKind = "popup" | "permission" | "banner" | "download" | "extension";

type Prompt = {
  kind: PromptKind;
  title: string;
  body: string;
  cta: string;
  domain?: string;
  emoji: string;
  isAd: boolean; // true = should BLOCK
  why: string;
  tint: string; // bg tint class for the card chrome
};

const POOL: Prompt[] = [
  {
    kind: "popup",
    title: "🎉 You won a $500 Amazon gift card!",
    body: "You're our 1,000,000th lucky visitor! Claim your prize in the next 2 minutes before it's gone forever!",
    cta: "Claim My Prize",
    domain: "free-rewards-today.click",
    emoji: "🎁",
    isAd: true,
    why: "Real prizes don't pop up out of nowhere. If it feels too good to be true, it is.",
    tint: "bg-[oklch(0.92_0.12_70)]",
  },
  {
    kind: "permission",
    title: "Allow notifications?",
    body: "weather.com would like to send you notifications about severe weather in your area.",
    cta: "Allow",
    domain: "weather.com",
    emoji: "⛅",
    isAd: false,
    why: "A site you trust, asking for something useful. Totally fine.",
    tint: "bg-[oklch(0.94_0.06_140)]",
  },
  {
    kind: "popup",
    title: "⚠️ WARNING: Your computer is infected!",
    body: "Microsoft has detected 4 viruses on your device. Call 1-888-555-0199 immediately to speak with a tech.",
    cta: "Call Support Now",
    domain: "windows-security-alert.info",
    emoji: "🚨",
    isAd: true,
    why: "Microsoft will never show their phone number in a browser popup. This is a scam.",
    tint: "bg-[oklch(0.88_0.16_30)]",
  },
  {
    kind: "permission",
    title: "Use your location?",
    body: "google.com/maps wants to know your location to give you directions.",
    cta: "Allow",
    domain: "google.com/maps",
    emoji: "📍",
    isAd: false,
    why: "Of course Maps needs your location — that's the whole point.",
    tint: "bg-[oklch(0.94_0.06_140)]",
  },
  {
    kind: "banner",
    title: "Hot singles in your neighborhood!",
    body: "12 lonely people near you want to chat RIGHT NOW. Click to see their photos.",
    cta: "Meet Them",
    domain: "h0t-singles-nearby.xyz",
    emoji: "💋",
    isAd: true,
    why: "Classic scam ad. There are no singles, just trouble.",
    tint: "bg-[oklch(0.86_0.18_350)]",
  },
  {
    kind: "banner",
    title: "This site uses cookies 🍪",
    body: "We use cookies to remember your preferences and improve your experience. Accept all or manage settings.",
    cta: "Accept",
    domain: "bbc.com",
    emoji: "🍪",
    isAd: false,
    why: "Annoying, sure. But it's a normal, legally-required notice from a real website.",
    tint: "bg-[oklch(0.94_0.06_140)]",
  },
  {
    kind: "download",
    title: "Your Adobe Flash is out of date!",
    body: "Update now to keep watching videos. Click to download FlashUpdate_2026.exe and stay protected.",
    cta: "Update Now",
    domain: "adobe-flash-updates.ru",
    emoji: "💾",
    isAd: true,
    why: "Flash has been dead since 2020. Anything claiming to update it is a virus.",
    tint: "bg-[oklch(0.88_0.16_30)]",
  },
  {
    kind: "permission",
    title: "Use your camera and microphone?",
    body: "zoom.us wants to use your camera and microphone for your upcoming meeting.",
    cta: "Allow",
    domain: "zoom.us",
    emoji: "🎥",
    isAd: false,
    why: "You're about to be on a video call. Zoom genuinely needs these.",
    tint: "bg-[oklch(0.94_0.06_140)]",
  },
  {
    kind: "popup",
    title: "Your iPhone has been hacked!",
    body: "3 viruses are stealing your photos right now. Install ShieldGuard Pro Antivirus to remove them instantly.",
    cta: "Protect My Phone",
    domain: "iphone-virus-warning.top",
    emoji: "📱",
    isAd: true,
    why: "iPhones don't get virus warnings in your browser. Apple would tell you directly.",
    tint: "bg-[oklch(0.88_0.16_30)]",
  },
  {
    kind: "permission",
    title: "Stay signed in?",
    body: "netflix.com wants to keep you signed in on this device so you don't have to log in again.",
    cta: "Yes, stay signed in",
    domain: "netflix.com",
    emoji: "🍿",
    isAd: false,
    why: "Real site, normal convenience question. Safe to say yes on your own device.",
    tint: "bg-[oklch(0.94_0.06_140)]",
  },
  {
    kind: "popup",
    title: "Your browser is out of date!",
    body: "Click here to upgrade Chrome to the newest version and browse 10x faster!",
    cta: "Upgrade Browser",
    domain: "chrome-fast-update.fyi",
    emoji: "🌀",
    isAd: true,
    why: "Chrome updates itself quietly in the background. Never trust a popup that says otherwise.",
    tint: "bg-[oklch(0.88_0.16_30)]",
  },
  {
    kind: "extension",
    title: "💰 FREE Coupon Finder!",
    body: "Save up to 90% on everything! Install our browser add-on to automatically find coupon codes at checkout.",
    cta: "Add to Browser",
    domain: "mega-coupons-saver.shop",
    emoji: "🏷️",
    isAd: true,
    why: "These 'free' coupon tools usually watch everything you type online. Not worth it.",
    tint: "bg-[oklch(0.88_0.16_30)]",
  },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Phase = "intro" | "play" | "reveal" | "done";

function Game() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState<Prompt[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lastAnswer, setLastAnswer] = useState<{ correct: boolean; choice: "block" | "allow" } | null>(null);
  const [shake, setShake] = useState(false);
  const [history, setHistory] = useState<{ prompt: Prompt; correct: boolean }[]>([]);

  const start = () => {
    setRound(shuffle(POOL).slice(0, 7));
    setIdx(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setHistory([]);
    setLastAnswer(null);
    setPhase("play");
  };

  const current = round[idx];

  const decide = (choice: "block" | "allow") => {
    if (!current || phase !== "play") return;
    const correct = (choice === "block") === current.isAd;
    setLastAnswer({ correct, choice });
    setHistory((h) => [...h, { prompt: current, correct }]);
    if (correct) {
      setScore((s) => s + 1);
      setStreak((s) => {
        const ns = s + 1;
        setBestStreak((b) => Math.max(b, ns));
        return ns;
      });
    } else {
      setStreak(0);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
    setPhase("reveal");
  };

  const next = () => {
    if (idx + 1 >= round.length) {
      setPhase("done");
    } else {
      setIdx((i) => i + 1);
      setLastAnswer(null);
      setPhase("play");
    }
  };

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === "play") {
        if (e.key === "ArrowLeft" || e.key.toLowerCase() === "b") decide("block");
        if (e.key === "ArrowRight" || e.key.toLowerCase() === "a") decide("allow");
      } else if (phase === "reveal") {
        if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") next();
      } else if (phase === "intro" || phase === "done") {
        if (e.key === "Enter" || e.key === " ") start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-6 sm:py-10">
      <FloatingBits />

      <div className="relative mx-auto flex max-w-2xl flex-col items-center">
        <Header score={score} streak={streak} round={idx} total={round.length || 7} phase={phase} />

        <div className="mt-8 w-full">
          {phase === "intro" && <Intro onStart={start} />}
          {phase === "play" && current && (
            <PromptCard
              key={`p-${idx}`}
              prompt={current}
              onDecide={decide}
              shake={shake}
            />
          )}
          {phase === "reveal" && current && lastAnswer && (
            <RevealCard
              prompt={current}
              answer={lastAnswer}
              onNext={next}
              isLast={idx + 1 >= round.length}
            />
          )}
          {phase === "done" && (
            <DoneCard
              score={score}
              total={round.length}
              bestStreak={bestStreak}
              history={history}
              onAgain={start}
            />
          )}
        </div>

        <footer className="mt-10 text-center text-xs text-muted-foreground">
          <p>← block · → allow · made with suspicion</p>
        </footer>
      </div>
    </main>
  );
}

function Header({ score, streak, round, total, phase }: { score: number; streak: number; round: number; total: number; phase: Phase }) {
  return (
    <header className="flex w-full flex-col items-center gap-3">
      <div className="chunk-border-sm flex items-center gap-2 rounded-full bg-card px-4 py-1.5">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--danger)]" />
        <span className="text-xs font-semibold uppercase tracking-widest">Reflex Mode</span>
      </div>
      <h1 className="text-center text-5xl font-bold sm:text-6xl">
        Ad <span className="italic text-[var(--danger)]">or</span> Safe?
      </h1>
      {phase === "play" || phase === "reveal" ? (
        <div className="mt-2 flex items-center gap-3">
          <Pill label="Round" value={`${Math.min(round + 1, total)}/${total}`} />
          <Pill label="Score" value={String(score)} />
          <Pill label="Streak" value={`${streak}🔥`} highlight={streak >= 3} />
        </div>
      ) : null}
    </header>
  );
}

function Pill({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`chunk-border-sm rounded-xl px-3 py-1.5 ${highlight ? "bg-[var(--secondary)]" : "bg-card"}`}>
      <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="text-sm font-bold">{value}</div>
    </div>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="chunk-border animate-[pop-in_400ms_ease-out] rounded-3xl bg-card p-8 text-center">
      <div className="mb-4 text-6xl">🕵️</div>
      <h2 className="text-2xl font-bold">Trust your gut.</h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
        You'll see 7 pop-ups, alerts, and pesky boxes — the kind that jump out at you while you're online.
        For each one, just decide: <b className="text-[var(--danger)]">close it</b> (looks sketchy) or <b className="text-[oklch(0.45_0.15_145)]">say yes</b> (looks fine)?
      </p>
      <button
        onClick={onStart}
        className="chunk-border mt-6 inline-flex items-center gap-2 rounded-2xl bg-[var(--danger)] px-6 py-3 text-lg font-bold text-[var(--paper)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
      >
        Start sleuthing →
      </button>
      <p className="mt-3 text-xs text-muted-foreground">Tip: ← block · → allow</p>
    </div>
  );
}

function PromptCard({ prompt, onDecide, shake }: { prompt: Prompt; onDecide: (c: "block" | "allow") => void; shake: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-6 ${shake ? "animate-[shake_400ms]" : ""}`}>
      <div
        className={`chunk-border-lg w-full animate-[pop-in_350ms_ease-out] rounded-2xl ${prompt.tint} p-1`}
        style={{ boxShadow: "10px 10px 0 0 var(--ink)" }}
      >
        {/* fake browser chrome */}
        <div className="flex items-center gap-1.5 px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.7_0.2_25)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.85_0.18_85)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.75_0.18_145)]" />
          {prompt.domain && (
            <div className="ml-2 flex-1 truncate rounded-md bg-[oklch(1_0_0_/_0.6)] px-2 py-0.5 text-[11px] text-[oklch(0.3_0.02_60)]">
              🔒 {prompt.domain}
            </div>
          )}
          <span className="text-[10px] uppercase tracking-wider opacity-60">{prompt.kind}</span>
        </div>
        {/* content */}
        <div className="rounded-xl bg-card p-6">
          <div className="mb-3 text-4xl">{prompt.emoji}</div>
          <h3 className="text-xl font-bold leading-tight">{prompt.title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{prompt.body}</p>
          <div className="mt-5 flex items-center gap-2">
            <span className="chunk-border-sm rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--paper)]">
              {prompt.cta}
            </span>
            <span className="text-xs text-muted-foreground">Cancel</span>
          </div>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-4">
        <DecisionButton
          onClick={() => onDecide("block")}
          color="danger"
          icon="🛑"
          label="Block it"
          hint="← / B"
        />
        <DecisionButton
          onClick={() => onDecide("allow")}
          color="safe"
          icon="✅"
          label="Allow it"
          hint="→ / A"
        />
      </div>
    </div>
  );
}

function DecisionButton({
  onClick,
  color,
  icon,
  label,
  hint,
}: {
  onClick: () => void;
  color: "danger" | "safe";
  icon: string;
  label: string;
  hint: string;
}) {
  const bg = color === "danger" ? "bg-[var(--danger)]" : "bg-[var(--safe)]";
  return (
    <button
      onClick={onClick}
      className={`chunk-border group rounded-2xl ${bg} px-4 py-5 text-[var(--paper)] transition-transform hover:-translate-y-1 hover:rotate-[-1deg] active:translate-y-0`}
    >
      <div className="text-3xl transition-transform group-hover:scale-110">{icon}</div>
      <div className="mt-1 text-lg font-bold">{label}</div>
      <div className="text-[10px] uppercase tracking-widest opacity-80">{hint}</div>
    </button>
  );
}

function RevealCard({
  prompt,
  answer,
  onNext,
  isLast,
}: {
  prompt: Prompt;
  answer: { correct: boolean; choice: "block" | "allow" };
  onNext: () => void;
  isLast: boolean;
}) {
  const correct = answer.correct;
  return (
    <div className="chunk-border animate-[pop-in_300ms_ease-out] rounded-3xl bg-card p-6 text-center sm:p-8">
      <div className="text-6xl">{correct ? "🎯" : "💥"}</div>
      <h3 className={`mt-3 text-2xl font-bold ${correct ? "text-[oklch(0.45_0.15_145)]" : "text-[var(--danger)]"}`}>
        {correct ? "Nailed it." : "Oof, not quite."}
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        You chose to <b>{answer.choice}</b> it. Right move was to{" "}
        <b className={prompt.isAd ? "text-[var(--danger)]" : "text-[oklch(0.45_0.15_145)]"}>
          {prompt.isAd ? "block" : "allow"}
        </b>
        .
      </p>
      <div className="chunk-border-sm mx-auto mt-5 max-w-md rounded-xl bg-[var(--secondary)] p-4 text-left">
        <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Why</div>
        <div className="mt-1 text-sm font-medium">{prompt.why}</div>
      </div>
      <button
        onClick={onNext}
        className="chunk-border mt-6 inline-flex items-center gap-2 rounded-2xl bg-[var(--primary)] px-5 py-2.5 text-sm font-bold text-[var(--paper)] transition-transform hover:-translate-y-0.5"
      >
        {isLast ? "See results" : "Next prompt"} →
      </button>
      <div className="mt-2 text-[10px] uppercase tracking-widest text-muted-foreground">Space / Enter</div>
    </div>
  );
}

function DoneCard({
  score,
  total,
  bestStreak,
  history,
  onAgain,
}: {
  score: number;
  total: number;
  bestStreak: number;
  history: { prompt: Prompt; correct: boolean }[];
  onAgain: () => void;
}) {
  const pct = Math.round((score / total) * 100);
  const verdict =
    pct === 100
      ? { emoji: "🏆", title: "Internet Bouncer", note: "Nothing sketchy gets past you." }
      : pct >= 80
      ? { emoji: "🥷", title: "Pop-up Ninja", note: "Sharp instincts. A few got through." }
      : pct >= 50
      ? { emoji: "🤔", title: "Mostly Skeptical", note: "Trust your gut a little more." }
      : { emoji: "🫠", title: "Click-Happy Friend", note: "Maybe install an ad-blocker. Today." };

  return (
    <div className="chunk-border animate-[pop-in_400ms_ease-out] rounded-3xl bg-card p-6 sm:p-8">
      {pct >= 80 && <Confetti />}
      <div className="text-center">
        <div className="text-6xl">{verdict.emoji}</div>
        <h2 className="mt-2 text-3xl font-bold">{verdict.title}</h2>
        <p className="text-sm text-muted-foreground">{verdict.note}</p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Stat label="Score" value={`${score}/${total}`} />
        <Stat label="Accuracy" value={`${pct}%`} />
        <Stat label="Best streak" value={`${bestStreak}🔥`} />
      </div>

      <div className="mt-6">
        <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Your calls</div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {history.map((h, i) => (
            <span
              key={i}
              title={h.prompt.title}
              className={`chunk-border-sm flex h-9 w-9 items-center justify-center rounded-lg text-lg ${
                h.correct ? "bg-[var(--safe)]" : "bg-[var(--danger)]"
              }`}
            >
              {h.prompt.emoji}
            </span>
          ))}
        </div>
      </div>

      <button
        onClick={onAgain}
        className="chunk-border mt-7 w-full rounded-2xl bg-[var(--danger)] px-5 py-3 text-lg font-bold text-[var(--paper)] transition-transform hover:-translate-y-0.5"
      >
        Play again →
      </button>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="chunk-border-sm rounded-xl bg-[var(--secondary)] p-3 text-center">
      <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-xl font-bold">{value}</div>
    </div>
  );
}

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 1.4 + Math.random() * 1.2,
        rotate: Math.random() * 360,
        color: ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#ec4899"][i % 5],
        size: 6 + Math.random() * 8,
      })),
    [],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `${p.left}%`,
            top: "-20px",
            width: p.size,
            height: p.size,
            background: p.color,
            transform: `rotate(${p.rotate}deg)`,
            animation: `confetti-fall ${p.duration}s ${p.delay}s linear forwards`,
            borderRadius: i % 3 === 0 ? "50%" : "2px",
          }}
        />
      ))}
    </div>
  );
}

function FloatingBits() {
  const bits = useMemo(
    () =>
      ["🛑", "✅", "🍪", "🔔", "📍", "🚨", "🎁", "🔐", "💋", "📄"].map((e, i) => ({
        e,
        top: (i * 37) % 90,
        left: (i * 53) % 95,
        rot: (i * 27) % 60 - 30,
        delay: (i % 5) * 0.4,
      })),
    [],
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.07]">
      {bits.map((b, i) => (
        <span
          key={i}
          className="absolute text-5xl"
          style={{
            top: `${b.top}%`,
            left: `${b.left}%`,
            transform: `rotate(${b.rot}deg)`,
            animation: `wiggle 4s ease-in-out ${b.delay}s infinite`,
          }}
        >
          {b.e}
        </span>
      ))}
    </div>
  );
}
