import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { Tractor, LogIn } from "lucide-react";
import { authService } from "../services/authService";
import { toast } from "react-hot-toast";
import { UserRole } from "../types";

export function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const defaultRole = (searchParams.get("role") as UserRole) || "farmer";

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const profile = await authService.signInWithGoogle(defaultRole);
      toast.success(`Welcome back, ${profile.name}!`);
      if (profile.role === "farmer") {
        navigate("/farmer-dashboard");
      } else {
        navigate("/owner-dashboard");
      }
    } catch (error) {
      toast.error("Failed to login. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-16 w-16 bg-green-100 rounded-2xl mb-4">
            <Tractor className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">{t.nav.login}</h2>
          <p className="text-gray-500 mt-2">Sign in to access your SmartKrishi account</p>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-all disabled:opacity-50"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
            className="h-5 w-5"
          />
          {loading ? "Signing in..." : "Continue with Google"}
        </button>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-500">
            Don't have an account?{" "}
            <button
              onClick={() => navigate("/signup")}
              className="text-green-600 font-semibold hover:underline"
            >
              {t.nav.signup} here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Signup() {
  const [role, setRole] = useState<UserRole>("farmer");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  
  React.useEffect(() => {
    const r = searchParams.get("role") as UserRole;
    if (r) setRole(r);
  }, [searchParams]);

  const handleGoogleSignup = async () => {
    setLoading(true);
    try {
      const profile = await authService.signInWithGoogle(role);
      toast.success(`Welcome to SmartKrishi, ${profile.name}!`);
      if (profile.role === "farmer") {
        navigate("/farmer-dashboard");
      } else {
        navigate("/owner-dashboard");
      }
    } catch (error) {
      toast.error("Failed to sign up. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-16 w-16 bg-green-100 rounded-2xl mb-4">
            <Tractor className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">{t.nav.signup}</h2>
          <p className="text-gray-500 mt-2">Join the SmartKrishi community today</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => setRole("farmer")}
            className={`p-4 rounded-xl border-2 transition-all text-center ${
              role === "farmer"
                ? "border-green-600 bg-green-50 text-green-700"
                : "border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200"
            }`}
          >
            <div className="font-bold">{t.common.farmer}</div>
            <div className="text-xs">I want to rent</div>
          </button>
          <button
            onClick={() => setRole("owner")}
            className={`p-4 rounded-xl border-2 transition-all text-center ${
              role === "owner"
                ? "border-green-600 bg-green-50 text-green-700"
                : "border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200"
            }`}
          >
            <div className="font-bold">{t.common.owner}</div>
            <div className="text-xs">I want to provide</div>
          </button>
        </div>

        <button
          onClick={handleGoogleSignup}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-all disabled:opacity-50"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
            className="h-5 w-5"
          />
          {loading ? "Creating account..." : "Sign up with Google"}
        </button>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-500">
            Already have an account?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-green-600 font-semibold hover:underline"
            >
              {t.nav.login} here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
