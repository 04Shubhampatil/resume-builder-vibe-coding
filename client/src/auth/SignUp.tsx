import AuthForm from '../components/AuthForm';

const SignUp = () => {
  return (
    <div className="flex-1 w-full min-h-[calc(100vh-64px)] py-12 px-6 flex flex-col items-center justify-center relative overflow-hidden bg-[#050505]">
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-amber-500/8 rounded-full blur-[130px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/3 -translate-y-1/2 w-[420px] h-[420px] bg-orange-600/8 rounded-full blur-[110px] pointer-events-none"></div>

      <div className="relative z-10 w-full flex justify-center">
        <AuthForm type="sign-up" />
      </div>
    </div>
  );
};

export default SignUp;
