import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import Home from "./pages/Home";
import TodayStats from "./pages/TodayStats";
import OverallStats from "./pages/OverallStats";
import Workflow from "./pages/Workflow";

function App() {
  return (
    <BrowserRouter>
      {/* Global background: dark slate */}
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/today" element={<TodayStats />} />
            <Route path="/overall" element={<OverallStats />} />
            <Route path="/workflow" element={<Workflow />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

/**
 * Simple header with inline nav,
 * no theme toggling, just neon-y dark nav pills
 */
function Header() {
  const baseLink =
    "px-3 py-2 rounded-lg text-[11px] font-medium tracking-wide uppercase";

  return (
    <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur flex items-center justify-between px-6 py-3 sticky top-0 z-20">
      {/* logo + name */}
      <div className="flex items-center gap-2">
        <div className="h-7 w-7 rounded-lg bg-sky-500/80 flex items-center justify-center text-xs font-bold">
          SA
        </div>
        <span className="text-sm font-semibold">Sentinel AI</span>
      </div>

      {/* navigation pills */}
      <nav className="flex gap-2">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `${baseLink} ${
              isActive
                ? "bg-sky-500 text-white"
                : "text-slate-300 hover:bg-slate-800"
            }`
          }
          end
        >
          Home
        </NavLink>

        <NavLink
          to="/today"
          className={({ isActive }) =>
            `${baseLink} ${
              isActive
                ? "bg-sky-500 text-white"
                : "text-slate-300 hover:bg-slate-800"
            }`
          }
        >
          Today
        </NavLink>

        <NavLink
          to="/overall"
          className={({ isActive }) =>
            `${baseLink} ${
              isActive
                ? "bg-sky-500 text-white"
                : "text-slate-300 hover:bg-slate-800"
            }`
          }
        >
          Overall
        </NavLink>

        <NavLink
          to="/workflow"
          className={({ isActive }) =>
            `${baseLink} ${
              isActive
                ? "bg-sky-500 text-white"
                : "text-slate-300 hover:bg-slate-800"
            }`
          }
        >
          Workflow
        </NavLink>
      </nav>
    </header>
  );
}

export default App;
