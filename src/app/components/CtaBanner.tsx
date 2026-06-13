import { motion } from "motion/react";
import { Zap } from "lucide-react";

export function CtaBanner() {
  return (
    <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `radial-gradient(circle at 25% 50%, white 1px, transparent 1px), radial-gradient(circle at 75% 50%, white 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />
      <div className="relative max-w-3xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Fight Misinformation?
          </h2>
          <p className="text-blue-100 mb-8 text-lg">
            Paste any headline, article, or link and see exactly which words
            make it trustworthy — or not.
          </p>
          <a
            href="#analyze"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition-all shadow-xl hover:-translate-y-0.5"
          >
            <Zap className="size-4" />
            Analyze an Article
          </a>
        </motion.div>
      </div>
    </section>
  );
}
