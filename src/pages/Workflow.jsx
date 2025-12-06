const steps = [
  {
    title: "1. Ingest prompt",
    body: "Your app sends a prompt. Sentinel AI sits in front of the LLM and receives it first.",
  },
  {
    title: "2. Run safety checks",
    body: "We scan for jailbreaks, PII, malware, hate content, and policy violations before the model ever sees the prompt.",
  },
  {
    title: "3. Allow or block",
    body: "Safe prompts are forwarded to the model. Risky prompts are blocked and a safe fallback response is returned.",
  },
  {
    title: "4. Log & observe",
    body: "Every decision is logged. Dashboards like Today and Overall are powered by this stream of events.",
  },
];

export default function Workflow() {
  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* glowy blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-10 left-16 h-72 w-72 rounded-full bg-violet-500/25 blur-3xl" />
        <div className="absolute bottom-4 right-12 h-80 w-80 rounded-full bg-blue-500/25 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0),_rgba(15,23,42,0.97))]" />
      </div>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <section className="floating-panel rounded-3xl border border-slate-700/70 bg-slate-900/60 px-6 py-8 md:px-10 md:py-10 space-y-8 shadow-2xl shadow-violet-900/40">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.32em] text-violet-300/90">
              workflow
            </p>
            <h1 className="text-2xl md:text-3xl font-semibold">
              <span className="bg-gradient-to-r from-violet-400 to-blue-300 bg-clip-text text-transparent">
                How Sentinel AI guards your models
              </span>
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-xl">
              A clear control plane between your apps and your language models,
              designed for security teams and builders.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="bg-slate-900/70 rounded-2xl p-5 border border-slate-700/80"
              >
                <p className="text-xs text-slate-400 mb-1">
                  Step {index + 1}
                </p>
                <h2 className="text-lg font-semibold mb-2">{step.title}</h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>

          <div className="text-xs text-slate-500">
            Later you can add a sequence diagram here:
            <br />
            <span className="font-mono">
              client → Sentinel AI → LLM provider → Sentinel AI → client
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}
