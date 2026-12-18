import React from 'react';
import { ExternalLink } from 'lucide-react';
import { FALLBACK_CHAPTERS, IDENTITY } from '../data/bookData';

/**
 * Graceful non-WebGL literary reader preserving the antique book aesthetic and all portfolio chapters.
 */
export const FallbackReader: React.FC = () => {
  return (
    <div className="min-h-screen overflow-y-auto bg-[#120a07] px-4 py-10 text-[#2b1b12]">
      <div className="mx-auto max-w-3xl rounded-sm border-2 border-[#c9a257]/60 bg-[#f4e9d1] p-8 sm:p-12 shadow-2xl">
        <header className="border-b border-[#9c7332]/40 pb-6 text-center">
          <p className="font-display text-xs tracking-[0.28em] uppercase text-[#9c7332]">
            {IDENTITY.established} · Literary Folio Edition
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#281911]">
            {IDENTITY.fullName.toUpperCase()}
          </h1>
          <p className="mt-1 font-serif italic text-lg text-[#593e2c]">— {IDENTITY.epithet} —</p>
          <p className="mt-3 font-display text-sm tracking-[0.18em] text-[#7d261f]">
            {IDENTITY.bookTitle}
          </p>
          <p className="mt-2 text-xs text-[#593e2c]">
            Interactive 3D WebGL view is unavailable on this device; presenting the full printed volume.
          </p>
        </header>

        <main className="mt-8 space-y-10">
          {FALLBACK_CHAPTERS.map((ch) => (
            <section key={ch.code} className="border-b border-[#9c7332]/25 pb-8 last:border-none">
              <p className="font-display text-xs tracking-[0.22em] text-[#9c7332]">{ch.code}</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#281911]">{ch.title}</h2>
              <div className="mt-3 space-y-3 font-serif text-lg leading-relaxed">
                {ch.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              {ch.links && ch.links.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-3">
                  {ch.links.map((l) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[#7d261f]/50 bg-[#7d261f]/10 px-3 py-1.5 font-display text-xs tracking-wider uppercase text-[#7d261f] hover:bg-[#7d261f]/20"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{l.label}</span>
                    </a>
                  ))}
                </div>
              )}
            </section>
          ))}
        </main>
      </div>
    </div>
  );
};
