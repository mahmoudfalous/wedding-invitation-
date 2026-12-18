export default function LoadingInvitation() {
  return (
    <main className="min-h-screen w-full bg-[#faf4ea] text-[#3d2f24] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 25%, rgba(184, 145, 88, 0.16) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-5 max-w-xs w-full">
        <div className="w-16 h-16 rounded-full border border-[#e8dac3] bg-[#fffdf9] shadow-lg flex items-center justify-center">
          <svg
            width="32"
            height="18"
            viewBox="0 0 64 40"
            fill="none"
            stroke="#b89158"
            strokeWidth="2"
            className="animate-pulse"
          >
            <circle cx="24" cy="20" r="14" />
            <circle cx="40" cy="20" r="14" />
          </svg>
        </div>

        <div className="space-y-1.5">
          <p className="font-serif italic text-xl text-[#3d2f24]">Preparing Your Invitation</p>
          <p className="font-tajawal text-xs text-[#826e5c]">جاري تجهيز الدعوة...</p>
        </div>

        <div className="w-48 h-1 rounded-full bg-[#e8dac3] overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-[#b89158] gold-shimmer" />
        </div>
      </div>
    </main>
  );
}
