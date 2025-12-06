import { Line } from "react-chartjs-2";

function StatCard({ label, value }) {
  return (
    <div className="bg-slate-800/50 rounded-xl p-4 flex flex-col gap-2">
      <p className="text-xs uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="text-2xl font-bold text-slate-100">{value}</p>
    </div>
  );
}

export default function OverallStats() {
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const values = [22, 35, 28, 40, 31, 26, 33];

  const data = {
    labels,
    datasets: [
      {
        label: "Prompts blocked / 1k",
        data: values,
        tension: 0.35,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
  };

  const popularBlocked = [
    { reason: "Jailbreak attempts", count: 412 },
    { reason: "PII extraction", count: 268 },
    { reason: "Malware / exploit code", count: 143 },
    { reason: "Hate / abuse", count: 89 },
  ];

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* glowy bg */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 -left-32 h-72 w-72 rounded-full bg-cyan-500/30 blur-3xl" />
        <div className="absolute top-1/3 -right-20 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_transparent,_rgba(15,23,42,0.96))]" />
      </div>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <section className="floating-panel rounded-3xl border border-slate-700/60 bg-slate-900/60 px-6 py-8 md:px-10 md:py-10 space-y-8 shadow-2xl shadow-indigo-900/40">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.32em] text-cyan-300/80">
              overall
            </p>
            <h1 className="text-2xl md:text-3xl font-semibold">
              <span className="bg-gradient-to-r from-cyan-300 to-indigo-300 bg-clip-text text-transparent">
                Long-term Sentinel AI metrics
              </span>
            </h1>
            <p className="text-xs md:text-sm text-slate-300/80 max-w-xl">
              Roll-up view of everything your safety layer has seen across days.
            </p>
          </div>

          {/* stat cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard label="Total Prompts Seen" value="1,203,984" />
            <StatCard label="Total Blocked" value="9,842" />
            <StatCard label="Avg Block Rate" value="0.81%" />
          </section>

          {/* chart + categories */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* line chart */}
            <div
              className="bg-slate-900/70 rounded-2xl p-4 border border-slate-700/70"
              style={{ height: "320px" }}
            >
              <p className="mb-2 text-sm text-slate-300">
                Prompts blocked over the last 7 days
              </p>
              <div style={{ height: "100%", width: "100%" }}>
                <Line data={data} options={options} />
              </div>
            </div>

            {/* top blocked categories */}
            <div className="bg-slate-900/70 rounded-2xl p-4 border border-slate-700/70">
              <p className="mb-3 text-sm text-slate-300">
                Most common categories blocked
              </p>
              <div className="space-y-2">
                {popularBlocked.map((item) => (
                  <div
                    key={item.reason}
                    className="flex justify-between items-center text-sm bg-slate-950/60 border border-slate-700/80 rounded-lg px-3 py-2"
                  >
                    <span>{item.reason}</span>
                    <span className="font-mono text-sky-300">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}
