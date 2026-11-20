import { ReactNode } from 'react';
import { Wifi, BatteryCharging, Search, Terminal, Folder, Compass, Music, Settings, Code2, Sparkles } from 'lucide-react';

export type DesktopOverlayStyle = 'macos' | 'windows';

interface LaptopMockupProps {
  children: ReactNode;
  osStyle: DesktopOverlayStyle;
}

export function LaptopMockup({ children, osStyle }: LaptopMockupProps) {
  return (
    <div
      className="w-full mx-auto flex flex-col items-center select-none px-2"
      style={{ maxWidth: 'min(860px, calc((100vh - 285px) * 1.5))' }}
    >
      {/* Screen lid assembly */}
      <div className="relative w-full rounded-[22px] p-[11px] pb-[14px] bg-gradient-to-b from-[#2c2c31] via-[#17171b] to-[#111114] border border-white/[0.14] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.9),0_0_0_1px_rgba(0,0,0,0.85)]">
        {/* Inner black glass bezel */}
        <div className="relative w-full aspect-[16/10] rounded-[12px] overflow-hidden bg-black ring-1 ring-white/[0.06]">
          {/* Live wallpaper canvas fills the display */}
          <div className="absolute inset-0">{children}</div>

          {/* Subtle screen glass specular reflection */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(125deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.0) 38%, rgba(255,255,255,0.0) 100%)',
            }}
          />

          {/* Hardware camera notch (macOS style) */}
          {osStyle === 'macos' && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 z-30 w-[104px] h-[18px] bg-[#050507] rounded-b-[10px] flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#182032] ring-1 ring-white/10" />
            </div>
          )}

          {/* macOS Desktop Menu Bar + Dock Overlay */}
          {osStyle === 'macos' ? (
            <>
              {/* Top Translucent Menu Bar */}
              <div className="absolute top-0 inset-x-0 z-20 h-[24px] px-3.5 flex items-center justify-between text-[10px] font-medium text-white/90 bg-black/25 backdrop-blur-md border-b border-white/[0.06]">
                <div className="flex items-center gap-3.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-indigo-400 via-fuchsia-400 to-cyan-300 inline-block" />
                  <span className="font-semibold tracking-tight">ProWall</span>
                  <span className="text-white/70 hidden sm:inline">File</span>
                  <span className="text-white/70 hidden sm:inline">View</span>
                  <span className="text-white/70 hidden sm:inline">Export</span>
                </div>
                <div className="flex items-center gap-2.5 text-white/85">
                  <Wifi className="w-3 h-3" />
                  <Search className="w-2.5 h-2.5" />
                  <BatteryCharging className="w-3.5 h-3.5" />
                  <span className="font-mono-tech text-[9.5px]">Fri 2:08 PM</span>
                </div>
              </div>

              {/* Floating Frosted Glass macOS Dock */}
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-2.5 py-1.5 rounded-2xl bg-black/35 backdrop-blur-xl border border-white/[0.16] shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
                {[
                  { icon: Folder, bg: 'from-sky-400 to-blue-600', active: true },
                  { icon: Compass, bg: 'from-cyan-400 to-indigo-500', active: true },
                  { icon: Code2, bg: 'from-violet-500 to-fuchsia-600', active: true },
                  { icon: Terminal, bg: 'from-zinc-700 to-zinc-900', active: false },
                  { icon: Sparkles, bg: 'from-amber-400 to-rose-500', active: true },
                  { icon: Music, bg: 'from-rose-500 to-pink-600', active: false },
                  { icon: Settings, bg: 'from-zinc-500 to-zinc-700', active: false },
                ].map((app, i) => {
                  const Icon = app.icon;
                  return (
                    <div key={i} className="relative flex flex-col items-center">
                      <div
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-[9px] bg-gradient-to-br ${app.bg} flex items-center justify-center shadow-md ring-1 ring-white/20`}
                      >
                        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                      </div>
                      {app.active && (
                        <span className="w-1 h-1 rounded-full bg-white/80 mt-0.5" />
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* Windows 11 Frosted Centered Taskbar Overlay */
            <div className="absolute bottom-0 inset-x-0 z-20 h-[34px] px-3.5 flex items-center justify-between bg-zinc-950/55 backdrop-blur-xl border-t border-white/[0.1]">
              <div className="text-[10px] text-white/75 font-medium hidden sm:block">
                22° Clear
              </div>
              <div className="flex items-center gap-2 mx-auto sm:mx-0">
                <div className="w-6 h-6 rounded-md bg-sky-500/20 border border-sky-400/40 grid grid-cols-2 gap-[2px] p-1.5">
                  <span className="bg-sky-400 rounded-[1px]" />
                  <span className="bg-sky-400 rounded-[1px]" />
                  <span className="bg-sky-400 rounded-[1px]" />
                  <span className="bg-sky-400 rounded-[1px]" />
                </div>
                {[Search, Folder, Compass, Code2, Terminal, Settings].map((Icon, i) => (
                  <div
                    key={i}
                    className={`w-6 h-6 rounded-md flex items-center justify-center ${
                      i === 3 ? 'bg-white/15' : 'hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-white/85" />
                  </div>
                ))}
              </div>
              <div className="hidden sm:flex items-center gap-2 text-[9.5px] font-mono-tech text-white/80">
                <Wifi className="w-3 h-3" />
                <span>2:08 PM</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Machined Space-Black Aluminum Base Chassis */}
      <div className="relative w-[108%] max-w-[1040px] h-[14px] -mt-[2px] rounded-b-[14px] rounded-t-[2px] bg-gradient-to-b from-[#3c3c44] via-[#27272d] to-[#131317] border-x border-b border-white/[0.12] shadow-[0_24px_48px_rgba(0,0,0,0.85)]">
        {/* Thumb opening notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[110px] h-[5px] rounded-b-full bg-gradient-to-b from-[#17171b] to-[#27272e] border-x border-b border-white/[0.06]" />
      </div>
    </div>
  );
}
