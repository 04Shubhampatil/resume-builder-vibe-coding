import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Icon } from "@iconify/react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@heroui/react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { USER_API_END_POINT, GOOGLE_AUTH_API_END_POINT } from "../api";
import { useUser } from "../context/UserContext";

type FormType = "sign-up" | "sign-in";

type AuthFormProps = {
  type: FormType;
};

type AuthFormValues = {
  name?: string;
  email: string;
  password: string;
};

type ApiResponse = {
  message?: string;
  success?: boolean;
  user?: {
    name?: string;
    email: string;
  };
};

const authFormSchema = (type: FormType) =>
  z.object({
    name:
      type === "sign-up"
        ? z.string().trim().min(3, "Name must be at least 3 characters").max(30)
        : z.string().optional(),
    email: z.string().trim().email("Enter a valid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  });

const AuthForm = ({ type }: AuthFormProps) => {
  const [serverMessage, setServerMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const isSignUp = type === "sign-up";
  const loadingButtonLabel = isSignUp ? "Creating account..." : "Logging in...";

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useUser();

  const stateEmail = location.state?.email as string | undefined;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<AuthFormValues>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (stateEmail) {
      setValue("email", stateEmail);
    }
  }, [stateEmail, setValue]);

  const mutation = useMutation({
    mutationFn: async (payload: Record<string, string | undefined>) => {
      const endpoint = isSignUp ? `${USER_API_END_POINT}/register` : `${USER_API_END_POINT}/login`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        credentials: "include",
      });

      const result = (await response.json()) as ApiResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Something went wrong");
      }

      return result;
    },
    onSuccess: (data, variables) => {
      setServerMessage(data.message ?? "Success");

      if (isSignUp) {
        toast("Account created successfully! Please log in.");
        reset();
        navigate("/login", { state: { email: variables.email } });
      } else {
        toast("Welcome back! Login successful.");
        if (data.user) {
          login({ name: data.user.name, email: data.user.email });
        } else {
          login({ email: variables.email as string });
        }
        reset();
        navigate("/");
      }
    },
    onError: (error: Error) => {
      const errorMsg = error.message ?? "Network error. Please try again.";
      setFormError(errorMsg);
      toast(errorMsg);
    },
  });

  const onSubmit = (values: AuthFormValues) => {
    setFormError("");
    setServerMessage("");

    const schema = authFormSchema(type);
    const validation = schema.safeParse(values);

    if (!validation.success) {
      setFormError(validation.error.issues[0]?.message ?? "Please check the form");
      return;
    }

    const payload = isSignUp
      ? {
          name: validation.data.name,
          email: validation.data.email,
          password: validation.data.password,
        }
      : {
          email: validation.data.email,
          password: validation.data.password,
        };

    mutation.mutate(payload);
  };

  return (
    <div className="w-full max-w-[440px] glass-panel glass-panel-glow rounded-[32px] p-8 shadow-2xl flex flex-col items-center relative overflow-hidden transition-all duration-300">
      <div className="absolute -top-20 -left-20 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent pointer-events-none" />

      <div className="w-14 h-14 bg-white/[0.04] border border-white/[0.08] rounded-2xl flex items-center justify-center mb-5 shadow-inner backdrop-blur-md">
        <Icon
          icon={isSignUp ? "lucide:user-plus" : "lucide:lock"}
          className="text-2xl text-amber-400"
        />
      </div>

      <h2 className="text-2xl font-bold text-white mb-2 text-center tracking-tight">
        {isSignUp ? "Create an Account" : "Welcome Back"}
      </h2>
      <p className="text-zinc-400 text-sm text-center mb-8 leading-relaxed px-4">
        {isSignUp
          ? "Register to start scanning and optimizing your resume with AI."
          : "Enter your credentials to access your dashboard."}
      </p>

      <form className="w-full flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        {isSignUp && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-400 pl-1">Name</label>
            <div className="relative flex items-center">
              <Icon icon="lucide:user" className="absolute left-4 text-zinc-500 text-base" />
              <input
                type="text"
                placeholder="John Doe"
                className="w-full bg-zinc-900/60 border border-zinc-800 focus:border-amber-500 rounded-2xl pl-11 pr-4 py-3 text-white text-sm placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                {...register("name")}
              />
            </div>
            {errors.name && <span className="text-red-400 text-xs pl-2">{errors.name.message}</span>}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-400 pl-1">Email Address</label>
          <div className="relative flex items-center">
            <Icon icon="lucide:mail" className="absolute left-4 text-zinc-500 text-base" />
            <input
              type="email"
              placeholder="name@example.com"
              className="w-full bg-zinc-900/60 border border-zinc-800 focus:border-amber-500 rounded-2xl pl-11 pr-4 py-3 text-white text-sm placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
              {...register("email")}
            />
          </div>
          {errors.email && <span className="text-red-400 text-xs pl-2">{errors.email.message}</span>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-400 pl-1">Password</label>
          <div className="relative flex items-center">
            <Icon icon="lucide:key-round" className="absolute left-4 text-zinc-500 text-base" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="********"
              className="w-full bg-zinc-900/60 border border-zinc-800 focus:border-amber-500 rounded-2xl pl-11 pr-12 py-3 text-white text-sm placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <Icon
                icon={showPassword ? "lucide:eye-off" : "lucide:eye"}
                className="text-lg"
              />
            </button>
          </div>
          {errors.password && <span className="text-red-400 text-xs pl-2">{errors.password.message}</span>}
        </div>

        {formError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-3 flex items-center gap-2.5 text-red-400 text-xs mt-1 animate-pulse">
            <Icon icon="lucide:alert-circle" className="text-base shrink-0" />
            <span>{formError}</span>
          </div>
        )}
        {serverMessage && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-3 flex items-center gap-2.5 text-emerald-400 text-xs mt-1">
            <Icon icon="lucide:check-circle" className="text-base shrink-0" />
            <span>{serverMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full relative mt-2 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black font-semibold py-3.5 rounded-2xl shadow-lg shadow-amber-500/10 hover:shadow-amber-500/25 transition-all duration-300 disabled:opacity-75 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
        >
          {mutation.isPending ? (
            <>
              <Icon icon="lucide:loader-2" className="animate-spin text-lg" />
              <span>{loadingButtonLabel}</span>
            </>
          ) : (
            <span>{isSignUp ? "Create Account" : "Sign In"}</span>
          )}
        </button>
      </form>

      <div className="w-full flex items-center gap-4 my-6">
        <div className="flex-1 h-[1px] bg-zinc-800/80" />
        <span className="text-zinc-500 text-[10px] font-bold tracking-widest uppercase">OR</span>
        <div className="flex-1 h-[1px] bg-zinc-800/80" />
      </div>

      <button
        type="button"
        onClick={() => (window.location.href = GOOGLE_AUTH_API_END_POINT)}
        className="w-full bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 text-white font-medium py-3 px-4 rounded-2xl flex items-center justify-center gap-3 transition-all text-sm group"
      >
        <Icon icon="logos:google-icon" className="text-lg group-hover:scale-105 transition-transform" />
        <span>Continue with Google</span>
      </button>

      <div className="mt-8 text-center">
        {isSignUp ? (
          <p className="text-zinc-400 text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-amber-400 hover:text-amber-300 font-semibold underline decoration-amber-500/40 hover:decoration-amber-400 transition-colors"
            >
              Log In
            </Link>
          </p>
        ) : (
          <p className="text-zinc-400 text-sm">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-amber-400 hover:text-amber-300 font-semibold underline decoration-amber-500/40 hover:decoration-amber-400 transition-colors"
            >
              Create Account
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default AuthForm;
