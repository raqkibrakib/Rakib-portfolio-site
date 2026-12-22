import { useState } from 'react';
import { Check, Copy, ExternalLink, Film, Sparkles } from 'lucide-react';
import { EMBEDDED_YOUTUBE_VIDEOS, PROMO_CAPTIONS } from '../data/promoKitData';

export default function PromoVideoPanel() {
  const [captionLang, setCaptionLang] = useState<'all' | 'en' | 'bn'>('bn');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleCaptions = PROMO_CAPTIONS.filter(
    (item) => captionLang === 'all' || item.lang === captionLang
  );

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Fallback ignored in restricted clipboard environments
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Film className="h-4.5 w-4.5 text-[#E21B70]" aria-hidden="true" />
            <span>Embedded YouTube Videos</span>
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Showing only your two live embedded YouTube videos displayed on the portfolio website.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 whitespace-nowrap">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{EMBEDDED_YOUTUBE_VIDEOS.length} YouTube Embeds</span>
        </span>
      </div>

      {/* Embedded YouTube Videos Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {EMBEDDED_YOUTUBE_VIDEOS.map((video) => (
          <div
            key={video.id}
            className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col"
          >
            <div className="bg-slate-950 p-4 flex items-center justify-center">
              <div
                className={`relative w-full ${video.maxWidthClass} ${video.aspectClass} rounded-lg overflow-hidden bg-black`}
              >
                <iframe
                  src={video.embedUrl}
                  title={video.title}
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="rounded bg-pink-50 border border-pink-200 px-2 py-0.5 text-[11px] font-bold text-[#E21B70]">
                    {video.badge}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    ID: {video.youtubeId}
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900">{video.title}</h4>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{video.subtitle}</p>
                <p className="mt-2 text-[11px] font-medium text-slate-500">
                  Used on: <span className="text-slate-700">{video.platforms}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                <a
                  href={video.watchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E21B70] px-4 py-2 text-xs font-bold text-white hover:bg-[#c4145f] transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open on YouTube</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopy(`url-${video.id}`, video.watchUrl)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-900 transition-colors"
                >
                  {copiedId === `url-${video.id}` ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Ready-to-Post Captions Kit */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Ready-to-Post Captions &amp; Hashtags</h4>
            <p className="text-xs text-slate-500">
              Copy directly when sharing your YouTube links on Facebook, Instagram, LinkedIn, or WhatsApp.
            </p>
          </div>
          <div
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 self-start"
            role="group"
            aria-label="Filter captions by language"
          >
            {(['all', 'en', 'bn'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setCaptionLang(lang)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${
                  captionLang === lang
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'all' ? 'All' : lang === 'en' ? 'English' : 'বাংলা'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleCaptions.map((cap) => {
            const isCopied = copiedId === cap.id;
            return (
              <div
                key={cap.id}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#E21B70]">
                      {cap.platform}
                    </p>
                    <h5 className="text-xs font-bold text-slate-900">{cap.title}</h5>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy(cap.id, cap.body)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors shrink-0 ${
                      isCopied
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70]'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 leading-relaxed bg-white border border-slate-200 rounded-md p-3 max-h-44 overflow-y-auto">
                  {cap.body}
                </pre>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
