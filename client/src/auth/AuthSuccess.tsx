import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Sparkles } from "lucide-react";
import { useUser } from "../context/UserContext";

const AuthSuccess = () => {
  const navigate = useNavigate();
  const { refreshUser } = useUser();
  const [message, setMessage] = useState("Completing sign in...");

  useEffect(() => {
    const completeSignIn = async () => {
      try {
        setMessage("Verifying your session...");
        await refreshUser();
        setMessage("Login complete. Redirecting...");
        setTimeout(() => {
          navigate("/", { replace: true });
        }, 700);
      } catch {
        navigate("/login", { replace: true });
      }
    };

    void completeSignIn();
  }, [navigate, refreshUser]);

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-6 py-12 bg-[#050505] relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-md w-full rounded-[32px] border border-white/[0.08] bg-zinc-950/80 backdrop-blur-xl p-8 text-center shadow-2xl">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-5 text-amber-400">
          <Sparkles className="w-7 h-7" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Google sign-in</h1>
        <p className="mt-3 text-sm text-zinc-400 leading-relaxed">{message}</p>
        <div className="mt-6 flex items-center justify-center gap-2 text-amber-300 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Securing your session</span>
        </div>
      </div>
    </div>
  );
};

export default AuthSuccess;
