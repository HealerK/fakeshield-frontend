import { Shield, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-slate-800">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-md">
              <Shield className="size-5 text-white" />
            </div>
            <span className="text-white text-lg font-semibold">
              Fake<span className="text-blue-400">Shield</span>
            </span>
          </div>

          {/* Links — only real destinations; dead "#" links frustrate users */}
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {[
              { label: "Home", href: "#home" },
              { label: "Analyze", href: "#analyze" },
              { label: "How It Works", href: "#how-it-works" },
              { label: "Statistics", href: "#statistics" },
            ].map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <p>© 2026 FakeShield. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <Sparkles className="size-3.5 text-blue-400" />
            Powered by AI • Fighting misinformation since 2025
          </p>
        </div>
      </div>
    </footer>
  );
}
