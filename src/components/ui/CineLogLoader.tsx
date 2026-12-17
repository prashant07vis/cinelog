"use client";
export default function CineLogLoader() {
  return (
    <div
      className="cinelog-loader"
      role="status"
      aria-label="Loading"
    >
      <span className="loader-dot dot-orange" />
      <span className="loader-dot dot-green" />
      <span className="loader-dot dot-blue" />

      <style jsx>{`
        .cinelog-loader {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
        }

        .loader-dot {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          margin-left: -7px;
          animation: glow 1.2s ease-in-out infinite;
        }

        .dot-orange {
          background: #ff8500;
          animation-delay: 0s;
        }

        .dot-green {
          background: #00dc72;
          animation-delay: 0.2s;
        }

        .dot-blue {
          background: #38bdf8;
          animation-delay: 0.4s;
        }

        @keyframes glow {
          0%, 100% {
            transform: scale(0.88);
            filter: brightness(0.8);
            opacity: 0.7;
          }

          50% {
            transform: scale(1.12);
            filter: brightness(1.4)
              drop-shadow(0 0 8px currentColor);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
