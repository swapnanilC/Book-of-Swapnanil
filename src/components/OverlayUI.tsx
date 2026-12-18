import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  BookMarked,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PageLink, TABLE_OF_CONTENTS, TOTAL_SPREADS } from '../data/bookData';

interface OverlayUIProps {
  isOpen: boolean;
  currentSpread: number;
  tocOpen: boolean;
  isMobile: boolean;
  mobileSide: 'left' | 'right';
  hoveredLink: PageLink | null;
  onOpenBook: () => void;
  onCloseBook: () => void;
  onNextPage: () => void;
  onPrevPage: () => void;
  onJumpToSpread: (spreadIndex: number) => void;
  onToggleToc: () => void;
  onResetCamera: () => void;
  onZoom: (delta: number) => void;
  onToggleMobileSide: (side: 'left' | 'right') => void;
}

export const OverlayUI: React.FC<OverlayUIProps> = ({
  isOpen,
  currentSpread,
  tocOpen,
  isMobile,
  mobileSide,
  hoveredLink,
  onOpenBook,
  onCloseBook,
  onNextPage,
  onPrevPage,
  onJumpToSpread,
  onToggleToc,
  onResetCamera,
  onZoom,
  onToggleMobileSide,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
      {/* Subtle radial library vignette */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 48%, rgba(7,4,3,0.45) 82%, rgba(5,3,2,0.82) 100%)',
        }}
      />

      {/* TOP BAR: Subtle hint + minimal camera utilities */}
      <header className="relative z-20 flex items-center justify-between px-4 pt-4 sm:px-7 sm:pt-5">
        <div className="pointer-events-auto flex items-center gap-2 text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#c9a257]/75 font-display">
          <Compass className="w-3.5 h-3.5 text-[#c9a257]/80" />
          <span>Drag to explore · Turn a page to discover</span>
        </div>

        {/* Camera & Zoom Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-[#c9a257]/25 bg-[#160d09]/75 px-2 py-1 backdrop-blur-sm shadow-lg">
          <button
            type="button"
            onClick={() => onZoom(-0.75)}
            title="Zoom in"
            aria-label="Zoom in"
            className="p-1.5 rounded-full text-[#dfc07b]/80 hover:text-[#f5dfa8] hover:bg-[#c9a257]/15 transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onZoom(0.75)}
            title="Zoom out"
            aria-label="Zoom out"
            className="p-1.5 rounded-full text-[#dfc07b]/80 hover:text-[#f5dfa8] hover:bg-[#c9a257]/15 transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <div className="h-3.5 w-px bg-[#c9a257]/20" />
          <button
            type="button"
            onClick={onResetCamera}
            title="Return to default camera"
            aria-label="Return to default camera"
            className="flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-display tracking-wider uppercase text-[#dfc07b]/85 hover:text-[#f5dfa8] hover:bg-[#c9a257]/15 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Default View</span>
          </button>
        </div>
      </header>

      {/* Hovered 3D Page Link Indicator */}
      <AnimatePresence>
        {hoveredLink && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="pointer-events-none self-center mb-auto mt-3 z-20 flex items-center gap-2 rounded-full border border-[#c9a257]/45 bg-[#1b100b]/90 px-4 py-1.5 text-xs font-display tracking-wider text-[#f3dfb3] shadow-xl backdrop-blur-sm"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#c9a257]" />
            <span>Click to open: {hoveredLink.label}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BOTTOM CONTROLS */}
      <footer className="relative z-20 flex flex-col items-center pb-5 px-4 sm:pb-7">
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="closed-controls"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.45 }}
              className="pointer-events-auto flex flex-col items-center gap-3 text-center"
            >
              <p className="font-serif italic text-base sm:text-lg tracking-wide text-[#e8d6b3]/85 drop-shadow">
                “Some stories are meant to be read, not scrolled.”
              </p>

              <button
                type="button"
                onClick={onOpenBook}
                className="group relative flex items-center gap-2.5 rounded-sm border border-[#c9a257]/60 bg-[#1a0f0b]/85 px-7 py-2.5 font-display text-xs sm:text-sm tracking-[0.24em] uppercase text-[#e6ca89] shadow-[0_8px_30px_rgba(0,0,0,0.65)] backdrop-blur-sm transition-all hover:border-[#e6ca89] hover:bg-[#271610] hover:text-[#fff1cf]"
              >
                <BookOpen className="w-4 h-4 text-[#c9a257] transition-transform group-hover:scale-110" />
                <span>Open the Book</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="open-controls"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.4 }}
              className="pointer-events-auto flex flex-col items-center gap-2.5"
            >
              {/* Mobile single-page focus switcher */}
              {isMobile && (
                <div className="flex items-center gap-1 rounded-full border border-[#c9a257]/35 bg-[#160d09]/85 p-1 text-[11px] font-display tracking-wider uppercase">
                  <button
                    type="button"
                    onClick={() => onToggleMobileSide('left')}
                    className={`px-3 py-1 rounded-full transition-colors ${
                      mobileSide === 'left'
                        ? 'bg-[#c9a257]/25 text-[#f7e5b8]'
                        : 'text-[#c9a257]/70'
                    }`}
                  >
                    Left Page
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleMobileSide('right')}
                    className={`px-3 py-1 rounded-full transition-colors ${
                      mobileSide === 'right'
                        ? 'bg-[#c9a257]/25 text-[#f7e5b8]'
                        : 'text-[#c9a257]/70'
                    }`}
                  >
                    Right Page
                  </button>
                </div>
              )}

              {/* Primary Book Reading Bar */}
              <div className="flex flex-nowrap items-center justify-center gap-1 sm:gap-2 rounded-sm border border-[#c9a257]/45 bg-[#160d09]/90 px-2.5 sm:px-3 py-1.5 sm:py-2 shadow-[0_12px_36px_rgba(0,0,0,0.75)] backdrop-blur-md">
                <button
                  type="button"
                  onClick={onPrevPage}
                  disabled={currentSpread === 0}
                  aria-label="Previous page"
                  className="flex items-center gap-1 rounded-sm px-2 sm:px-2.5 py-1.5 font-display text-xs tracking-wider uppercase text-[#e6ca89] transition-colors hover:bg-[#c9a257]/15 disabled:opacity-35 disabled:pointer-events-none"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Previous</span>
                </button>

                <div className="h-4 w-px bg-[#c9a257]/25" />

                <button
                  type="button"
                  onClick={onToggleToc}
                  className="flex items-center gap-1.5 sm:gap-2 rounded-sm px-2 sm:px-3 py-1.5 font-display text-[11px] sm:text-xs tracking-[0.14em] uppercase text-[#f3dfb3] hover:bg-[#c9a257]/15 transition-colors whitespace-nowrap"
                >
                  <BookMarked className="w-3.5 h-3.5 text-[#c9a257]" />
                  <span>Contents</span>
                  <span className="text-[11px] text-[#c9a257]/80">
                    ({currentSpread + 1}/{TOTAL_SPREADS})
                  </span>
                </button>

                <div className="h-4 w-px bg-[#c9a257]/25" />

                <button
                  type="button"
                  onClick={onNextPage}
                  disabled={currentSpread >= TOTAL_SPREADS - 1}
                  aria-label="Next page"
                  className="flex items-center gap-1 rounded-sm px-2 sm:px-2.5 py-1.5 font-display text-xs tracking-wider uppercase text-[#e6ca89] transition-colors hover:bg-[#c9a257]/15 disabled:opacity-35 disabled:pointer-events-none"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <div className="h-4 w-px bg-[#c9a257]/25" />

                <button
                  type="button"
                  onClick={onCloseBook}
                  className="flex items-center gap-1 sm:gap-1.5 rounded-sm border border-[#c9a257]/35 px-2.5 sm:px-3 py-1.5 font-display text-[11px] tracking-[0.14em] uppercase text-[#dfc07b] hover:bg-[#7d261f]/40 hover:border-[#c9a257]/70 transition-colors whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Close Book</span>
                  <span className="sm:hidden">Close</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </footer>

      {/* TABLE OF CONTENTS DRAWER */}
      <AnimatePresence>
        {tocOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
            onClick={onToggleToc}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[82vh] overflow-y-auto rounded-sm border border-[#c9a257]/55 bg-[#1b100b] p-6 text-[#ebd8b5] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#c9a257]/30 pb-3 mb-4">
                <div>
                  <p className="font-display text-[11px] tracking-[0.22em] uppercase text-[#c9a257]">
                    Index of Chapters
                  </p>
                  <h2 className="font-display text-xl tracking-wide text-[#f6e7c8]">
                    Table of Contents
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onToggleToc}
                  aria-label="Close table of contents"
                  className="p-1.5 rounded-sm text-[#c9a257]/80 hover:text-[#f6e7c8] hover:bg-[#c9a257]/15"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                {TABLE_OF_CONTENTS.map((entry) => {
                  const active = currentSpread === entry.spreadIndex;
                  return (
                    <button
                      key={entry.chapter}
                      type="button"
                      onClick={() => {
                        onJumpToSpread(entry.spreadIndex);
                        onToggleToc();
                      }}
                      className={`w-full flex items-baseline justify-between gap-3 rounded-sm px-3 py-2 text-left transition-colors ${
                        active
                          ? 'bg-[#c9a257]/20 border border-[#c9a257]/45 text-[#fff0cc]'
                          : 'hover:bg-[#c9a257]/10 border border-transparent text-[#dfd0b1]'
                      }`}
                    >
                      <div>
                        <span className="font-display text-[11px] tracking-[0.15em] uppercase text-[#c9a257] block">
                          {entry.chapter}
                        </span>
                        <span className="font-serif text-base">{entry.title}</span>
                      </div>
                      <span className="font-display text-xs text-[#c9a257]/75 shrink-0">
                        p. {entry.pageLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
