"use client";

import { useId } from "react";

type LoaderProps = {
  label?: string;
  size?: "xs" | "sm" | "md";
  inline?: boolean;
};

const Loader = ({
  label = "Loading...",
  size = "md",
  inline = false,
}: LoaderProps) => {
  const id = useId();

  return (
    <div
      role="status"
      aria-live="polite"
className={
  inline
    ? "inline-flex items-center justify-center gap-2"
    : "flex min-h-20 flex-col items-center justify-center gap-1"
}
    >
      <svg
        viewBox="0 0 420 150"
        aria-hidden="true"
        className={`overflow-hidden ${
          size === "xs" ? "w-12" : size === "sm" ? "w-20" : "w-80"
        }`}
      >
        <defs>
          {/* Pearl white body */}
<linearGradient
  id={`${id}-pearl`}
  x1="0"
  y1="0"
  x2="0"
  y2="1"
>
  <stop stopColor="#5A616D" />
  <stop offset=".22" stopColor="#252A32" />
  <stop offset=".4" stopColor="#080A0E" />
  <stop offset=".65" stopColor="#161B23" />
  <stop offset=".85" stopColor="#353B45" />
  <stop offset="1" stopColor="#050608" />
</linearGradient>

          {/* Glossy black roof */}
          <linearGradient
            id={`${id}-roof`}
            x2=".2"
            y2="1"
          >
            <stop stopColor="#535D6A" />
            <stop offset=".5" stopColor="#151B24" />
            <stop offset="1" stopColor="#303C4A" />
          </linearGradient>

          {/* Polished chrome */}
          <linearGradient
            id={`${id}-chrome`}
            x2="0"
            y2="1"
          >
            <stop stopColor="#FFFFFF" />
            <stop offset=".4" stopColor="#64748B" />
            <stop offset=".6" stopColor="#F8FAFC" />
            <stop offset="1" stopColor="#94A3B8" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse
          cx="211"
          cy="121"
          rx="178"
          ry="8"
          fill="#000"
          opacity=".3"
        />

        {/* Animated road markings */}
        <g
          className="rr-road"
          stroke="#64748B"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d={`M${i * 60} 137h32`}
            />
          ))}
        </g>

        <g className="rr-car">
          {/* Main luxury sedan body */}
          <path
            d="M26 76Q29 64 50 62
               L83 57 115 28
               Q128 18 148 18H230
               Q245 18 257 32
               L284 57 365 59 387 65
               390 101 380 110H32
               L23 99Z"
            fill={`url(#${id}-pearl)`}
            stroke="#CBD5E1"
          />

          {/* Two-tone black upper body */}
          <path
            d="M50 62L83 57 115 28
               Q128 18 148 18H230
               Q245 18 257 32
               L284 57 365 59 387 65
               375 69 280 65 83 65Z"
            fill={`url(#${id}-roof)`}
          />

          {/* Luxury tinted windows */}
          <path
            d="M91 57L120 31
               Q129 25 144 25H166V57Z
               M173 25H226
               Q239 25 250 38
               L271 57H173Z"
            fill="#172331"
            stroke="#E2E8F0"
            strokeWidth="1.5"
          />

          {/* Chrome window pillars */}
          <path
            d="M167 25v33 M173 25v33"
            stroke="#B9C4D0"
            strokeWidth="3"
          />

          {/* Premium body highlight */}
          <path
            d="M28 73L88 66H281L377 71"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            fill="none"
          />

          {/* Coach door outlines */}
          <path
            d="M94 68L99 103H171V68
               M177 68V103H265L278 68"
            fill="none"
            stroke="#8491A1"
            strokeWidth=".8"
          />

          {/* Chrome door handles */}
          {[148, 181].map((x) => (
            <rect
              key={x}
              x={x}
              y="73"
              width="17"
              height="3"
              rx="1.5"
              fill={`url(#${id}-chrome)`}
            />
          ))}

          {/* Side mirror */}
          <path
            d="M270 58l10-6 10 3-3 7h-17Z"
            fill={`url(#${id}-chrome)`}
          />

          {/* Rear LED light */}
          <path
            d="M26 76h8v16h-8Z"
            fill="#E11D48"
          />

          {/* Front LED headlight */}
          <rect
            x="352"
            y="69"
            width="25"
            height="8"
            rx="2"
            fill="#E0F2FE"
            stroke="#FFFFFF"
          />

          {/* Signature chrome grille */}
          <rect
            x="379"
            y="65"
            width="12"
            height="34"
            rx="1"
            fill={`url(#${id}-chrome)`}
            stroke="#F8FAFC"
          />

          <path
            d="M382 68v28 M385 68v28 M388 68v28"
            stroke="#475569"
          />

          {/* Spirit of Ecstasy-inspired ornament */}
          <path
            d="M378 61v-8l-4-5 5 2
               4-5-2 9v7Z"
            fill="#E2E8F0"
          />

          {/* Lower chrome trim */}
          <path
            d="M26 105H388"
            stroke="#E2E8F0"
            strokeWidth="3"
          />

          {/* Luxury alloy wheels */}
          {[83, 324].map((cx) => (
            <g key={cx}>
              {/* Tire */}
              <circle
                cx={cx}
                cy="103"
                r="24"
                fill="#10151D"
              />

              {/* Rotating chrome alloy */}
              <g className="rr-wheel">
                <circle
                  cx={cx}
                  cy="103"
                  r="18"
                  fill={`url(#${id}-chrome)`}
                  stroke="#E2E8F0"
                />

                {[0, 45, 90, 135].map((angle) => (
                  <line
                    key={angle}
                    x1={cx}
                    y1="87"
                    x2={cx}
                    y2="119"
                    stroke="#475569"
                    strokeWidth="3"
                    transform={`rotate(${angle} ${cx} 103)`}
                  />
                ))}
              </g>

              {/* Stationary RR center cap */}
              <circle
                cx={cx}
                cy="103"
                r="6"
                fill="#141B25"
                stroke="#CBD5E1"
              />

              <text
                x={cx}
                y="105"
                fontSize="5"
                fontWeight="bold"
                textAnchor="middle"
                fill="#FFFFFF"
              >
                RR
              </text>
            </g>
          ))}
        </g>

        {/* Road surface */}
        <path
          d="M0 128H420"
          stroke="#475569"
          opacity=".5"
        />
      </svg>

      {/* Luxury shimmer loading text */}
      <span
        className={`rr-label font-medium uppercase
          tracking-[0.35em]
          ${size === "xs" ? "text-[6px]" : size === "sm" ? "text-[7px]" : "text-[9px]"}`}
      >
        {label}
      </span>

      <style jsx>{`
        .rr-car {
          animation: luxury-ride 0.9s ease-in-out
            infinite alternate;
        }

        .rr-wheel {
          transform-box: fill-box;
          transform-origin: center;
          animation: wheel-spin 0.85s linear infinite;
        }

        .rr-road {
          animation: road-scroll 0.8s linear infinite;
        }

        .rr-label {
          background: linear-gradient(
            90deg,
            #64748b,
            #cbd5e1,
            #ffffff,
            #64748b
          );
          background-size: 200% auto;
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          animation: shimmer 2s linear infinite;
        }

        @keyframes luxury-ride {
          to {
            transform: translateY(-0.8px);
          }
        }

        @keyframes wheel-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes road-scroll {
          to {
            transform: translateX(-60px);
          }
        }

        @keyframes shimmer {
          to {
            background-position: 200% center;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .rr-car,
          .rr-wheel,
          .rr-road,
          .rr-label {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
};

export default Loader;