import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Icon } from "@iconify/react";
import { Card, Button, toast } from "@heroui/react";
import { useUser } from "../context/UserContext";

type Session = {
  id: number;
  device: string;
  ip: string;
  location: string;
  isCurrent: boolean;
  date: string;
};

const Profile = () => {
  const { user, updateUser } = useUser();
  const navigate = useNavigate();

  // Local state for personal info form
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [isSavingInfo, setIsSavingInfo] = useState(false);

  // Local state for Two-Factor Authentication
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Local state for preferences
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    analysisAlerts: true,
    weeklyInsights: false,
  });

  // Local state for Active Sessions
  const [sessions, setSessions] = useState<Session[]>([
    { id: 1, device: "Chrome on Windows 11", ip: "192.168.1.84", location: "Mumbai, India", isCurrent: true, date: "Active now" },
    { id: 2, device: "Safari on iPhone 15 Pro", ip: "103.45.2.19", location: "Mumbai, India", isCurrent: false, date: "2 hours ago" },
    { id: 3, device: "Firefox on macOS Sonoma", ip: "198.51.100.12", location: "San Francisco, USA", isCurrent: false, date: "3 days ago" }
  ]);

  // Local state for Password Modal
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const getInitials = (userName?: string, userEmail?: string) => {
    if (userName) return userName.charAt(0).toUpperCase();
    if (userEmail) return userEmail.charAt(0).toUpperCase();
    return "U";
  };

  const handleSaveInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast("Please enter a valid email address.");
      return;
    }
    setIsSavingInfo(true);
    setTimeout(() => {
      updateUser({ name, email });
      setIsSavingInfo(false);
      toast("Profile information updated successfully!");
    }, 1000);
  };

  const handlePasswordChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast("Please fill out all password fields.");
      return;
    }
    if (newPassword.length < 6) {
      toast("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast("New passwords do not match.");
      return;
    }
    
    setIsChangingPassword(true);
    setTimeout(() => {
      setIsChangingPassword(false);
      setIsPasswordModalOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast("Password changed successfully!");
    }, 1500);
  };

  const handleRevokeSession = (id: number) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    toast("Session revoked successfully.");
  };

  const togglePreference = (key: keyof typeof preferences) => {
    setPreferences((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      toast("Preferences saved.");
      return updated;
    });
  };

  const handleToggle2FA = (val: boolean) => {
    setTwoFactorEnabled(val);
    toast(val ? "Two-Factor Authentication enabled." : "Two-Factor Authentication disabled.");
  };

  // Framer Motion Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100, damping: 15 } },
  };

  // Custom switch sub-component
  const PremiumSwitch = ({ 
    checked, 
    onChange, 
    label, 
    description 
  }: { 
    checked: boolean; 
    onChange: (val: boolean) => void; 
    label: string; 
    description?: string; 
  }) => {
    return (
      <div className="flex items-center justify-between py-3 group/switch">
        <div className="flex flex-col gap-0.5">
          <span className="text-zinc-200 text-sm font-semibold group-hover/switch:text-white transition-colors">{label}</span>
          {description && <span className="text-zinc-500 text-xs">{description}</span>}
        </div>
        <button
          type="button"
          onClick={() => onChange(!checked)}
          className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-300 focus:outline-none relative shrink-0 ${
            checked ? "bg-violet-600" : "bg-zinc-800"
          }`}
          aria-label={label}
        >
          <motion.div
            layout
            className="w-5 h-5 rounded-full bg-white shadow-md"
            animate={{ x: checked ? 20 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        </button>
      </div>
    );
  };

  return (
    <div className="w-full min-h-screen bg-[#050505] text-zinc-100 py-12 px-6 relative overflow-hidden">
      {/* Background Soft Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-600/5 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] bg-fuchsia-600/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-5xl mx-auto relative z-10">
        
        {/* Navigation back and header title */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-sm font-semibold mb-3 group"
          >
            <Icon icon="lucide:arrow-left" className="group-hover:-translate-x-0.5 transition-transform" />
            <span>Go Back</span>
          </button>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Account Settings</h1>
          <p className="text-zinc-400 mt-1">Manage your credentials, preferences, and track resume scanning activities.</p>
        </motion.div>

        {/* Large Profile Header Banner Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="w-full bg-[#0D0D0D] border border-white/6 rounded-3xl p-6 md:p-8 mb-10 shadow-2xl relative overflow-hidden"
        >
          {/* Accent Glow Background */}
          <div className="absolute -right-24 -top-24 w-60 h-60 bg-violet-600/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
            {/* Gradient Avatar */}
            <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-violet-500 shrink-0 shadow-lg shadow-violet-500/20">
              <div className="w-full h-full bg-[#0D0D0D] rounded-full flex items-center justify-center">
                <span className="text-white font-black text-3xl tracking-tight bg-gradient-to-tr from-white to-zinc-400 bg-clip-text text-transparent">
                  {getInitials(user?.name, user?.email)}
                </span>
              </div>
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                <h2 className="text-2xl font-black text-white leading-tight">
                  {user?.name || "Account User"}
                </h2>
                <div className="inline-flex items-center gap-1.5 self-center sm:self-auto px-2.5 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-[10px] font-bold text-violet-400 uppercase tracking-widest">
                  <Icon icon="lucide:zap" className="text-[11px]" />
                  <span>{user?.accountType || "Pro Member"}</span>
                </div>
              </div>
              <p className="text-zinc-400 text-sm mb-3 font-medium">{user?.email}</p>
              
              <div className="flex flex-wrap justify-center sm:justify-start gap-x-6 gap-y-2 text-xs text-zinc-500 font-semibold">
                <div className="flex items-center gap-1.5">
                  <Icon icon="lucide:calendar" className="text-base text-zinc-600" />
                  <span>Joined {user?.joinDate || "June 2026"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Icon icon="lucide:shield-check" className="text-base text-emerald-500" />
                  <span className="text-emerald-500/90">Verified Account</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Sections Grid Layout */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          
          {/* Section 1: Personal Information */}
          <motion.div variants={itemVariants} className="flex flex-col">
            <Card className="flex-1 bg-[#0D0D0D] border border-white/6 rounded-[24px] p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center shadow-inner">
                    <Icon icon="lucide:user" className="text-lg" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Personal Information</h3>
                </div>

                <form onSubmit={handleSaveInfo} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-400 pl-1 uppercase tracking-wider">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full bg-zinc-950/60 border border-zinc-800 focus:border-violet-500 rounded-2xl px-4 py-3 text-white text-sm placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500/10 transition-all font-medium"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-zinc-400 pl-1 uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-zinc-950/60 border border-zinc-800 focus:border-violet-500 rounded-2xl px-4 py-3 text-white text-sm placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500/10 transition-all font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-1">
                    <div className="bg-zinc-950/40 border border-zinc-900 rounded-2xl p-3 flex flex-col gap-0.5">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Join Date</span>
                      <span className="text-zinc-300 text-xs font-semibold">{user?.joinDate || "June 2026"}</span>
                    </div>
                    <div className="bg-zinc-950/40 border border-zinc-900 rounded-2xl p-3 flex flex-col gap-0.5">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Account Type</span>
                      <span className="text-violet-400 text-xs font-bold">{user?.accountType || "Pro Member"}</span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    isDisabled={isSavingInfo}
                    className="w-full bg-violet-600 hover:bg-violet-500 text-white font-bold py-3 px-4 rounded-2xl transition-all duration-300 shadow-lg shadow-violet-500/15 flex items-center justify-center gap-2 text-sm mt-3"
                  >
                    {isSavingInfo ? (
                      <>
                        <Icon icon="lucide:loader-2" className="animate-spin text-lg" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>Save Personal Info</span>
                    )}
                  </Button>
                </form>
              </div>
            </Card>
          </motion.div>

          {/* Section 2: Resume Statistics */}
          <motion.div variants={itemVariants} className="flex flex-col">
            <Card className="flex-1 bg-[#0D0D0D] border border-white/6 rounded-[24px] p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center shadow-inner">
                    <Icon icon="lucide:bar-chart-3" className="text-lg" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Resume Statistics</h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Total Resumes */}
                  <div className="bg-[#050505] border border-white/4 rounded-2xl p-4.5 relative group hover:border-violet-500/25 transition-all">
                    <div className="absolute top-3 right-3 text-violet-500/30 text-2xl group-hover:scale-110 transition-transform">
                      <Icon icon="lucide:file-text" />
                    </div>
                    <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-1">Resumes Analyzed</p>
                    <p className="text-white text-2xl font-black">12</p>
                    <p className="text-[10px] text-zinc-500 font-medium mt-1">Limit: Unlimited scans</p>
                  </div>

                  {/* ATS Score Average */}
                  <div className="bg-[#050505] border border-white/4 rounded-2xl p-4.5 relative group hover:border-violet-500/25 transition-all flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-1">Avg ATS Score</p>
                        <p className="text-white text-2xl font-black">84%</p>
                      </div>
                      
                      {/* Mini Radial SVG Chart */}
                      <div className="relative w-9 h-9 shrink-0">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="3" />
                          <circle 
                            cx="18" cy="18" r="15" fill="none" 
                            stroke="#7C3AED" strokeWidth="3" 
                            strokeLinecap="round"
                            strokeDasharray="94.2"
                            strokeDashoffset={94.2 - (84 / 100) * 94.2}
                            style={{ filter: "drop-shadow(0 0 3px #7C3AED80)" }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-[8px] text-violet-400 font-bold">84</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-[10px] text-emerald-400 font-semibold mt-2 flex items-center gap-1">
                      <Icon icon="lucide:trending-up" />
                      <span>Strong parse range</span>
                    </p>
                  </div>

                  {/* Interviews Gained */}
                  <div className="bg-[#050505] border border-white/4 rounded-2xl p-4.5 relative group hover:border-violet-500/25 transition-all">
                    <div className="absolute top-3 right-3 text-emerald-400/40 text-2xl group-hover:scale-110 transition-transform">
                      <Icon icon="lucide:sparkles" />
                    </div>
                    <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-1">Interviews Gained</p>
                    <p className="text-white text-2xl font-black">4</p>
                    <p className="text-[10px] text-zinc-500 font-medium mt-1">From scanned applications</p>
                  </div>

                  {/* Last Analysis Date */}
                  <div className="bg-[#050505] border border-white/4 rounded-2xl p-4.5 relative group hover:border-violet-500/25 transition-all">
                    <div className="absolute top-3 right-3 text-zinc-600 text-2xl">
                      <Icon icon="lucide:clock" />
                    </div>
                    <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-1">Last Analyzed</p>
                    <p className="text-white text-lg font-black mt-1">June 16, 2026</p>
                    <p className="text-[10px] text-zinc-500 font-medium mt-1.5">1 day ago</p>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Section 3: Security */}
          <motion.div variants={itemVariants} className="flex flex-col">
            <Card className="flex-1 bg-[#0D0D0D] border border-white/6 rounded-[24px] p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center shadow-inner">
                    <Icon icon="lucide:shield-alert" className="text-lg" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Security & Login</h3>
                </div>

                <div className="flex flex-col gap-4">
                  {/* Change Password Trigger */}
                  <div className="bg-zinc-950/40 border border-zinc-900 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 group">
                    <div>
                      <h4 className="text-zinc-200 text-sm font-semibold group-hover:text-white transition-colors">Account Password</h4>
                      <p className="text-zinc-500 text-xs mt-0.5">Last changed 2 months ago</p>
                    </div>
                    <Button
                      onPress={() => setIsPasswordModalOpen(true)}
                      className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 hover:text-white font-bold text-xs rounded-xl px-4 py-2 transition-all"
                    >
                      Change Password
                    </Button>
                  </div>

                  {/* Two-Factor Authentication Switch */}
                  <div className="bg-zinc-950/40 border border-zinc-900 rounded-2xl px-4 py-1.5">
                    <PremiumSwitch
                      checked={twoFactorEnabled}
                      onChange={handleToggle2FA}
                      label="Two-Factor Authentication"
                      description="Add secondary code protection upon credentials login."
                    />
                  </div>

                  {/* Active Sessions */}
                  <div className="flex flex-col gap-2.5">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-1">Active Sessions</span>
                    
                    <div className="flex flex-col gap-2">
                      <AnimatePresence initial={false}>
                        {sessions.map((sess) => (
                          <motion.div
                            key={sess.id}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0, overflow: "hidden", transition: { duration: 0.2 } }}
                            className="bg-[#050505] border border-white/4 rounded-xl p-3 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex gap-2.5 items-center min-w-0">
                              <Icon 
                                icon={sess.device.includes("iPhone") ? "lucide:smartphone" : "lucide:laptop"} 
                                className={`text-lg shrink-0 ${sess.isCurrent ? "text-violet-500" : "text-zinc-600"}`} 
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-zinc-200 truncate flex items-center gap-1.5">
                                  <span>{sess.device}</span>
                                  {sess.isCurrent && (
                                    <span className="px-1.5 py-0.5 text-[8px] bg-violet-600/20 border border-violet-500/30 text-violet-400 font-extrabold uppercase rounded tracking-wider">Current</span>
                                  )}
                                </p>
                                <p className="text-[10px] text-zinc-500 font-medium mt-0.5 truncate">{sess.ip} • {sess.location}</p>
                              </div>
                            </div>

                            {!sess.isCurrent && (
                              <button
                                onClick={() => handleRevokeSession(sess.id)}
                                className="text-zinc-500 hover:text-red-400 transition-colors font-bold text-xs p-1 shrink-0 group"
                                aria-label={`Revoke session for ${sess.device}`}
                              >
                                <Icon icon="lucide:x-circle" className="text-lg group-hover:scale-105 transition-transform" />
                              </button>
                            )}
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Section 4: Preferences */}
          <motion.div variants={itemVariants} className="flex flex-col">
            <Card className="flex-1 bg-[#0D0D0D] border border-white/6 rounded-[24px] p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center shadow-inner">
                    <Icon icon="lucide:settings-2" className="text-lg" />
                  </div>
                  <h3 className="text-lg font-bold text-white">General Preferences</h3>
                </div>

                <div className="flex flex-col bg-zinc-950/40 border border-zinc-900 rounded-2xl px-5 py-2">
                  <PremiumSwitch
                    checked={preferences.emailNotifications}
                    onChange={() => togglePreference("emailNotifications")}
                    label="Email Notifications"
                    description="Receive profile summaries and security check reports."
                  />
                  <div className="h-[1px] bg-zinc-900"></div>
                  <PremiumSwitch
                    checked={preferences.analysisAlerts}
                    onChange={() => togglePreference("analysisAlerts")}
                    label="Instant Analysis Alerts"
                    description="Get notified in-app the moment resume parsing finishes."
                  />
                  <div className="h-[1px] bg-zinc-900"></div>
                  <PremiumSwitch
                    checked={preferences.weeklyInsights}
                    onChange={() => togglePreference("weeklyInsights")}
                    label="Weekly Insights Digest"
                    description="Summarized recommendations for optimizing application layouts."
                  />
                </div>

                <div className="bg-violet-600/5 border border-violet-500/10 rounded-2xl p-4.5 mt-6 flex items-start gap-3">
                  <Icon icon="lucide:sparkles" className="text-violet-400 text-lg shrink-0 mt-0.5 animate-pulse" />
                  <div className="text-xs">
                    <h5 className="font-bold text-violet-400 mb-0.5">Need customized analytics?</h5>
                    <p className="text-zinc-400 leading-relaxed font-medium">As a Pro member, you have early access to premium beta tools. Stay tuned for automatic job-matching reports based on scanned files.</p>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

        </motion.div>

      </div>

      {/* Password Modal (Overlay) */}
      <AnimatePresence>
        {isPasswordModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
            {/* Modal Backdrop Click */}
            <motion.div 
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPasswordModalOpen(false)}
            />

            {/* Modal Box */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="w-full max-w-md bg-[#0D0D0D] border border-white/6 rounded-3xl p-6 shadow-2xl relative z-10 overflow-hidden"
            >
              {/* Highlight Effect */}
              <div className="absolute -top-16 -left-16 w-32 h-32 bg-violet-600/10 rounded-full blur-2xl pointer-events-none"></div>

              <div className="flex justify-between items-center mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center">
                    <Icon icon="lucide:key-round" className="text-base" />
                  </div>
                  <h4 className="font-bold text-white text-base">Change Password</h4>
                </div>
                <button 
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="text-zinc-500 hover:text-white transition-colors"
                >
                  <Icon icon="lucide:x" className="text-lg" />
                </button>
              </div>

              <form onSubmit={handlePasswordChangeSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400 pl-1 uppercase tracking-wider">Current Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-zinc-950/60 border border-zinc-800 focus:border-violet-500 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400 pl-1 uppercase tracking-wider">New Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-zinc-950/60 border border-zinc-800 focus:border-violet-500 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400 pl-1 uppercase tracking-wider">Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-zinc-950/60 border border-zinc-800 focus:border-violet-500 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none transition-all"
                  />
                </div>

                <div className="flex gap-3 mt-3">
                  <Button
                    type="button"
                    onClick={() => setIsPasswordModalOpen(false)}
                    className="flex-1 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white font-bold text-sm py-3 rounded-2xl transition-all"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    isDisabled={isChangingPassword}
                    className="flex-1 bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm py-3 rounded-2xl transition-all shadow-md shadow-violet-500/15 flex items-center justify-center gap-2"
                  >
                    {isChangingPassword ? (
                      <>
                        <Icon icon="lucide:loader-2" className="animate-spin text-base" />
                        <span>Updating...</span>
                      </>
                    ) : (
                      <span>Update Password</span>
                    )}
                  </Button>
                </div>
              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Profile;
