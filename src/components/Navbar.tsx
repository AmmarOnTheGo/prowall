import { Shuffle, Sparkles } from 'lucide-react';

interface NavbarProps {
  isWebGL2: boolean;
  onRandomizeAll: () => void;
  onOpenStudioNew: () => void;
  isShuffling: boolean;
}

export function Navbar({
  isWebGL2,
  onRandomizeAll,
  onOpenStudioNew,
  isShuffling,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#09090b]/75 backdrop-blur-2xl">
      {/* Delicate chromatic hairline */}
      <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-fuchsia-500/75 to-transparent opacity-80" />

      <div className="border-b border-white/[0.06]">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* ProWall Brand Mark */}
          <div className="flex items-center gap-3">
            <div className="relative w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-fuchsia-500 to-cyan-400 p-[1.25px] shadow-[0_0_20px_rgba(217,70,239,0.28)]">
              <div className="w-full h-full rounded-[10.75px] bg-[#0a0a0f] flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
                  <defs>
                    <linearGradient id="prowall-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#818cf8" />
                      <stop offset="50%" stopColor="#e879f9" />
                      <stop offset="100%" stopColor="#22d3ee" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="12"
                    cy="12"
                    r="8.5"
                    stroke="url(#prowall-logo-grad)"
                    strokeWidth="1.8"
                    strokeOpacity="0.65"
                  />
                  <path
                    d="M5.5 15.5C8.5 11.5 11.5 13 14.5 9.5C16.2 7.5 18 7.5 19.5 8.5"
                    stroke="url(#prowall-logo-grad)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="12" r="2.2" fill="#ffffff" />
                </svg>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="font-display font-bold tracking-tight text-[18px] leading-none flex items-center">
                <span className="text-pro-gradient">Pro</span>
                <span className="text-white">Wall</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[10.5px] font-mono-tech text-zinc-400 bg-white/[0.04] border border-white/[0.08] px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {isWebGL2 ? 'Retina · 4K GPU' : 'Retina · 4K'}
              </span>
            </div>
          </div>

          {/* Minimalist Studio Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onRandomizeAll}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[12.5px] font-medium text-zinc-200 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.09] hover:border-white/[0.18] transition-all cursor-pointer active:scale-[0.98]"
            >
              <Shuffle
                className={`w-3.5 h-3.5 text-fuchsia-300 transition-transform duration-300 ${
                  isShuffling ? 'rotate-180' : ''
                }`}
              />
              <span>Shuffle</span>
            </button>

            <button
              type="button"
              onClick={onOpenStudioNew}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[12.5px] font-semibold text-white bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-500 hover:brightness-110 transition-all cursor-pointer active:scale-[0.98] shadow-[0_0_24px_rgba(217,70,239,0.32)]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pro Studio</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
