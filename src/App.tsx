import { useEffect, useMemo, useState } from "react";
import { Send } from "lucide-react";

import {
  CalendarDays,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Wand2,
  BadgeCheck,
  Zap,
  Lock,
} from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import "./App.css";

function formatInt(n: number) {
  return n.toLocaleString();
}

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string
);

export default function App() {
  const [count, setCount] = useState<number | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [waitlistNotice, setWaitlistNotice] = useState<string>("");

  const today = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }, []);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const { data, error } = await supabase.rpc("get_waitlist_count");
        if (error) throw error;

        const n = Number(data);
        if (!Number.isFinite(n)) throw new Error("bad count");

        if (alive) {
          setCount(Math.max(0, Math.floor(n)));
          setStatus("ok");
        }
      } catch {
        if (alive) {
          setCount(null);
          setStatus("error");
        }
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const pendingEmail = localStorage.getItem("pending_waitlist_email");
        if (!pendingEmail) return;

        const { data, error } = await supabase.auth.getUser();
        if (error) return;

        const user = data?.user;
        const confirmedAt =
          (user as any)?.email_confirmed_at ?? (user as any)?.confirmed_at ?? null;

        if (!user?.email || !confirmedAt) return;
        if (user.email.toLowerCase() !== pendingEmail.toLowerCase()) return;

        const { error: insertErr } = await supabase.from("waitlist").insert({ email: pendingEmail });
        if (insertErr) {
          setWaitlistNotice(insertErr.message);
          return;
        }

        localStorage.removeItem("pending_waitlist_email");

        const { data: newCount, error: countErr } = await supabase.rpc("get_waitlist_count");
        if (!countErr && alive) {
          const n = Number(newCount);
          if (Number.isFinite(n)) setCount(Math.max(0, Math.floor(n)));
          setStatus("ok");
        }

        if (alive) setWaitlistNotice("Verified — you’re on the waitlist.");
      } catch {
        // no-op
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="page">
      <header className="topbar">
        <div className="container topbarInner">
          <div className="brand">
            <div className="logo">
              <CalendarDays size={18} />
            </div>
            <div>
              <div className="brandName">Momentum</div>
              <div className="brandTag">the first context-aware calendar copilot</div>
            </div>
          </div>

          <nav className="nav">
            <a href="#how">How it works</a>
            <a href="#engine">Engine</a>
            <a href="#waitlist" className="btn btnGhost">
              Join waitlist <Send size={18} />
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container heroGrid">
            <div>
              <div className="pillRow">
                <span className="pill">
                  <Sparkles size={14} /> Built for weeks that don’t follow rules
                </span>
                <span className="pill">
                  <ShieldCheck size={14} /> You control the constraints
                </span>
              </div>

              <h1 className="h1">Momentum knows you can't put rules on people.</h1>

              <p className="lead">
                Traditional reschedulers assume every day is stable. Momentum assumes volatility: deadlines,
                exams, low-energy days, interruptions. You set what must stay. It proposes conflict-free reschedules
                you approve.
              </p>

              <div className="ctaRow">
                <a className="btn btnPrimary" href="#waitlist">
                  Get early access <ArrowRight size={16} />
                </a>
                <a className="btn btnGhost" href="#engine">
                  See how it thinks
                </a>
              </div>

              <div className="metaRow">
                <span className="meta">
                  <Lock size={14} /> No public calendar content here
                </span>
                <span className="meta">
                  <Zap size={14} /> Built for last-minute change
                </span>
              </div>
            </div>

            {/* RIGHT COLUMN: screenshot card removed */}
            <aside className="stack">
              <div className="card">
                <div className="cardTop">
                  <div>
                    <div className="cardTitle">Waitlist</div>
                    <div className="cardSub">Live count pulled from our database.</div>
                  </div>
                  <div className="iconBox">
                    <Wand2 size={18} />
                  </div>
                </div>

                <div className="statsGrid">
                  <div className="stat">
                    <div className="statLabel">People waiting</div>
                    <div className={`statValue ${status === "loading" ? "pulse" : ""}`}>
                      {status === "ok" && typeof count === "number" ? formatInt(count) : "—"}
                    </div>
                    <div className="statNote">
                      {status === "ok"
                        ? `As of ${today}`
                        : status === "loading"
                        ? "Fetching data..."
                        : ""}
                    </div>
                  </div>

                  <div className="stat">
                    <div className="statLabel">Core promise</div>
                    <div className="statValue">Conflict-free</div>
                    <div className="statNote">reschedules you approve</div>
                  </div>
                </div>

                <div className="noteBox">
                  <div className="noteTitle">What Momentum does </div>
                  <ul className="bullets">
                    <li>You say: “Exam week. Keep gym. Protect sleep. Move deep work earlier.”</li>
                    <li>Momentum proposes a schedule that doesn’t quietly break anything.</li>
                    <li>You approve the changes. It syncs automatically.</li>
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <section id="how" className="section">
          <div className="container">
            <h2 className="h2">A rescheduler that you can trust</h2>
            <p className="sub">
              Momentum doesn’t auto-move your life around. It proposes a plan, shows the proposals, and you approve.
            </p>

            <div className="grid3">
              <div className="card">
                <div className="miniTop">
                  <div className="iconBox">
                    <Wand2 size={18} />
                  </div>
                  <div className="miniTitle">1) You speak naturally</div>
                </div>
                <p className="p">Tell Momentum what changed and what must stay. Language, not 100 toggles.</p>
              </div>

              <div className="card">
                <div className="miniTop">
                  <div className="iconBox">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="miniTitle">2) It validates the plan</div>
                </div>
                <p className="p">Checks conflicts, windows, priorities, and your non-negotiables.</p>
              </div>

              <div className="card">
                <div className="miniTop">
                  <div className="iconBox">
                    <BadgeCheck size={18} />
                  </div>
                  <div className="miniTitle">3) You approve the changes</div>
                </div>
                <p className="p">You always have the last word. No unwanted surprises.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="engine" className="section alt">
          <div className="container">
            <h2 className="h2">Constraints + scoring, not rigid rules</h2>
            <p className="sub">
              Rules break the moment your week gets messy. Constraints define what must be true; scoring expresses
              what you prefer.
            </p>

            <div className="grid2">
              <div className="card">
                <div className="miniTop">
                  <div className="iconBox">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="miniTitle">Constraints (non-negotiables)</div>
                </div>
                <p className="p">
                  Time windows, protected blocks, minimum session length, deadlines. The stuff you’ll notice if it
                  breaks.
                </p>
              </div>

              <div className="card">
                <div className="miniTop">
                  <div className="iconBox">
                    <Sparkles size={18} />
                  </div>
                  <div className="miniTitle">Scoring (preferences)</div>
                </div>
                <p className="p">
                  Fewer context switches, earlier deep work, consistent routines, “don’t schedule heavy work on low-energy
                  days”.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="waitlist" className="section">
          <div className="container">
            <div className="waitlistCard">
              <div>
                <h2 className="h2">Join the waitlist</h2>
                <p className="sub">
                  Early access is for people who want the constraint-first approach — and will tell us when it fails.
                </p>
              </div>

              <form
                className="formRow"
                onSubmit={async (e) => {
                  e.preventDefault();

                  const form = e.currentTarget;
                  const fd = new FormData(form);
                  const email = String(fd.get("email") || "").trim();

                  localStorage.setItem("pending_waitlist_email", email);

                  const { error } = await supabase.auth.signInWithOtp({
                    email,
                    options: {
                      emailRedirectTo: `${window.location.origin}${window.location.pathname}#waitlist`,
                    },
                  });

                  if (error) {
                    setWaitlistNotice(error.message);
                    return;
                  }

                  setWaitlistNotice("Verification email sent! check your inbox to confirm. Thank you for joining the waitlist!");
                }}
              >
                <input className="input" name="email" type="email" required placeholder="you@domain.com" />
                <button className="btn btnPrimary" type="submit">
                  Join waitlist <Send size={16} />
                </button>
              </form>

              {waitlistNotice ? <div className="fine">{waitlistNotice}</div> : null}

              <div className="fine">No spam. No “excited to announce.” Just access waves + updates.</div>
            </div>
          </div>
        </section>

        <footer className="footer">
          <div className="container footerInner">
            <div className="brand">
              <div className="logo">
                <CalendarDays size={18} />
              </div>
              <div>
                <div className="brandName">Momentum</div>
                <div className="brandTag">Smart scheduling for real life.</div>
              </div>
            </div>
            <div className="fine">© {new Date().getFullYear()} Momentum — built in Toronto.</div>
          </div>
        </footer>
      </main>
    </div>
  );
}
