
"use client";

import { useEffect, useRef } from "react";
import { Check } from "lucide-react";

type SuccessPopupProps = {
  message: string;
  onDismiss: () => void;
};

const SuccessPopup = ({
  message,
  onDismiss,
}: SuccessPopupProps) => {
  const dismissRef = useRef(onDismiss);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      dismissRef.current();
    }, 2500);

    return () => clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
    >
      {/* Background overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      {/* Success popup */}
      <div
        role="status"
        aria-live="polite"
        className="success-popup relative w-full max-w-[320px] rounded-2xl bg-white px-6 py-7 text-center shadow-2xl dark:bg-[#111B2D]"
      >
        {/* Animated success icon */}
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 dark:bg-green-500/5"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-500/10"
          >
            <div className="success-icon flex h-12 w-12 items-center justify-center rounded-full bg-green-500"
            >
              <Check
                size={28}
                strokeWidth={3}
                className="text-white"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-semibold text-[#17243E] dark:text-white"
        >
          Success!
        </h3>

        {/* Message */}
        <p className="mt-2 text-[13px] leading-relaxed text-[#64748B] dark:text-slate-400"
        >
          {message}
        </p>

        {/* Dismiss button */}
        <button
          type="button"
          onClick={onDismiss}
          className="mt-5 w-full cursor-pointer rounded-lg bg-[#576CBC] py-2.5 text-[13px] font-medium text-white transition-colors duration-200 hover:bg-[#485DAA]"
        >
          Okay
        </button>
      </div>

      <style jsx>{`
        .success-popup {
          animation: popup-in 0.3s ease-out forwards;
        }

        .success-icon {
          animation: icon-in 0.5s
            cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        @keyframes popup-in {
          from {
            opacity: 0;
            transform: scale(0.85);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes icon-in {
          from {
            opacity: 0;
            transform: scale(0.4);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .success-popup,
          .success-icon {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
};

export default SuccessPopup;
