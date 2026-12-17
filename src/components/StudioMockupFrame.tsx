interface StudioMockupFrameProps {
  imageUrl: string;
  alt: string;
  domainLabel?: string;
}

export default function StudioMockupFrame({
  imageUrl,
  alt,
  domainLabel = 'client-vault-lestest-1.vercel.app',
}: StudioMockupFrameProps) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#06111F] via-[#0B1E36] to-[#040914] select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_18%,rgba(56,189,248,0.22),transparent_55%),radial-gradient(circle_at_20%_82%,rgba(14,165,233,0.14),transparent_50%)]"
      />

      {/* Desktop browser window */}
      <div className="absolute left-[5%] top-[8%] flex h-[84%] w-[76%] flex-col overflow-hidden rounded-lg border border-cyan-300/25 bg-[#071527] shadow-[0_18px_40px_rgba(0,0,0,0.65)]">
        <div className="flex h-5 shrink-0 items-center justify-between border-b border-white/10 bg-[#0A192F] px-2.5">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF5F57]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#28C840]" />
          </div>
          <div className="rounded bg-white/5 px-2 py-0.5 font-mono text-[8px] text-cyan-100/80 truncate max-w-[65%]">
            {domainLabel}
          </div>
          <span className="w-6" aria-hidden="true" />
        </div>
        <div className="relative flex-1 overflow-hidden bg-[#061324]">
          <img
            src={imageUrl}
            alt={alt}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>

      {/* Overlapping companion mobile view */}
      <div className="absolute bottom-[7%] right-[5%] flex h-[78%] w-[25%] flex-col overflow-hidden rounded-[14px] border-2 border-slate-600/80 bg-[#061322] shadow-[0_18px_36px_rgba(0,0,0,0.75)]">
        <div className="flex h-3 shrink-0 items-center justify-center bg-[#061322]">
          <span className="h-1 w-6 rounded-full bg-slate-800" aria-hidden="true" />
        </div>
        <div className="relative flex-1 overflow-hidden bg-[#071527]">
          <img
            src={imageUrl}
            alt={`${alt} workspace deliverables preview`}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[50%_18%]"
          />
        </div>
      </div>
    </div>
  );
}
