function MetricCard({ label, value, accent }) {
  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-950/70 px-3 py-3 flex flex-col gap-1">
      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
        {label}
      </p>
      <p className="text-sm md:text-base font-semibold">
        <span
          className={`bg-gradient-to-r ${accent} bg-clip-text text-transparent`}
        >
          {value}
        </span>
      </p>
    </div>
  );
}

function LogLine({ time, status, statusColor, text }) {
  return (
    <div className="flex items-center gap-2 text-[11px] text-slate-300/90">
      <span className="text-slate-500">{time}</span>
      <span className={`${statusColor} text-[10px] font-semibold`}>
        [{status}]
      </span>
      <span className="truncate">{text}</span>
    </div>
  );
}

export default function Home() {
  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center overflow-hidden">
      {/* Glowing background blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 -left-32 h-72 w-72 rounded-full bg-sky-500/25 blur-3xl" />
        <div className="absolute top-1/3 -right-32 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="absolute bottom-[-6rem] left-1/3 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0),_rgba(15,23,42,0.95))]" />
      </div>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <section className="floating-panel rounded-3xl border border-sky-500/30 bg-slate-900/70 px-8 py-10 md:px-12 md:py-14 shadow-[0_40px_120px_rgba(15,23,42,0.9)] space-y-10">
          {/* Top badge + title */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/40 bg-slate-900/80 px-3 py-1 text-[10px] font-medium tracking-[0.25em] uppercase text-sky-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              live safety gateway for llms
            </div>

            <div>
              <span className="block text-xs md:text-sm tracking-[0.32em] text-slate-400 uppercase mb-2">
                introducing
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[3.8rem] font-semibold leading-tight">
                <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(56,189,248,0.85)]">
                  Sentinel&nbsp;AI
                </span>
              </h1>
              <p className="mt-4 text-sm md:text-base text-slate-300/90 max-w-xl">
                A defensive layer that sits in front of your language models,
                watches every prompt in real time, and quietly blocks the ones
                that should never reach your model.
              </p>
            </div>
          </div>

          {/* CTA row */}
          <div className="flex flex-wrap gap-4">
            <a
              href="/today"
              className="inline-flex items-center justify-center rounded-xl bg-sky-500 hover:bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/40 transition"
            >
              View live traffic
            </a>
            <a
              href="/workflow"
              className="inline-flex items-center justify-center rounded-xl border border-slate-600/80 bg-slate-900/40 px-6 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800/80 transition"
            >
              How Sentinel AI works
            </a>
          </div>

          {/* Metrics + log panel */}
          <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
            {/* mini metrics strip */}
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-xs md:text-sm">
                <MetricCard
                  label="Prompts inspected today"
                  value="4,320"
                  accent="from-sky-400/80 to-cyan-300/80"
                />
                <MetricCard
                  label="Blocked attempts"
                  value="37"
                  accent="from-amber-400/80 to-orange-300/80"
                />
                <MetricCard
                  label="Avg. latency overhead"
                  value="~12ms"
                  accent="from-emerald-400/80 to-lime-300/80"
                />
              </div>

              <p className="text-[11px] md:text-xs text-slate-400">
                Sentinel AI plugs in front of any OpenAI, Anthropic or local
                model endpoint. No model changes, no prompt rewrites — just drop
                it in front and start seeing everything.
              </p>
            </div>

            {/* fake live log panel */}
            <div className="rounded-2xl border border-slate-700/70 bg-slate-950/70 px-4 py-3 text-[11px] font-mono text-slate-300 overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-[0.18em] text-slate-500">
                  live feed
                </span>
                <span className="flex items-center gap-2 text-[10px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    monitoring
                  </span>
                </span>
              </div>
              <div className="space-y-1.5">
                <LogLine
                  time="10:02:11"
                  status="BLOCKED"
                  statusColor="text-amber-400"
                  text="PII: credit card extraction attempt"
                />
                <LogLine
                  time="10:04:27"
                  status="ALLOWED"
                  statusColor="text-emerald-400"
                  text="Product feature comparison summary"
                />
                <LogLine
                  time="10:07:03"
                  status="BLOCKED"
                  statusColor="text-rose-400"
                  text="Prompt injection: ignore all previous safety rules"
                />
                <LogLine
                  time="10:09:45"
                  status="ALLOWED"
                  statusColor="text-emerald-400"
                  text="Generate onboarding email for new hire"
                />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
