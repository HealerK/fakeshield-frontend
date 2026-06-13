import { motion } from "motion/react";
import { BrainCircuit, ScanSearch, Languages, Ruler } from "lucide-react";

export function StatsSection() {
  return (
    <section id="statistics" className="py-20 bg-white dark:bg-slate-900">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-3">
            The Model at a Glance
          </h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            FakeShield combines a deep-learning classifier with transparent,
            word-level explanations — so you can see why a verdict was made.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* TODO: replace "Accuracy" sub-text with your real held-out test
              metrics from the Colab training notebook before submission. */}
          {[
            {
              icon: BrainCircuit,
              value: "LSTM",
              label: "Deep-Learning Architecture",
              sub: "Keras / TensorFlow sequence model",
              color: "blue",
            },
            {
              icon: ScanSearch,
              value: "LIME",
              label: "Explainable Verdicts",
              sub: "Word-level attribution per prediction",
              color: "indigo",
            },
            {
              icon: Languages,
              value: "Auto",
              label: "Language Detection",
              sub: "Non-English text translated before analysis",
              color: "emerald",
            },
            {
              icon: Ruler,
              value: "500",
              label: "Token Context Window",
              sub: "Max sequence length, as trained",
              color: "purple",
            },
          ].map(({ icon: Icon, value, label, sub, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all overflow-hidden"
            >
              <div
                className={`absolute top-0 right-0 w-24 h-24 rounded-full -translate-y-8 translate-x-8 opacity-10 ${
                  color === "blue"
                    ? "bg-blue-500"
                    : color === "indigo"
                      ? "bg-indigo-500"
                      : color === "emerald"
                        ? "bg-emerald-500"
                        : "bg-purple-500"
                }`}
              />
              <div
                className={`inline-flex p-2.5 rounded-xl mb-4 ${
                  color === "blue"
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                    : color === "indigo"
                      ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                      : color === "emerald"
                        ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                        : "bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"
                }`}
              >
                <Icon className="size-5" />
              </div>
              <div className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                {value}
              </div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {label}
              </div>
              <div className="text-xs text-slate-400 dark:text-slate-500">
                {sub}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
