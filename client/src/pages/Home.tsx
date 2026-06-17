import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, ProgressBar } from "@heroui/react";
import { useMutation } from "@tanstack/react-query";
import { AI_API_END_POINT } from "../api";
import { toast } from "@heroui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ScanLine,
  UploadCloud,
  FileText,
  Loader2,
  ShieldCheck,
  Zap,
  FileCheck2,
  Gauge,
  AlertTriangle,
  CheckCircle2,
  X,
  Sparkles,
} from "lucide-react";

const Home = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  const loadingMessages = [
    "Reading file and parsing content...",
    "Extracting metadata and layout structures...",
    "Comparing keywords against ATS benchmarks...",
    "Evaluating experience formatting & alignment...",
    "Identifying critical section errors...",
    "Generating actionable improvements...",
  ];

  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("resume", file);

      const response = await fetch(`${AI_API_END_POINT}/generate`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to analyze resume");
      }
      return response.json();
    },
    onSuccess: (data) => {
      console.log("AI resume response:", data);
      localStorage.setItem("resume-ai-response", JSON.stringify(data));
      toast("Resume analyzed successfully!");
      navigate("/dashboard", { state: { analysisData: data } });
    },
    onError: (error: Error) => {
      toast(error.message || "An error occurred");
    },
  });

  // Cycle loading messages when scan is in progress
  useEffect(() => {
    let interval: any;
    if (mutation.isPending) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [mutation.isPending]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const validTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];
      if (
        validTypes.includes(file.type) ||
        file.name.endsWith(".pdf") ||
        file.name.endsWith(".doc") ||
        file.name.endsWith(".docx")
      ) {
        setSelectedFile(file);
      } else {
        toast("Invalid file type. Please upload PDF or Word documents.");
      }
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      mutation.mutate(selectedFile);
    }
  };

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto py-16 px-6 flex flex-col items-center justify-center relative bg-[#070707]">
      {/* Fonts: a technical display face for headlines, monospace for scan/log text */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        .font-display { font-family: 'Space Grotesk', 'Inter', sans-serif; }
        .font-tech { font-family: 'JetBrains Mono', monospace; }
      `}</style>

      {/* Ambient background glow, warm amber instead of blue/purple */}
      <div className="absolute top-10 right-0 w-[480px] h-[480px] bg-amber-500/[0.06] rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[420px] h-[420px] bg-amber-700/[0.05] rounded-full blur-[130px] pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)",
          backgroundSize: "100% 3px",
        }}
      />

      {/* Hero */}
      <div className="text-center mb-10 relative z-10 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/[0.08] border border-amber-500/20 mb-6"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-60 animate-ping" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-400" />
          </span>
          <ScanLine className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-tech text-[11px] font-medium text-amber-300/90 uppercase tracking-widest">
            Powered by Gemini
          </span>
        </motion.div>

        <motion.h1
          className="font-display text-4xl md:text-6xl font-bold text-zinc-50 mb-6 tracking-tight leading-[1.05]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          Pass the{" "}
          <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 bg-clip-text text-transparent">
            scan.
          </span>
          <br />
          Land the interview.
        </motion.h1>

        <motion.p
          className="text-zinc-400 text-lg max-w-2xl mx-auto leading-relaxed mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Upload your resume and see exactly what an ATS sees: keyword gaps,
          formatting traps, and the precise fixes that move you to the top of
          the pile.
        </motion.p>

        <motion.div
          className="flex flex-wrap items-center justify-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-xs text-zinc-400">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400/80" />
            Processed privately
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-xs text-zinc-400">
            <Zap className="w-3.5 h-3.5 text-amber-400/80" />
            Results in seconds
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-xs text-zinc-400">
            <FileCheck2 className="w-3.5 h-3.5 text-amber-400/80" />
            PDF, DOC &amp; DOCX
          </span>
        </motion.div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/builder")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-sm text-zinc-200 hover:bg-white/[0.06] transition-colors"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            Build a Resume
          </button>
        </div>
      </div>

      {/* Upload card */}
      <motion.div
        className="w-full max-w-2xl relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35 }}
      >
        <Card className="w-full rounded-[28px] p-6 md:p-8 shadow-2xl relative overflow-hidden bg-zinc-950/70 backdrop-blur-xl border border-white/[0.06]">
          <div
            className={`relative border-2 border-dashed rounded-2xl p-10 md:p-14 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer overflow-hidden ${isDragActive
                ? "border-amber-400/60 bg-amber-500/[0.04] scale-[0.99]"
                : selectedFile
                  ? "border-amber-500/30 bg-amber-500/[0.02]"
                  : "border-zinc-800 hover:border-zinc-700 hover:bg-white/[0.02]"
              }`}
            onDrop={handleDrop}
            onDragOver={handleDrag}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onClick={() => !mutation.isPending && fileInputRef.current?.click()}
          >
            {/* Signature element: a scanning sweep, idle and intensified while analyzing */}
            <motion.div
              className="absolute left-0 right-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(251,191,36,0.9), transparent)",
                boxShadow: "0 0 12px rgba(251,191,36,0.6)",
              }}
              animate={{ top: ["0%", "100%"] }}
              transition={{
                duration: mutation.isPending ? 1.4 : 3.2,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              disabled={mutation.isPending}
            />

            <AnimatePresence mode="wait">
              {!selectedFile ? (
                <motion.div
                  key="empty-state"
                  className="flex flex-col items-center text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center mb-5 shadow-inner">
                    <UploadCloud className="w-7 h-7 text-zinc-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">
                    Drag and drop your file here
                  </h3>
                  <p className="text-zinc-500 text-sm mb-4">
                    or click to browse from folders
                  </p>

                  <div className="flex gap-2.5 font-tech">
                    <span className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-400 font-medium uppercase tracking-wider">
                      PDF
                    </span>
                    <span className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-400 font-medium uppercase tracking-wider">
                      DOCX
                    </span>
                    <span className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-400 font-medium uppercase tracking-wider">
                      DOC
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="file-state"
                  className="flex flex-col items-center text-center w-full"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-2xl flex items-center justify-center mb-5 shadow-lg">
                    <FileText className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-1.5 truncate max-w-sm">
                    {selectedFile.name}
                  </h3>
                  <p className="font-tech text-zinc-500 text-xs mb-6">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>

                  {!mutation.isPending && (
                    <div className="flex gap-3">
                      <Button
                        size="md"
                        variant="ghost"
                        className="font-semibold text-zinc-400 hover:text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                        }}
                      >
                        <X className="w-4 h-4 mr-1" />
                        Remove
                      </Button>
                      <Button
                        size="lg"
                        className="font-bold bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black px-8 rounded-xl shadow-lg shadow-amber-500/20 transition-all duration-300"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpload();
                        }}
                      >
                        Scan My Resume
                      </Button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {mutation.isPending && (
              <motion.div
                className="w-full max-w-md mt-6 flex flex-col gap-4 items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                  <p className="font-tech text-sm text-amber-300/90 text-center">
                    &gt; {loadingMessages[loadingStep]}
                  </p>
                </div>
                <ProgressBar
                  isIndeterminate
                  aria-label="Analyzing resume..."
                  className="w-full"
                />
              </motion.div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* What we check */}
      <motion.div
        className="w-full max-w-4xl mt-20 relative z-10"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <p className="font-tech text-center text-[11px] uppercase tracking-widest text-zinc-500 mb-6">
          What gets checked
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-white/[0.06] bg-white/[0.02] rounded-2xl p-6 flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Gauge className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-bold text-zinc-200">
              ATS Match Score
            </h4>
            <p className="text-zinc-500 text-sm leading-relaxed">
              See your match rate against real parsing rules: keyword
              density, structure, and formatting accuracy.
            </p>
          </div>

          <div className="border border-white/[0.06] bg-white/[0.02] rounded-2xl p-6 flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-bold text-zinc-200">
              Structural Auditing
            </h4>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Instantly spot invisible formatting issues, unsupported
              layouts, and text-box traps that break automated parsers.
            </p>
          </div>

          <div className="border border-white/[0.06] bg-white/[0.02] rounded-2xl p-6 flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h4 className="text-lg font-bold text-zinc-200">
              Actionable Guides
            </h4>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Get a section-by-section breakdown with direct rewrites for
              weak bullet points, ready to paste in.
            </p>
          </div>
        </div>
      </motion.div>
    </main>
  );
};

export default Home;
