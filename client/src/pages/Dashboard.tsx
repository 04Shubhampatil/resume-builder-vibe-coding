import { useState } from "react";
import { useLocation, Navigate, useNavigate } from "react-router-dom";
import { Card, Button, Chip } from "@heroui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  RotateCcw,
  AlertTriangle,
  Sparkles,
  LayoutGrid,
  AlertCircle,
  TrendingUp,
  ShieldAlert,
  XCircle,
  CheckCircle2,
  ListChecks,
  Check,
} from "lucide-react";

type AnalysisData = {
  atsScore: number;
  summary?: string;
  strengths?: string[];
  missingKeywords?: string[];
  errors: { category: string; message: string }[];
  improvements: { section: string; action: string }[];
};

const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state?.analysisData as AnalysisData | undefined;
  const [activeTab, setActiveTab] = useState<"overview" | "issues" | "improvements">("overview");

  if (!data) {
    return <Navigate to="/" replace />;
  }

  const scoreColor = data.atsScore >= 80 ? "#10b981" : data.atsScore >= 60 ? "#f59e0b" : "#ef4444";

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05
      }
    }
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
  } as const;

  const getScoreLabel = (score: number) => {
    if (score >= 80) return { label: "Excellent Optimization", desc: "Your resume is highly aligned with modern ATS parsing standards. Minimal changes are needed to pass recruiters' initial automated screening." };
    if (score >= 60) return { label: "Needs Fine Tuning", desc: "Your resume contains structure or keyword gaps that might hold you back. Review the suggestions below to maximize your visibility." };
    return { label: "Low ATS Match Probability", desc: "Critical formatting errors or keyword issues are preventing accurate scanning. Rectify these items immediately to increase callback rates." };
  };

  const scoreMeta = getScoreLabel(data.atsScore);
  const topStrengths = data.strengths ?? [];
  const missingKeywords = data.missingKeywords ?? [];

  return (
    <div className="w-full max-w-6xl mx-auto py-12 px-6 relative bg-[#070707]">
      {/* Fonts: matches the scan theme used across the app */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        .font-display { font-family: 'Space Grotesk', 'Inter', sans-serif; }
        .font-tech { font-family: 'JetBrains Mono', monospace; }
      `}</style>

      {/* Glow Backdrops */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-amber-500/[0.05] rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-amber-700/[0.05] rounded-full blur-[120px] pointer-events-none"></div>

      <motion.div
        className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 relative z-10"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-sm font-semibold mb-3 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Scan new document</span>
          </button>
          <h1 className="font-display text-4xl font-bold text-white tracking-tight">Resume ATS Audit Report</h1>
          <p className="text-zinc-400 mt-1.5">Here is the exhaustive AI analysis of your resume and ATS formatting checks.</p>
        </div>

        <Button
          onPress={() => navigate("/")}
          className="bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-white font-semibold rounded-xl px-5 py-2.5 transition-all text-sm shrink-0 flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Upload Another</span>
        </Button>
      </motion.div>

      {/* Grid containing Circular Score & Summaries */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12 relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {/* Score Ring Card */}
        <motion.div variants={itemVariants} className="lg:col-span-1">
          <Card className="h-full bg-zinc-950/70 backdrop-blur-xl border border-white/[0.06] p-8 flex flex-col items-center justify-center rounded-[32px] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/[0.01] rounded-full blur-2xl pointer-events-none"></div>

            <h2 className="font-tech text-zinc-400 font-medium text-xs tracking-widest uppercase mb-6">ATS Compatibility</h2>

            {/* Custom Circular SVG ring with drop shadow glow */}
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
                <motion.circle
                  cx="60" cy="60" r="52" fill="none"
                  stroke={scoreColor} strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="327"
                  initial={{ strokeDashoffset: 327 }}
                  animate={{ strokeDashoffset: 327 - (data.atsScore / 100) * 327 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  style={{ filter: `drop-shadow(0 0 6px ${scoreColor}50)` }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-5xl font-bold text-white tracking-tighter">{data.atsScore}</span>
                <span className="font-tech text-[10px] text-zinc-500 font-medium tracking-widest uppercase mt-0.5">SCORE / 100</span>
              </div>
            </div>

            <div className="text-center mt-6 px-2">
              <h3 className="text-lg font-bold text-white mb-1.5" style={{ color: scoreColor }}>
                {scoreMeta.label}
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {scoreMeta.desc}
              </p>
            </div>
          </Card>
        </motion.div>

        {/* Stats and Tab Navigation Panel */}
        <motion.div variants={itemVariants} className="lg:col-span-2 flex flex-col gap-6 justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Card className="bg-zinc-950/70 backdrop-blur-xl border border-white/[0.06] p-6 rounded-2xl flex flex-row items-center gap-5 shadow-xl">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-white">{data.errors.length}</p>
                <p className="font-tech text-[11px] font-medium text-zinc-500 uppercase tracking-wider">Critical Issues Found</p>
              </div>
            </Card>

            <Card className="bg-zinc-950/70 backdrop-blur-xl border border-white/[0.06] p-6 rounded-2xl flex flex-row items-center gap-5 shadow-xl">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-white">{data.improvements.length}</p>
                <p className="font-tech text-[11px] font-medium text-zinc-500 uppercase tracking-wider">Improvements Offered</p>
              </div>
            </Card>
          </div>

          {/* Tab Selection */}
          <div className="bg-zinc-950/70 backdrop-blur-xl rounded-2xl border border-white/[0.06] p-1.5 flex gap-1 mt-2">
            <button
              onClick={() => setActiveTab("overview")}
              className={`flex-1 py-3 text-center rounded-xl text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${activeTab === "overview"
                ? "bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-md shadow-amber-500/15"
                : "text-zinc-400 hover:text-zinc-200"
                }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Overview</span>
            </button>
            <button
              onClick={() => setActiveTab("issues")}
              className={`flex-1 py-3 text-center rounded-xl text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${activeTab === "issues"
                ? "bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-md shadow-amber-500/15"
                : "text-zinc-400 hover:text-zinc-200"
                }`}
            >
              <AlertCircle className="w-4 h-4" />
              <span>Issues ({data.errors.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("improvements")}
              className={`flex-1 py-3 text-center rounded-xl text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${activeTab === "improvements"
                ? "bg-gradient-to-r from-amber-400 to-orange-500 text-black shadow-md shadow-amber-500/15"
                : "text-zinc-400 hover:text-zinc-200"
                }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Fixes ({data.improvements.length})</span>
            </button>
          </div>
        </motion.div>
      </motion.div>

      {/* Tab Contents */}
      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <Card className="bg-zinc-950/70 backdrop-blur-xl border border-white/[0.06] p-6 rounded-2xl">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-red-400" />
                  <span>Key Risk Areas</span>
                </h3>
                {data.errors.length > 0 ? (
                  <ul className="flex flex-col gap-3.5">
                    {data.errors.slice(0, 3).map((err, idx) => (
                      <li key={idx} className="flex gap-3 text-sm text-zinc-300">
                        <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-zinc-200 block mb-0.5">{err.category}</strong>
                          <span className="text-zinc-400 text-xs">{err.message}</span>
                        </div>
                      </li>
                    ))}
                    {data.errors.length > 3 && (
                      <button
                        onClick={() => setActiveTab("issues")}
                        className="text-xs text-amber-400 hover:text-amber-300 font-semibold self-start mt-2 hover:underline"
                      >
                        + View all {data.errors.length} issues
                      </button>
                    )}
                  </ul>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> No critical parsing issues!
                    </p>
                    {missingKeywords.length > 0 ? (
                      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500 mb-3">Missing Keywords</p>
                        <div className="flex flex-wrap gap-2">
                          {missingKeywords.slice(0, 8).map((keyword) => (
                            <span key={keyword} className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs text-red-200">
                              {keyword}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </Card>

              <Card className="bg-zinc-950/70 backdrop-blur-xl border border-white/[0.06] p-6 rounded-2xl">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <ListChecks className="w-5 h-5 text-amber-400" />
                  <span>Top Optimization Actions</span>
                </h3>
                {data.improvements.length > 0 ? (
                  <ul className="flex flex-col gap-3.5">
                    {data.improvements.slice(0, 3).map((imp, idx) => (
                      <li key={idx} className="flex gap-3 text-sm text-zinc-300">
                        <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-tech inline-block px-1.5 py-0.5 text-[9px] font-medium text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded uppercase tracking-wider mb-1">
                            {imp.section}
                          </span>
                          <span className="text-zinc-300 block text-xs">{imp.action}</span>
                        </div>
                      </li>
                    ))}
                    {data.improvements.length > 3 && (
                      <button
                        onClick={() => setActiveTab("improvements")}
                        className="text-xs text-amber-400 hover:text-amber-300 font-semibold self-start mt-2 hover:underline"
                      >
                        + View all {data.improvements.length} improvements
                      </button>
                    )}
                  </ul>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-zinc-400">No improvements generated.</p>
                    {topStrengths.length > 0 ? (
                      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500 mb-3">Strengths</p>
                        <ul className="space-y-2 text-sm text-zinc-300">
                          {topStrengths.slice(0, 4).map((strength, index) => (
                            <li key={`${strength}-${index}`}>• {strength}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {activeTab === "issues" && (
            <motion.div
              key="issues-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-4"
            >
              {data.errors.length > 0 ? (
                data.errors.map((error, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Card className="bg-zinc-950/70 backdrop-blur-xl border-l-4 border-l-red-500 border border-white/[0.06] p-5 rounded-2xl flex flex-col sm:flex-row sm:items-start gap-4 shadow-md">
                      <div className="w-9 h-9 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                        <XCircle className="w-4.5 h-4.5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2.5 mb-1.5">
                          <h4 className="font-bold text-white text-base">{error.category}</h4>
                          <Chip size="sm" className="font-tech bg-red-500/15 border border-red-500/20 text-red-400 text-[9px] font-medium tracking-wider uppercase rounded-md">Error</Chip>
                        </div>
                        <p className="text-zinc-300 text-sm leading-relaxed">{error.message}</p>
                      </div>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <div className="text-center p-12 bg-zinc-950/70 backdrop-blur-xl rounded-[32px] border border-white/[0.06]">
                  <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-white mb-1">Excellent Structural Integrity</h4>
                  <p className="text-zinc-500 text-sm">No critical issues or warnings were flagged on this resume!</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "improvements" && (
            <motion.div
              key="improvements-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {data.improvements.length > 0 ? (
                <div className="bg-zinc-950/70 backdrop-blur-xl border border-white/[0.06] rounded-3xl overflow-hidden shadow-2xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-800/80 bg-zinc-950/50">
                        <th className="font-tech text-zinc-400 font-medium text-[11px] uppercase tracking-wider px-6 py-4 w-1/4">Section</th>
                        <th className="font-tech text-zinc-400 font-medium text-[11px] uppercase tracking-wider px-6 py-4">Actionable Suggestion</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.improvements.map((improvement, idx) => (
                        <tr key={idx} className="border-b border-zinc-900/60 hover:bg-white/[0.02] transition-all">
                          <td className="px-6 py-5 align-top">
                            <Chip size="sm" className="font-tech bg-amber-500/10 border border-amber-500/20 text-amber-400 font-medium text-[9px] tracking-wider uppercase rounded-md">{improvement.section}</Chip>
                          </td>
                          <td className="text-zinc-200 text-sm px-6 py-5 align-top leading-relaxed">
                            {improvement.action}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-zinc-500 text-center py-10">No improvement actions generated.</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Dashboard;
