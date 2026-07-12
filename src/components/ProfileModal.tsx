import React, { useState, useEffect } from "react";
import { useTranslation, Language } from "../i18n";
import { useTheme, ThemeMode } from "../theme";
import { GlassCard } from "./GlassCard";
import { GoldenButton } from "./GoldenButton";
import { auth, db } from "../firebase";
import { signOut, deleteUser } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestartTour: () => void;
  userDoc: any;
  onRefreshUserDoc: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  onRestartTour,
  userDoc,
  onRefreshUserDoc,
}) => {
  const { t, lang, setLang } = useTranslation();
  const { theme, setTheme } = useTheme();
  
  const [fullName, setFullName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [currency, setCurrency] = useState("USD");
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [success, setSuccess] = useState("");

  const availableInterests = [
    "Bitcoin",
    "Ethereum",
    "Gold",
    "DXY",
    "Solana",
    "Ripple",
    "Nasdaq",
    "Oil",
    "Tether",
    "BNB",
  ];

  useEffect(() => {
    if (userDoc) {
      setFullName(userDoc.fullName || "");
      setAvatar(userDoc.avatar || "");
      setSelectedInterests(userDoc.interests || []);
      setCurrency(userDoc.settings?.currency || "USD");
    }
  }, [userDoc, isOpen]);

  if (!isOpen || !auth.currentUser) return null;

  const handleInterestToggle = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    setSuccess("");
    try {
      const user = auth.currentUser;
      if (user) {
        const userDocRef = doc(db, "users", user.uid);
        await updateDoc(userDocRef, {
          fullName,
          avatar,
          interests: selectedInterests,
          settings: {
            language: lang,
            theme,
            currency,
          },
        });
        setSuccess("تنظیمات با موفقیت ذخیره شد.");
        onRefreshUserDoc();
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err) {
      console.error("Error updating user settings:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        await deleteUser(user);
        onClose();
      }
    } catch (err) {
      console.error(err);
      alert("خطا در حذف حساب کاربری. به دلیل مسائل امنیتی، لطفاً ابتدا دوباره لاگین کرده و بلافاصله تلاش کنید.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="absolute inset-0" onClick={onClose} />

      <GlassCard className="relative z-10 w-full max-w-lg p-6 md:p-8 border-[#c5a028]/35 animate-in fade-in zoom-in-95 duration-300 flex flex-col gap-5 my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors"
        >
          ✕
        </button>

        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-center gap-4 border-b border-slate-700/20 pb-5">
          <div className="relative group">
            <div className="w-18 h-18 rounded-full border-2 border-[#c5a028] overflow-hidden bg-slate-800 flex items-center justify-center text-slate-400 text-3xl">
              {avatar ? (
                <img src={avatar} alt="Avatar" className="w-full h-full object-cover" referrerpolicy="no-referrer" />
              ) : (
                <span>👤</span>
              )}
            </div>
            <label className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[10px] text-slate-200 font-persian">
              تغییر تصویر
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
          </div>

          <div className="flex-1 text-center md:text-right">
            <h3 className="text-lg font-bold text-slate-100 font-persian">
              {userDoc?.fullName || "کاربر خوش‌سلیقه"}
            </h3>
            <div className="flex items-center justify-center md:justify-start gap-2 mt-1">
              <span className="text-xs text-[#c5a028] font-mono font-bold bg-[#c5a028]/10 border border-[#c5a028]/25 px-2.5 py-0.5 rounded-lg">
                {userDoc?.userId || "#TA-GUEST"}
              </span>
              <span className="text-[10px] text-slate-400 font-mono uppercase bg-slate-800 border border-slate-700/40 px-2 py-0.5 rounded-lg">
                {userDoc?.subscription_tier === "premium" ? "Premium 💎" : "Free Member ⭐️"}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 font-persian">
              تعداد تحلیل‌های باقی‌مانده:{" "}
              <span className="text-amber-400 font-bold font-mono text-sm">
                {userDoc?.credits ?? 0}
              </span>
            </p>
          </div>
        </div>

        {success && (
          <div className="bg-emerald-950/45 border border-emerald-800/40 text-emerald-400 text-xs rounded-xl p-3 font-persian text-center animate-pulse">
            {success}
          </div>
        )}

        <div className="flex flex-col gap-4 font-persian">
          {/* Full Name Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-slate-300 font-semibold">ویرایش نام کامل</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="bg-black/35 border border-slate-700/40 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-[#c5a028]/60"
            />
          </div>

          {/* Interests Selector */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-slate-300 font-semibold">{t("interests")}</label>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              {t("interests_desc")}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {availableInterests.map((interest) => {
                const isSelected = selectedInterests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => handleInterestToggle(interest)}
                    className={`
                      px-3 py-1 rounded-full text-xs transition-all border
                      ${
                        isSelected
                          ? "bg-amber-500/20 text-[#c5a028] border-[#c5a028]/60 shadow-[0_0_8px_rgba(197,160,40,0.2)]"
                          : "bg-slate-900/50 text-slate-400 border-slate-700/40 hover:border-slate-600"
                      }
                    `}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-2 border-t border-slate-700/20 pt-4">
            {/* Language Selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-300 font-semibold">{t("language")}</label>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Language)}
                className="bg-black/45 border border-slate-700/40 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-[#c5a028]/60"
              >
                <option value="fa">فارسی (Persian)</option>
                <option value="en">English</option>
                <option value="ar">العربية (Arabic)</option>
              </select>
            </div>

            {/* Theme Selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-300 font-semibold">{t("theme")}</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as ThemeMode)}
                className="bg-black/45 border border-slate-700/40 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-[#c5a028]/60"
              >
                <option value="luxury">{t("theme_luxury")}</option>
                <option value="gold">{t("theme_gold")}</option>
                <option value="night">{t("theme_night")}</option>
                <option value="day">{t("theme_day")}</option>
                <option value="fantasy">{t("theme_fantasy")}</option>
              </select>
            </div>

            {/* Fiat Currency selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-300 font-semibold">ارز پایه فیات</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-black/45 border border-slate-700/40 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-[#c5a028]/60"
              >
                <option value="USD">دلار آمریکا ($)</option>
                <option value="IRR">ریال ایران (IRR)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Buttons section */}
        <div className="flex flex-col gap-2.5 mt-4 border-t border-slate-700/20 pt-4">
          <div className="flex gap-2">
            <GoldenButton onClick={handleSave} disabled={isLoading} className="flex-1 py-2.5">
              {isLoading ? "در حال ذخیره..." : t("save_settings")}
            </GoldenButton>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl border border-rose-800/40 bg-rose-950/15 text-rose-400 hover:bg-rose-950/30 font-persian text-xs font-semibold transition-all"
            >
              {t("logout")}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => {
                onClose();
                onRestartTour();
              }}
              className="flex-1 py-2 rounded-xl border border-slate-700/50 hover:bg-slate-800/45 text-slate-300 text-xs font-semibold font-persian transition-all"
            >
              🚀 راه‌اندازی مجدد تور معرفی
            </button>

            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="py-2 px-3 text-[10px] text-rose-500 hover:underline font-persian text-center"
              >
                حذف حساب کاربری
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-rose-950/30 border border-rose-800/40 rounded-xl p-2.5 w-full justify-between">
                <span className="text-[10px] text-rose-400 font-persian font-semibold">آیا مطمئن هستید؟ این عمل غیرقابل بازگشت است.</span>
                <div className="flex gap-2">
                  <button
                    onClick={handleDeleteAccount}
                    className="bg-rose-600 hover:bg-rose-500 text-white text-[10px] px-2.5 py-1 rounded font-bold font-persian"
                  >
                    بله، حذف کن
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="text-slate-400 text-[10px] hover:underline font-persian"
                  >
                    لغو
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
