// import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
// import Home from "./pages/Home";
// import TodayStats from "./pages/TodayStats";
// import OverallStats from "./pages/OverallStats";
// import Workflow from "./pages/Workflow";

// function App() {
//   return (
//     <BrowserRouter>
//       {/* Global background: dark slate */}
//       <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
//         <Header />
//         <main className="flex-1">
//           <Routes>
//             <Route path="/" element={<Home />} />
//             <Route path="/today" element={<TodayStats />} />
//             <Route path="/overall" element={<OverallStats />} />
//             <Route path="/workflow" element={<Workflow />} />
//           </Routes>
//         </main>
//       </div>
//     </BrowserRouter>
//   );
// }

// /**
//  * Simple header with inline nav,
//  * no theme toggling, just neon-y dark nav pills
//  */
// function Header() {
//   const baseLink =
//     "px-3 py-2 rounded-lg text-[11px] font-medium tracking-wide uppercase";

//   return (
//     <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur flex items-center justify-between px-6 py-3 sticky top-0 z-20">
//       {/* logo + name */}
//       <div className="flex items-center gap-2">
//         <div className="h-7 w-7 rounded-lg bg-sky-500/80 flex items-center justify-center text-xs font-bold">
//           SA
//         </div>
//         <span className="text-sm font-semibold">Sentinel AI</span>
//       </div>

//       {/* navigation pills */}
//       <nav className="flex gap-2">
//         <NavLink
//           to="/"
//           className={({ isActive }) =>
//             `${baseLink} ${
//               isActive
//                 ? "bg-sky-500 text-white"
//                 : "text-slate-300 hover:bg-slate-800"
//             }`
//           }
//           end
//         >
//           Home
//         </NavLink>

//         <NavLink
//           to="/today"
//           className={({ isActive }) =>
//             `${baseLink} ${
//               isActive
//                 ? "bg-sky-500 text-white"
//                 : "text-slate-300 hover:bg-slate-800"
//             }`
//           }
//         >
//           Today
//         </NavLink>

//         <NavLink
//           to="/overall"
//           className={({ isActive }) =>
//             `${baseLink} ${
//               isActive
//                 ? "bg-sky-500 text-white"
//                 : "text-slate-300 hover:bg-slate-800"
//             }`
//           }
//         >
//           Overall
//         </NavLink>

//         <NavLink
//           to="/workflow"
//           className={({ isActive }) =>
//             `${baseLink} ${
//               isActive
//                 ? "bg-sky-500 text-white"
//                 : "text-slate-300 hover:bg-slate-800"
//             }`
//           }
//         >
//           Workflow
//         </NavLink>
//       </nav>
//     </header>
//   );
// }

// export default App;
import { BrowserRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

import Home from "./pages/Home";
import TodayStats from "./pages/TodayStats";
import OverallStats from "./pages/OverallStats";
import Workflow from "./pages/Workflow";

/**
 * Wrapper that adds a fade + slide transition
 * to any page we render.
 */
function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scrolls to top whenever the route changes.
 */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/**
 * All routes live here so we can animate them with AnimatePresence.
 */
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageTransition>
                <Home />
              </PageTransition>
            }
          />
          <Route
            path="/today"
            element={
              <PageTransition>
                <TodayStats />
              </PageTransition>
            }
          />
          <Route
            path="/overall"
            element={
              <PageTransition>
                <OverallStats />
              </PageTransition>
            }
          />
          <Route
            path="/workflow"
            element={
              <PageTransition>
                <Workflow />
              </PageTransition>
            }
          />
        </Routes>
      </AnimatePresence>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <Header />
        <main className="flex-1">
          <AnimatedRoutes />
        </main>
      </div>
    </BrowserRouter>
  );
}

/**
 * Header with improved active-state styling and hover effects.
 */
function Header() {
  const baseLink =
    "relative px-3 py-2 rounded-xl text-[11px] font-medium tracking-wide uppercase transition-colors duration-200";

  const activeClasses =
    "bg-sky-500 text-slate-950 shadow-[0_0_18px_rgba(56,189,248,0.7)]";
  const inactiveClasses =
    "text-slate-300 hover:text-white hover:bg-slate-800/70";

  return (
    <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur flex items-center justify-between px-6 py-3 sticky top-0 z-30">
      {/* logo + name */}
      <div className="flex items-center gap-2">
        <div className="h-7 w-7 rounded-lg bg-sky-500/80 flex items-center justify-center text-xs font-bold shadow-[0_0_20px_rgba(56,189,248,0.6)]">
          SA
        </div>
        <span className="text-sm font-semibold tracking-wide">
          Sentinel AI
        </span>
      </div>

      {/* navigation pills */}
      <nav className="flex gap-2">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `${baseLink} ${isActive ? activeClasses : inactiveClasses}`
          }
        >
          Home
          {/* subtle active underline */}
          <span className="pointer-events-none absolute left-3 right-3 -bottom-1 h-[2px] rounded-full bg-sky-300/0 group-hover:bg-sky-300/60" />
        </NavLink>

        <NavLink
          to="/today"
          className={({ isActive }) =>
            `${baseLink} ${isActive ? activeClasses : inactiveClasses}`
          }
        >
          Today
        </NavLink>

        <NavLink
          to="/overall"
          className={({ isActive }) =>
            `${baseLink} ${isActive ? activeClasses : inactiveClasses}`
          }
        >
          Overall
        </NavLink>

        <NavLink
          to="/workflow"
          className={({ isActive }) =>
            `${baseLink} ${isActive ? activeClasses : inactiveClasses}`
          }
        >
          Workflow
        </NavLink>
      </nav>
    </header>
  );
}

export default App;
