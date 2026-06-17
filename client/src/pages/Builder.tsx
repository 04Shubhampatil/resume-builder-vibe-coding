import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Save, Trash2, Printer, Download, Sparkles, Wand2 } from "lucide-react";
import { toast } from "@heroui/react";
import { useUser } from "../context/UserContext";
import { RESUME_API_END_POINT } from "../api";

type ExperienceItem = {
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
};

type EducationItem = {
  school: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
};

type ResumeState = {
  title: string;
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    address: string;
    linkedin: string;
    github: string;
  };
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skillsText: string;
};

type AnalysisData = {
  atsScore: number;
  summary: string;
  strengths: string[];
  missingKeywords: string[];
  errors: { category: string; message: string }[];
  improvements: { section: string; action: string }[];
};

const emptyExperience = (): ExperienceItem => ({
  company: "",
  position: "",
  location: "",
  startDate: "",
  endDate: "",
  current: false,
  description: "",
});

const emptyEducation = (): EducationItem => ({
  school: "",
  degree: "",
  location: "",
  startDate: "",
  endDate: "",
});

const storageKey = "resume-builder-draft";
const analysisStorageKey = "resume-ai-response";

const defaultState = (name = "", email = ""): ResumeState => ({
  title: "Professional Resume",
  personalInfo: {
    name,
    email,
    phone: "",
    address: "",
    linkedin: "",
    github: "",
  },
  summary: "",
  experience: [emptyExperience()],
  education: [emptyEducation()],
  skillsText: "",
});

const Builder = () => {
  const { user } = useUser();
  const location = useLocation();
  const [form, setForm] = useState<ResumeState>(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        return JSON.parse(saved) as ResumeState;
      } catch {
        return defaultState();
      }
    }
    return defaultState(user?.name || "", user?.email || "");
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string>("");
  const [activeSection, setActiveSection] = useState<"form" | "preview">("form");
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);

  useEffect(() => {
    const fetchResume = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`${RESUME_API_END_POINT}/me`, {
          credentials: "include",
        });

        if (response.ok) {
          const data = (await response.json()) as {
            success?: boolean;
            resume?: {
              title?: string;
              personalInfo?: ResumeState["personalInfo"];
              summary?: string;
              experience?: ExperienceItem[];
              education?: EducationItem[];
              skills?: string[];
            };
          };

          if (data.success && data.resume) {
            setForm({
              title: data.resume.title || "Professional Resume",
              personalInfo: {
                name: data.resume.personalInfo?.name || user?.name || "",
                email: data.resume.personalInfo?.email || user?.email || "",
                phone: data.resume.personalInfo?.phone || "",
                address: data.resume.personalInfo?.address || "",
                linkedin: data.resume.personalInfo?.linkedin || "",
                github: data.resume.personalInfo?.github || "",
              },
              summary: data.resume.summary || "",
              experience: data.resume.experience?.length ? data.resume.experience : [emptyExperience()],
              education: data.resume.education?.length ? data.resume.education : [emptyEducation()],
              skillsText: data.resume.skills?.join(", ") || "",
            });
            setLastSavedAt(new Date().toLocaleString());
            return;
          }
        }
      } catch {
        // Fall back to the local draft below.
      } finally {
        setIsLoading(false);
      }

      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          setForm(JSON.parse(saved) as ResumeState);
        } catch {
          setForm(defaultState(user?.name || "", user?.email || ""));
        }
      }
    };

    void fetchResume();
  }, [user?.email, user?.name]);

  useEffect(() => {
    const routeState = location.state as { analysisData?: AnalysisData } | null;
    const nextAnalysis =
      routeState?.analysisData ||
      (() => {
        const saved = localStorage.getItem(analysisStorageKey);
        if (!saved) return null;
        try {
          return JSON.parse(saved) as AnalysisData;
        } catch {
          return null;
        }
      })();

    if (nextAnalysis) {
      setAnalysisData(nextAnalysis);
      console.log("Builder AI response:", nextAnalysis);
      localStorage.setItem(analysisStorageKey, JSON.stringify(nextAnalysis));
    }
  }, [location.state]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(form));
  }, [form]);

  const skillList = useMemo(
    () =>
      form.skillsText
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    [form.skillsText]
  );

  const updateField = (path: string, value: string) => {
    setForm((prev) => {
      const next = structuredClone(prev) as ResumeState;
      const segments = path.split(".");
      let cursor: Record<string, unknown> = next as unknown as Record<string, unknown>;
      for (let index = 0; index < segments.length - 1; index += 1) {
        cursor = cursor[segments[index]] as Record<string, unknown>;
      }
      cursor[segments[segments.length - 1]] = value;
      return next;
    });
  };

  const updateExperience = (index: number, field: keyof ExperienceItem, value: string | boolean) => {
    setForm((prev) => {
      const experience = prev.experience.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      );
      return { ...prev, experience };
    });
  };

  const updateEducation = (index: number, field: keyof EducationItem, value: string) => {
    setForm((prev) => {
      const education = prev.education.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      );
      return { ...prev, education };
    });
  };

  const saveResume = async () => {
    setIsSaving(true);
    try {
      const response = await fetch(`${RESUME_API_END_POINT}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          title: form.title,
          personalInfo: form.personalInfo,
          summary: form.summary,
          experience: form.experience.filter((item) => item.company || item.position || item.description),
          education: form.education.filter((item) => item.school || item.degree),
          skills: skillList,
        }),
      });

      const data = (await response.json()) as { success?: boolean; message?: string };

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not save resume");
      }

      setLastSavedAt(new Date().toLocaleString());
      toast("Resume saved successfully.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save resume");
    } finally {
      setIsSaving(false);
    }
  };

  const downloadDraft = () => {
    const blob = new Blob([JSON.stringify({ ...form, skills: skillList }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${form.title.replace(/\s+/g, "-").toLowerCase() || "resume"}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const resetForm = () => {
    setForm(defaultState(user?.name || "", user?.email || ""));
    toast("Draft cleared.");
  };

  return (
    <main className="w-full max-w-7xl mx-auto px-6 py-10">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-semibold uppercase tracking-[0.2em] mb-4">
            <Wand2 className="w-3.5 h-3.5" />
            Resume Builder
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">Build a resume that reads cleanly and looks sharp.</h1>
          <p className="text-zinc-400 mt-3 max-w-3xl">
            Draft once, preview instantly, and save your resume to the backend so it stays with your account.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button onClick={() => setActiveSection("form")} className={`px-4 py-2 rounded-xl text-sm font-semibold border ${activeSection === "form" ? "bg-amber-400 text-black border-amber-300" : "bg-zinc-950 text-zinc-300 border-zinc-800"}`}>
            Edit
          </button>
          <button onClick={() => setActiveSection("preview")} className={`px-4 py-2 rounded-xl text-sm font-semibold border ${activeSection === "preview" ? "bg-amber-400 text-black border-amber-300" : "bg-zinc-950 text-zinc-300 border-zinc-800"}`}>
            Preview
          </button>
          <button onClick={saveResume} disabled={isSaving || isLoading} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-bold text-sm disabled:opacity-60">
            <Save className="w-4 h-4" />
            {isSaving ? "Saving..." : "Save Resume"}
          </button>
        </div>
      </div>

      {analysisData ? (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-[28px] border border-amber-500/20 bg-amber-500/[0.06] p-5 md:p-6 shadow-xl"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-300">
                AI Resume Response
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white">
                Your scan result is ready in Builder.
              </h2>
              <p className="mt-2 max-w-3xl text-sm text-zinc-300 leading-relaxed">
                I kept the AI response here so you can review it while editing your resume.
                The response is also written to the browser console and saved in local storage.
              </p>
            </div>
            <div className="rounded-2xl border border-amber-500/20 bg-black/20 px-4 py-3 text-sm text-amber-200">
              <span className="block text-[11px] uppercase tracking-[0.2em] text-amber-300/80">
                ATS Score
              </span>
              <span className="text-2xl font-bold">{analysisData.atsScore}</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-4">
              <h3 className="text-sm font-semibold text-white">Summary</h3>
              <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
                {analysisData.summary || "No summary returned from the AI service."}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.06] bg-black/20 p-4">
              <h3 className="text-sm font-semibold text-white">Top Strengths</h3>
              <ul className="mt-2 space-y-1 text-sm text-zinc-300">
                {analysisData.strengths.length > 0 ? (
                  analysisData.strengths.slice(0, 4).map((item, index) => (
                    <li key={`${item}-${index}`}>• {item}</li>
                  ))
                ) : (
                  <li>No strengths were returned.</li>
                )}
              </ul>
            </div>
          </div>
        </motion.section>
      ) : null}

      <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-6">
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${activeSection === "preview" ? "xl:order-2" : ""} bg-zinc-950/75 border border-white/[0.06] rounded-[28px] p-6 md:p-8 shadow-2xl`}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">Editor</h2>
              <p className="text-zinc-500 text-sm">Everything is stored locally until you hit save.</p>
            </div>
            <div className="text-right text-xs text-zinc-500">
              <p>{isLoading ? "Loading your draft..." : lastSavedAt ? `Last saved ${lastSavedAt}` : "Draft ready"}</p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Resume Title" value={form.title} onChange={(value) => setForm((prev) => ({ ...prev, title: value }))} />
              <Field label="Full Name" value={form.personalInfo.name} onChange={(value) => updateField("personalInfo.name", value)} />
              <Field label="Email" value={form.personalInfo.email} onChange={(value) => updateField("personalInfo.email", value)} />
              <Field label="Phone" value={form.personalInfo.phone} onChange={(value) => updateField("personalInfo.phone", value)} />
              <Field label="Address" value={form.personalInfo.address} onChange={(value) => updateField("personalInfo.address", value)} className="md:col-span-2" />
              <Field label="LinkedIn" value={form.personalInfo.linkedin} onChange={(value) => updateField("personalInfo.linkedin", value)} />
              <Field label="GitHub" value={form.personalInfo.github} onChange={(value) => updateField("personalInfo.github", value)} />
            </div>

            <section>
              <SectionHeader title="Summary" count={`${form.summary.length} chars`} onAdd={undefined} />
              <textarea
                value={form.summary}
                onChange={(event) => setForm((prev) => ({ ...prev, summary: event.target.value }))}
                rows={5}
                className="mt-3 w-full rounded-2xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none focus:border-amber-400/60"
                placeholder="Write a short, outcome-focused summary."
              />
            </section>

            <section>
              <SectionHeader title="Experience" onAdd={() => setForm((prev) => ({ ...prev, experience: [...prev.experience, emptyExperience()] }))} />
              <div className="mt-3 space-y-4">
                {form.experience.map((item, index) => (
                  <div key={index} className="rounded-2xl border border-zinc-800 bg-white/[0.02] p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Company" value={item.company} onChange={(value) => updateExperience(index, "company", value)} />
                      <Field label="Position" value={item.position} onChange={(value) => updateExperience(index, "position", value)} />
                      <Field label="Location" value={item.location} onChange={(value) => updateExperience(index, "location", value)} />
                      <Field label="Description" value={item.description} onChange={(value) => updateExperience(index, "description", value)} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Field label="Start Date" type="month" value={item.startDate} onChange={(value) => updateExperience(index, "startDate", value)} />
                      <Field label="End Date" type="month" value={item.endDate} onChange={(value) => updateExperience(index, "endDate", value)} disabled={item.current} />
                      <label className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-sm text-zinc-300">
                        <input
                          type="checkbox"
                          checked={item.current}
                          onChange={(event) => updateExperience(index, "current", event.target.checked)}
                        />
                        Current role
                      </label>
                    </div>
                    <textarea
                      value={item.description}
                      onChange={(event) => updateExperience(index, "description", event.target.value)}
                      rows={4}
                      className="w-full rounded-2xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none focus:border-amber-400/60"
                      placeholder="Use impact-driven bullets with metrics."
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, experience: prev.experience.filter((_, itemIndex) => itemIndex !== index) || [emptyExperience()] }))}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300 hover:bg-red-500/15"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <SectionHeader title="Education" onAdd={() => setForm((prev) => ({ ...prev, education: [...prev.education, emptyEducation()] }))} />
              <div className="mt-3 space-y-4">
                {form.education.map((item, index) => (
                  <div key={index} className="rounded-2xl border border-zinc-800 bg-white/[0.02] p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="School" value={item.school} onChange={(value) => updateEducation(index, "school", value)} />
                      <Field label="Degree" value={item.degree} onChange={(value) => updateEducation(index, "degree", value)} />
                      <Field label="Location" value={item.location} onChange={(value) => updateEducation(index, "location", value)} />
                      <Field label="End Date" type="month" value={item.endDate} onChange={(value) => updateEducation(index, "endDate", value)} />
                      <Field label="Start Date" type="month" value={item.startDate} onChange={(value) => updateEducation(index, "startDate", value)} />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, education: prev.education.filter((_, itemIndex) => itemIndex !== index) || [emptyEducation()] }))}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300 hover:bg-red-500/15"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <SectionHeader title="Skills" />
              <textarea
                value={form.skillsText}
                onChange={(event) => setForm((prev) => ({ ...prev, skillsText: event.target.value }))}
                rows={3}
                className="mt-3 w-full rounded-2xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none focus:border-amber-400/60"
                placeholder="Type skills separated by commas, such as React, TypeScript, Node.js"
              />
            </section>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={saveResume} disabled={isSaving || isLoading} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3 text-sm font-bold text-black disabled:opacity-60">
              <Save className="w-4 h-4" />
              {isSaving ? "Saving..." : "Save Resume"}
            </button>
            <button onClick={downloadDraft} className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-zinc-900">
              <Download className="w-4 h-4" />
              Download Draft
            </button>
            <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-zinc-900">
              <Printer className="w-4 h-4" />
              Print / PDF
            </button>
            <button onClick={resetForm} className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-zinc-900">
              Reset Draft
            </button>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${activeSection === "form" ? "xl:order-2" : ""} bg-zinc-950/75 border border-white/[0.06] rounded-[28px] p-6 md:p-8 shadow-2xl sticky top-24 h-fit`}
        >
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">Live Preview</h2>
              <p className="text-zinc-500 text-sm">A polished, ATS-friendly layout with your current content.</p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              Draft
            </div>
          </div>

          <div className="rounded-[24px] border border-zinc-800 bg-[#0b0b0b] p-6 shadow-inner">
            <div className="border-b border-zinc-800 pb-4 mb-4">
              <h3 className="text-3xl font-bold text-white tracking-tight">{form.personalInfo.name || "Your Name"}</h3>
              <p className="text-amber-300 font-semibold mt-1">{form.title}</p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-400">
                <span>{form.personalInfo.email || "email@example.com"}</span>
                <span>{form.personalInfo.phone || "+1 000 000 0000"}</span>
                <span>{form.personalInfo.address || "City, Country"}</span>
              </div>
            </div>

            <PreviewSection title="Summary" body={form.summary || "A concise profile summary will appear here."} />

            <PreviewSection title="Experience">
              <div className="space-y-4">
                {form.experience.filter((item) => item.company || item.position || item.description).map((item, index) => (
                  <div key={index}>
                    <div className="flex items-baseline justify-between gap-3">
                      <div>
                        <h4 className="text-white font-semibold">{item.position || "Role Title"}</h4>
                        <p className="text-zinc-400 text-sm">{item.company || "Company Name"}{item.location ? ` • ${item.location}` : ""}</p>
                      </div>
                      <p className="text-xs text-zinc-500 shrink-0">{item.current ? "Present" : item.endDate || "End"}</p>
                    </div>
                    <p className="mt-2 text-sm text-zinc-300 leading-relaxed">{item.description || "Achievement details will show here."}</p>
                  </div>
                ))}
              </div>
            </PreviewSection>

            <PreviewSection title="Education">
              <div className="space-y-3">
                {form.education.filter((item) => item.school || item.degree).map((item, index) => (
                  <div key={index}>
                    <h4 className="text-white font-semibold">{item.degree || "Degree"}</h4>
                    <p className="text-zinc-400 text-sm">{item.school || "School"}{item.location ? ` • ${item.location}` : ""}</p>
                  </div>
                ))}
              </div>
            </PreviewSection>

            <PreviewSection title="Skills">
              <div className="flex flex-wrap gap-2">
                {skillList.length > 0 ? skillList.map((skill) => (
                  <span key={skill} className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-200">
                    {skill}
                  </span>
                )) : (
                  <span className="text-sm text-zinc-500">Add comma-separated skills to see them here.</span>
                )}
              </div>
            </PreviewSection>
          </div>
        </motion.section>
      </div>
    </main>
  );
};

const Field = ({
  label,
  value,
  onChange,
  type = "text",
  className = "",
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  className?: string;
  disabled?: boolean;
}) => (
  <label className={`flex flex-col gap-2 ${className}`}>
    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{label}</span>
    <input
      type={type}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      className="rounded-2xl border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm text-white outline-none focus:border-amber-400/60 disabled:opacity-60"
    />
  </label>
);

const SectionHeader = ({
  title,
  count,
  onAdd,
}: {
  title: string;
  count?: string;
  onAdd?: () => void;
}) => (
  <div className="flex items-center justify-between gap-3">
    <div>
      <h3 className="text-lg font-bold text-white">{title}</h3>
      {count ? <p className="text-xs text-zinc-500 mt-1">{count}</p> : null}
    </div>
    {onAdd ? (
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-sm font-semibold text-amber-200 hover:bg-amber-500/15"
      >
        <Plus className="w-4 h-4" />
        Add
      </button>
    ) : null}
  </div>
);

const PreviewSection = ({
  title,
  body,
  children,
}: {
  title: string;
  body?: string;
  children?: ReactNode;
}) => (
  <section className="mb-5 last:mb-0">
    <h4 className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300 mb-3">{title}</h4>
    {body ? <p className="text-sm text-zinc-300 leading-relaxed">{body}</p> : children}
  </section>
);

export default Builder;
