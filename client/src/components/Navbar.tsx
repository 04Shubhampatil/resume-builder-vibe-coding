import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, LayoutDashboard, FileBadge2, LogOut, Menu, X } from "lucide-react";
import { useUser } from "../context/UserContext";

const Navbar = () => {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("mousedown", onClickOutside);
    return () => window.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const getInitials = (name?: string, email?: string) => {
    if (name) return name.charAt(0).toUpperCase();
    if (email) return email.charAt(0).toUpperCase();
    return "U";
  };

  return (
    <nav className="w-full border-b border-zinc-900 bg-[#030303]/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-xl flex items-center justify-center group-hover:scale-105 group-hover:rotate-3 transition-all duration-300 shadow-lg shadow-amber-500/10">
            <Sparkles className="w-4.5 h-4.5 text-black" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">
            Resume<span className="text-amber-400">AI</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            to="/builder"
            className="hidden md:inline-flex text-sm font-semibold text-zinc-400 hover:text-white transition-colors py-2"
          >
            Builder
          </Link>

          {!user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-zinc-400 hover:text-white font-medium text-sm px-3 py-2 transition-colors duration-200"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="font-semibold text-sm text-black bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 px-4 py-2 rounded-xl shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 transition-all duration-300"
              >
                Get Started
              </Link>
            </div>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-label="Open account menu"
                onClick={() => setMenuOpen((value) => !value)}
                className="flex items-center gap-3 rounded-full border border-zinc-800 bg-zinc-950/70 px-2.5 py-2 hover:border-zinc-700 transition-colors"
              >
                <span className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 text-black font-bold flex items-center justify-center">
                  {getInitials(user.name, user.email)}
                </span>
                <span className="hidden sm:flex flex-col items-start text-left pr-1">
                  <span className="text-sm font-semibold text-zinc-100 leading-tight">
                    {user.name || "Account"}
                  </span>
                  <span className="text-[11px] text-zinc-500 leading-tight">
                    {user.email}
                  </span>
                </span>
                {menuOpen ? <X className="w-4 h-4 text-zinc-400" /> : <Menu className="w-4 h-4 text-zinc-400" />}
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-3 w-[260px] overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl">
                  <div className="border-b border-zinc-900 px-4 py-4">
                    <p className="text-sm font-semibold text-zinc-100">{user.name || "Your account"}</p>
                    <p className="text-xs text-zinc-500 mt-0.5 truncate">{user.email}</p>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/dashboard");
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/[0.04] hover:text-white transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-zinc-400" />
                      <span>ATS Dashboard</span>
                    </button>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/builder");
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/[0.04] hover:text-white transition-colors"
                    >
                      <FileBadge2 className="w-4 h-4 text-zinc-400" />
                      <span>Resume Builder</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                    >
                      <LogOut className="w-4 h-4 text-red-400" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
