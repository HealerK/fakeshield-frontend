import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "motion/react";
import { Shield, Moon, Sun, Heart, Clock, Menu, X } from "lucide-react";
import { Separator } from "./ui/separator";
import { Favorite } from "./FavoritesModal";
import { HistoryItem } from "./HistoryModal";

interface NavbarProps {
  favorites: Favorite[];
  setShowFavModal: (value: boolean) => void;
  recentAnalyses: HistoryItem[];
  setShowHistoryModal: (value: boolean) => void;
}

export function Navbar({
  favorites,
  setShowFavModal,
  recentAnalyses,
  setShowHistoryModal,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  // Every link must resolve to a real section id on the page — dead anchors
  // (e.g. a missing #about) silently no-op and erode trust in the nav.
  const links = [
    { label: "Home", href: "#home" },
    { label: "Analyze", href: "#analyze" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Statistics", href: "#statistics" },
  ];

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-lg border-b border-slate-100 dark:bg-slate-950/95 dark:border-slate-800"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5 group">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-500 rounded-xl blur-sm opacity-40 group-hover:opacity-60 transition-opacity" />
            <div className="relative flex items-center justify-center w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-md">
              <Shield className="size-5 text-white" />
            </div>
          </div>
          <span
            className={`text-xl font-semibold tracking-tight transition-colors ${scrolled ? "text-slate-900 dark:text-slate-100" : "text-white"}`}
          >
            Fake<span className="text-blue-400">Shield</span>
          </span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all hover:bg-white/10 ${
                scrolled
                  ? "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-800"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => setShowFavModal(true)}
            className={`p-2 rounded-lg transition-colors relative ${
              scrolled
                ? "text-slate-600 hover:text-red-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-red-400 dark:hover:bg-slate-800"
                : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
            aria-label="View favorites"
            title={`Saved: ${favorites.length}`}
          >
            <Heart className="size-5 fill-current" />
            {favorites.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                {favorites.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setShowHistoryModal(true)}
            className={`p-2 rounded-lg transition-colors relative ${
              scrolled
                ? "text-slate-600 hover:text-blue-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-blue-400 dark:hover:bg-slate-800"
                : "text-white/80 hover:text-white hover:bg-white/10"
            }`}
            aria-label="View history"
            title={`History: ${recentAnalyses.length}`}
          >
            <Clock className="size-5" />
            {recentAnalyses.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-[10px] font-bold text-white">
                {recentAnalyses.length}
              </span>
            )}
          </button>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            aria-label="Toggle dark mode"
          >
            {mounted ? (
              theme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )
            ) : (
              <Sun className="size-4" />
            )}
          </button>
          <a
            href="#analyze"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors shadow-md shadow-blue-600/25"
          >
            Analyze Now
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 rounded-lg"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X
              className={`size-5 ${scrolled ? "text-slate-700 dark:text-slate-200" : "text-white"}`}
            />
          ) : (
            <Menu
              className={`size-5 ${scrolled ? "text-slate-700 dark:text-slate-200" : "text-white"}`}
            />
          )}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-slate-100 shadow-xl dark:bg-slate-950 dark:border-slate-800"
          >
            <div className="px-6 py-4 flex flex-col gap-1">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="px-4 py-3 rounded-lg text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-200 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-all"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <Separator className="my-2" />
              <div className="flex items-center gap-2 px-4 py-1">
                <button
                  onClick={() => setShowFavModal(true)}
                  className="flex-1 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
                >
                  ♥ Saved ({favorites.length})
                </button>
                <button
                  onClick={() => setShowHistoryModal(true)}
                  className="flex-1 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
                >
                  History ({recentAnalyses.length})
                </button>
              </div>
              <button
                onClick={toggleTheme}
                className="px-4 py-3 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 text-left dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {mounted
                  ? theme === "dark"
                    ? "Light mode"
                    : "Dark mode"
                  : "Theme"}
              </button>
              <a
                href="#analyze"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-3 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors text-center"
              >
                Analyze Now
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
