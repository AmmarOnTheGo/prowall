import { Shuffle, Sparkles, Cpu } from 'lucide-react';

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
    <header className="sticky top-0 z-40 bg-[#09090b]/80 backdrop-blur-xl">
      {/* Vibrant subtle chromatic hairline along top edge */}
      <div className="h-[2px] w-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 via-55% to-cyan-400 opacity-85" />

      <div className="border-b border-white/[0.08]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* ProWall Brand Mark */}
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-fuchsia-500 to-cyan-400 p-[1.5px] shadow-[0_0_24px_rgba(217,70,239,0.35)]">
              <div className="w-full h-full rounded-[10.5px] bg-[#0b0b10] flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                  fill="none"
                >
                  <defs>
                    <linearGradient id="prowall-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#818cf8" />
                      <stop offset="50%" stopColor="#e879f9" />
                      <stop offset="100%" stopColor="#22d3ee" />
                    </linearGradient>
                  </defs>
                  <circle cx="12" cy="12" r="8.5" stroke="url(#prowall-logo-grad)" strokeWidth="1.8" strokeOpacity="0.65" />
                  <path
                    d="M5.5 15.5C8.5 11.5 11.5 13 14.5 9.5C16.2 7.5 18 7.5 19.5 8.5"
                    stroke="url(#prowall-logo-grad)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="12" r="2.3" fill="#ffffff" />
                </svg>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="font-display font-bold tracking-tight text-[19px] leading-none flex items-center">
                <span className="text-pro-gradient">Pro</span>
                <span className="text-white">Wall</span>
              </span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono-tech font-semibold uppercase tracking-wider text-fuchsia-200 bg-gradient-to-r from-indigo-500/25 via-fuchsia-500/25 to-cyan-500/25 border border-fuchsia-400/30">
                Studio
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono-tech text-cyan-200/90 bg-cyan-500/[0.08] border border-cyan-400/20 px-2.5 py-0.5 rounded-full">
                <Cpu className="w-3 h-3 text-emerald-400" />
                {isWebGL2 ? 'WebGL2 4K' : 'Canvas 4K'}
              </span>
            </div>
          </div>

          {/* Studio Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onRandomizeAll}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium text-zinc-100 bg-[#18181b] hover:bg-zinc-800/90 border border-indigo-400/25 hover:border-fuchsia-400/45 transition-all cursor-pointer active:scale-[0.98] shadow-[0_0_20px_rgba(99,102,241,0.12)]"
            >
              <Shuffle
                className={`w-3.5 h-3.5 text-fuchsia-300 transition-transform duration-300 ${
                  isShuffling ? 'rotate-180' : ''
                }`}
              />
              <span>Randomize All</span>
            </button>

            <button
              type="button"
              onClick={onOpenStudioNew}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold text-white bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-500 hover:brightness-110 transition-all cursor-pointer active:scale-[0.98] shadow-[0_0_26px_rgba(217,70,239,0.38)]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open Pro Studio</span>
              <span className="sm:hidden">Studio</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
