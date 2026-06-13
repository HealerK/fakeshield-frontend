import { motion } from "motion/react";
import { FileText, Zap, CheckCircle } from "lucide-react";

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-20 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-950"
    >
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-3">
            How It Works
          </h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            A transparent, three-step pipeline — from raw text to an
            explainable credibility report.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connector line */}
          <div className="hidden md:block absolute top-10 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-blue-200 via-blue-400 to-blue-200 dark:from-blue-900 dark:via-blue-600 dark:to-blue-900 -z-0" />

          {[
            {
              step: "01",
              icon: FileText,
              title: "Submit Content",
              desc: "Paste article text, a headline, or a URL to the content you want to verify.",
              color: "blue",
            },
            {
              step: "02",
              icon: Zap,
              title: "AI Analysis",
              desc: "An LSTM deep-learning model classifies the text, while LIME identifies the exact words that drove the verdict.",
              color: "indigo",
            },
            {
              step: "03",
              icon: CheckCircle,
              title: "Get Results",
              desc: "Receive a credibility score, highlighted explanation, and stylistic signals like clickbait markers.",
              color: "emerald",
            },
          ].map(({ step, icon: Icon, title, desc, color }, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-8 shadow-sm text-center group hover:shadow-lg hover:-translate-y-1 transition-all"
            >
              <div
                className={`absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-md ${
                  color === "blue"
                    ? "bg-blue-600"
                    : color === "indigo"
                      ? "bg-indigo-600"
                      : "bg-emerald-600"
                }`}
              >
                {step}
              </div>
              <div
                className={`inline-flex p-4 rounded-2xl mb-5 mt-3 ${
                  color === "blue"
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                    : color === "indigo"
                      ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                      : "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                }`}
              >
                <Icon className="size-7" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-3">
                {title}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
