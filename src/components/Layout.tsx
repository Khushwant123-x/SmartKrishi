import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Tractor, User, LogOut, LayoutDashboard, Search, Calendar, Languages } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { authService } from "../services/authService";
import { useLanguage } from "../contexts/LanguageContext";
import { cn } from "../lib/utils";

export function Navbar() {
  const { profile, isAuthenticated } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await authService.logout();
    navigate("/");
  };

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "hi" : "en");
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <Tractor className="h-8 w-8 text-green-600" />
              <span className="text-xl font-bold text-gray-900">SmartKrishi</span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              title={language === "en" ? "Switch to Hindi" : "अंग्रेजी में बदलें"}
            >
              <Languages className="h-4 w-4 text-green-600" />
              <span>{language === "en" ? "हिन्दी" : "English"}</span>
            </button>

            {isAuthenticated ? (
              <>
                <Link
                  to={profile?.role === "farmer" ? "/farmer-dashboard" : "/owner-dashboard"}
                  className="text-gray-600 hover:text-green-600 flex items-center gap-1 text-sm font-medium"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {t.nav.dashboard}
                </Link>
                <div className="h-8 w-px bg-gray-200" />
                <div className="flex items-center gap-2">
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-semibold text-gray-900">{profile?.name}</span>
                    <span className="text-xs text-gray-500 capitalize">
                      {profile?.role === "farmer" ? t.common.farmer : t.common.owner}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    title={t.nav.logout}
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-600 hover:text-green-600"
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/signup"
                  className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                >
                  {t.nav.getStarted}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-grow">{children}</main>
      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} SmartKrishi Platform. {t.home.heroSubtitle.split(".")[1] || "Empowering Farmers."}
          </p>
        </div>
      </footer>
    </div>
  );
}
