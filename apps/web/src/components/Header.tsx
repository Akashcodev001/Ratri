import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ThemeToggle } from "./ThemeToggle";
import { Tv, AlertTriangle, LogOut, X, Menu } from "lucide-react";
import { Button } from "./ui/button";

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const isInRoom = location.pathname.startsWith("/r/");
  const isHome = location.pathname === "/";
  const [showExitModal, setShowExitModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleOpenLeaveModal = () => {
      if (isInRoom) {
        setShowExitModal(true);
      }
    };
    window.addEventListener("prompt-leave-room", handleOpenLeaveModal);
    return () => {
      window.removeEventListener("prompt-leave-room", handleOpenLeaveModal);
    };
  }, [isInRoom]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogoClick = (e: React.MouseEvent) => {
    if (isInRoom) {
      e.preventDefault();
      setShowExitModal(true);
    }
  };

  const handleConfirmExit = () => {
    setShowExitModal(false);
    navigate("/");
  };

  const handleCreateClick = () => {
    setMobileMenuOpen(false);
    if (isHome) {
      window.dispatchEvent(new CustomEvent("hero-trigger-create"));
    } else {
      navigate("/");
    }
  };

  const headerClasses = isHome && !scrolled
    ? "sticky top-0 z-50 w-full border-b border-transparent bg-transparent transition-[background-color,border-color,backdrop-filter] duration-200"
    : "sticky top-0 z-50 w-full border-b border-[hsl(var(--border))] bg-[hsl(var(--bg)/0.82)] backdrop-blur-md transition-[background-color,border-color,backdrop-filter] duration-200";

  return (
    <>
      {!isInRoom && (
        <header className={headerClasses}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            to="/"
            onClick={handleLogoClick}
            className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] rounded-lg"
          >
            <span className="w-8 h-8 rounded-lg bg-[hsl(var(--accent))] text-white flex items-center justify-center shadow-sm transition-transform duration-150 group-hover:scale-[1.04]">
              <Tv className="w-4 h-4 fill-current text-white" aria-hidden="true" />
            </span>
            <span className="font-display font-semibold text-[17px] tracking-[-0.02em] text-[hsl(var(--text))]">
              Ratri
            </span>
          </Link>

          {/* Center Navigation Links (Desktop) */}
          {!isInRoom && (
            <nav
              aria-label="Main navigation"
              className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[hsl(var(--text-secondary))]"
            >
              <Link
                to="/features"
                className="hover:text-[hsl(var(--text))] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] rounded"
              >
                Features
              </Link>
              <Link
                to="/guides"
                className="hover:text-[hsl(var(--text))] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] rounded"
              >
                Guides
              </Link>
              <Link
                to="/how-it-works"
                className="hover:text-[hsl(var(--text))] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] rounded"
              >
                How it works
              </Link>
              <Link
                to="/about"
                className="hover:text-[hsl(var(--text))] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] rounded"
              >
                About
              </Link>
            </nav>
          )}

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            {isInRoom && (
              <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-[hsl(var(--text-secondary))] mr-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>Connected</span>
              </div>
            )}
            <ThemeToggle />
            {!isInRoom && (
              <>
                <button
                  type="button"
                  onClick={handleCreateClick}
                  className="hidden sm:inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[hsl(var(--surface-elevated))] hover:bg-[hsl(var(--border))] border border-[hsl(var(--border-strong))] text-[hsl(var(--text))] text-[13px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))]"
                >
                  Create room
                </button>
                <button
                  type="button"
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={mobileMenuOpen}
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[hsl(var(--border))] text-[hsl(var(--text))] hover:bg-[hsl(var(--surface-elevated))] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))]"
                >
                  {mobileMenuOpen ? (
                    <X className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Menu className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {!isInRoom && mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[hsl(var(--border))] bg-[hsl(var(--bg)/0.96)] backdrop-blur-lg px-4 py-4 space-y-2"
          >
            <Link
              to="/features"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-[15px] font-medium text-[hsl(var(--text))] hover:bg-[hsl(var(--surface-elevated))]"
            >
              Features
            </Link>
            <Link
              to="/guides"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-[15px] font-medium text-[hsl(var(--text))] hover:bg-[hsl(var(--surface-elevated))]"
            >
              Guides
            </Link>
            <Link
              to="/how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-[15px] font-medium text-[hsl(var(--text))] hover:bg-[hsl(var(--surface-elevated))]"
            >
              How it works
            </Link>
            <Link
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-[15px] font-medium text-[hsl(var(--text))] hover:bg-[hsl(var(--surface-elevated))]"
            >
              About
            </Link>
            <button
              type="button"
              onClick={handleCreateClick}
              className="w-full mt-2 h-11 rounded-xl bg-[hsl(var(--text))] text-[hsl(var(--bg))] text-[15px] font-medium cursor-pointer"
            >
              Create a room
            </button>
          </nav>
        )}
        </header>
      )}

      {/* Exit Room Confirmation Modal */}
      {showExitModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-room-title"
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div className="bg-[#12151C] border border-white/15 w-full max-w-sm rounded-xl p-5 shadow-2xl space-y-4 text-left relative transform scale-100 transition-all">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-mono font-semibold uppercase tracking-wider">
                <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                <span>Disconnect</span>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setShowExitModal(false)}
                className="text-gray-400 hover:text-white p-1 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1">
              <h3 id="leave-room-title" className="font-semibold text-base text-white tracking-tight">
                Leave Watch Room?
              </h3>
              <p className="text-xs text-gray-300 leading-normal">
                Are you sure you want to leave this room? Your live call connection and chat session will end.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowExitModal(false)}
                className="h-8 text-xs font-semibold rounded-lg cursor-pointer border-white/20 bg-white/5 text-gray-100 hover:text-white hover:bg-white/15 hover:border-white/40 transition-all"
              >
                Stay in Room
              </Button>

              <Button
                size="sm"
                onClick={handleConfirmExit}
                className="h-8 text-xs font-semibold rounded-lg cursor-pointer bg-rose-600 hover:bg-rose-700 text-white gap-1.5 shadow-sm transition-all"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Leave Room
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
