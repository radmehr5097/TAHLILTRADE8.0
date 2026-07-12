import React, { useState, useEffect } from "react";
import { useTranslation } from "../i18n";
import { GlassCard } from "./GlassCard";
import { GoldenButton } from "./GoldenButton";
import { auth, db } from "../firebase";
import { doc, updateDoc } from "firebase/firestore";

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  isOpen,
  onClose,
}) => {
  const { t, isRtl } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      elementId: "tahliltrade-header",
      title: "👑 تالار استراتژیک TAHLILTRADE",
      desc: "به سامانه معاملاتی پیشرفته خوش آمدید! در این بخش می‌توانید قیمت‌های زنده بازار را ردیابی کنید و وضعیت کلیدی اکوسیستم را در یک نگاه بررسی کنید.",
    },
    {
      elementId: "tahliltrade-tv-chart",
      title: "📈 نمودار پیشرفته تردینگ‌ویو",
      desc: "با استفاده از این نمودار تعاملی می‌توانید تحلیل تکنیکال انجام دهید، تایم‌فریم‌ها را تغییر دهید و روی هر نمادی که می‌خواهید خط روند بکشید.",
    },
    {
      elementId: "tahliltrade-signals",
      title: "🚦 چراغ‌های سیگنال و سناریوهای سه‌گانه",
      desc: "هسته مرکزی چراغ‌های روند بلندمدت، میان‌مدت و کوتاه‌مدت برای هر نماد فعال است. سناریوهای دقیق اسکلپ، سوئینگ و پوزیشن بر اساس منطق اسمارت مانی ارزیابی می‌شوند.",
    },
    {
      elementId: "tahliltrade-ai-chat",
      title: "🤖 تحلیلگر هوش مصنوعی ارشد",
      desc: "اینجا قلب تپنده پلتفرم است. نام هر ارزی را وارد کنید تا هوش مصنوعی بر اساس پروتکل ۶ گام فولادین و تایید چهار اندیکاتور پیشرفته، تحلیل دقیقی به شما تحویل دهد.",
    },
    {
      elementId: "tahliltrade-risk-calc",
      title: "🧮 محاسبه‌گر مدیریت سرمایه و حجم",
      desc: "هرگز با احساسات معامله نکنید! قیمت ورود، حد ضرر و میزان ریسک خود را بدهید تا این بخش حجم دقیق معامله و نسبت R:R طلایی را برایتان محاسبه کند.",
    },
    {
      elementId: "tahliltrade-promo",
      title: "🎨 هاب خلاقیت تصویری تو",
      desc: "ویترین کسب‌وکار خود را متحول کنید! خدمات حرفه‌ای تولید محتوا، گرافیک خلاق و هوش مصنوعی ما در خدمت ارتقای بیزینس شماست.",
    },
  ];

  useEffect(() => {
    if (!isOpen) return;

    // Remove spotlight from all elements
    steps.forEach((step) => {
      const el = document.getElementById(step.elementId);
      if (el) el.classList.remove("spotlight-active");
    });

    // Add spotlight to current step element
    const activeStep = steps[currentStep];
    if (activeStep) {
      const el = document.getElementById(activeStep.elementId);
      if (el) {
        el.classList.add("spotlight-active");
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    return () => {
      // Cleanup on unmount or step change
      steps.forEach((step) => {
        const el = document.getElementById(step.elementId);
        if (el) el.classList.remove("spotlight-active");
      });
    };
  }, [currentStep, isOpen]);

  if (!isOpen) return null;

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      await handleFinish();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleFinish = async () => {
    localStorage.setItem("tahliltrade_onboarding_complete", "true");
    try {
      const user = auth.currentUser;
      if (user) {
        const userDocRef = doc(db, "users", user.uid);
        await updateDoc(userDocRef, {
          onboarding_complete: true,
        });
      }
    } catch (e) {
      console.error(e);
    }
    // Clear final spotlight
    steps.forEach((step) => {
      const el = document.getElementById(step.elementId);
      if (el) el.classList.remove("spotlight-active");
    });
    onClose();
  };

  const step = steps[currentStep];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="absolute inset-0" onClick={handleFinish} />

      <GlassCard className="relative z-[60] w-full max-w-md p-6 border-amber-500/50 shadow-[0_0_35px_rgba(245,158,11,0.25)] flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-8 duration-300">
        <div className="flex items-center justify-between border-b border-slate-700/20 pb-2">
          <span className="text-xs text-slate-400 font-mono font-bold">
            Step {currentStep + 1} of {steps.length}
          </span>
          <button
            onClick={handleFinish}
            className="text-[10px] text-slate-400 hover:text-slate-200 hover:underline font-persian"
          >
            {t("skip")}
          </button>
        </div>

        <div className="flex flex-col gap-2 font-persian">
          <h4 className="text-base font-bold text-amber-400">{step.title}</h4>
          <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
            {step.desc}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 mt-2">
          <button
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="px-3.5 py-1.5 rounded-lg border border-slate-700/40 text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:pointer-events-none text-xs font-semibold font-persian transition-all"
          >
            {t("prev")}
          </button>

          <GoldenButton onClick={handleNext} className="py-1.5 px-6 text-xs font-bold">
            {currentStep === steps.length - 1 ? t("finish") : t("next")}
          </GoldenButton>
        </div>
      </GlassCard>
    </div>
  );
};
