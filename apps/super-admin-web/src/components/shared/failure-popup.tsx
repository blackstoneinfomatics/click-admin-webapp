
"use client";

import { X, CircleAlert } from "lucide-react";

type FailurePopupProps = {
  message: string;
  onDismiss?: () => void;
  placement?: "inline" | "toast" | "modal";
};

const FailurePopup = ({
  message,
  onDismiss,
  placement = "modal",
}: FailurePopupProps) => {
  if (!message) return null;

  // Inline and toast error messages
  if (placement !== "modal" || !onDismiss) {
    return (
      <div
        role="alert"
        className={`flex items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-400 ${placement === "toast" ? "fixed right-5 top-5 z-[60] shadow-xl" : ""}`}
      >
        <CircleAlert
          className="h-5 w-5 shrink-0"
          aria-hidden="true"
        />

        <span className="min-w-0 flex-1">
          {message}
        </span>

        {onDismiss && (
          <button
            type="button"
            aria-label="Dismiss error message"
            onClick={onDismiss}
            className="shrink-0 cursor-pointer text-rose-400 transition-colors hover:text-rose-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
    >
      {/* Background overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      {/* Failure popup */}
      <div
        role="alert"
        aria-live="assertive"
        className="failure-popup relative w-full max-w-[320px] rounded-2xl border border-white/10 bg-[#111B2D] px-6 py-7 text-center shadow-2xl"
      >
        {/* Animated failure icon */}
        <div
          className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-rose-500/5"
        >
          <div
            className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/10"
          >
            <div
              className="failure-icon flex h-12 w-12 items-center justify-center rounded-full bg-rose-500 shadow-[0_4px_20px_rgba(244,63,94,0.3)]"
            >
              <X
                size={28}
                strokeWidth={3}
                className="text-white"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-semibold text-white">
          Oops! Failed
        </h3>

        {/* Error message */}
        <p
          className="mt-2 wrap-break-word text-[13px] leading-relaxed text-slate-400"
        >
          {message}
        </p>

        {/* Dismiss button */}
        <button
          type="button"
          onClick={onDismiss}
          className="mt-5 w-full cursor-pointer rounded-lg bg-linear-to-br from-violet-500 to-blue-500 py-2.5 text-[13px] font-medium text-white transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
        >
          Okay
        </button>
      </div>

      <style jsx>{`
        .failure-popup {
          animation: popup-in 0.3s ease-out forwards;
        }

        .failure-icon {
          animation: icon-in 0.4s
              cubic-bezier(0.34, 1.56, 0.64, 1),
            icon-shake 0.5s ease-in-out 0.4s;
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

        @keyframes icon-shake {
          0%,
          100% {
            transform: translateX(0);
          }
          20%,
          60% {
            transform: translateX(-4px);
          }
          40%,
          80% {
            transform: translateX(4px);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .failure-popup,
          .failure-icon {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
};

export default FailurePopup;
