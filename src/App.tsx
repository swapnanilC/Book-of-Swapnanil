import React, { Component, ErrorInfo, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { PageLink, TOTAL_SPREADS } from './data/bookData';
import { BookScene } from './three/BookScene';
import { OverlayUI } from './components/OverlayUI';
import { FallbackReader } from './components/FallbackReader';

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D scene error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return <FallbackReader />;
    }
    return this.props.children;
  }
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function App() {
  const [webglAvailable] = useState<boolean>(() => detectWebGL());
  const [isOpen, setIsOpen] = useState(false);
  const [currentSpread, setCurrentSpread] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<PageLink | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [zoomCommand, setZoomCommand] = useState<{ id: number; delta: number }>({ id: 0, delta: 0 });
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [mobileSide, setMobileSide] = useState<'left' | 'right'>('right');
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMotion);

    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMotion);
    };
  }, []);

  const handleOpenBook = useCallback(() => {
    setIsOpen(true);
    setHoveredLink(null);
  }, []);

  const handleCloseBook = useCallback(() => {
    setTocOpen(false);
    setHoveredLink(null);
    setCurrentSpread(0);
    setIsOpen(false);
  }, []);

  const handleNextPage = useCallback(() => {
    if (!isOpen) {
      setIsOpen(true);
      return;
    }
    setHoveredLink(null);
    setCurrentSpread((prev) => Math.min(TOTAL_SPREADS - 1, prev + 1));
    if (isMobile) setMobileSide('right');
  }, [isOpen, isMobile]);

  const handlePrevPage = useCallback(() => {
    if (!isOpen) return;
    setHoveredLink(null);
    setCurrentSpread((prev) => Math.max(0, prev - 1));
    if (isMobile) setMobileSide('left');
  }, [isOpen, isMobile]);

  const handleJumpToSpread = useCallback(
    (spreadIndex: number) => {
      setHoveredLink(null);
      if (!isOpen) setIsOpen(true);
      setCurrentSpread(Math.max(0, Math.min(TOTAL_SPREADS - 1, spreadIndex)));
    },
    [isOpen]
  );

  // Keyboard navigation (ArrowLeft / ArrowRight / Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleNextPage();
      } else if (e.key === 'ArrowLeft') {
        handlePrevPage();
      } else if (e.key === 'Escape') {
        if (tocOpen) setTocOpen(false);
        else if (isOpen) handleCloseBook();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextPage, handlePrevPage, handleCloseBook, tocOpen, isOpen]);

  // Mobile horizontal swipe gesture for turning pages when open
  const onTouchStart = (e: React.TouchEvent) => {
    if (!isOpen || e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!isOpen || touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) handleNextPage();
      else handlePrevPage();
    }
  };

  if (!webglAvailable) {
    return <FallbackReader />;
  }

  return (
    <SceneErrorBoundary>
      <div
        className="relative w-full h-full overflow-hidden bg-[#090605]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <BookScene
          isOpen={isOpen}
          currentSpread={currentSpread}
          isMobile={isMobile}
          mobileSide={mobileSide}
          resetSignal={resetSignal}
          zoomCommand={zoomCommand}
          reducedMotion={reducedMotion}
          onOpenBook={handleOpenBook}
          onNextPage={handleNextPage}
          onPrevPage={handlePrevPage}
          onHoverLink={setHoveredLink}
        />

        <OverlayUI
          isOpen={isOpen}
          currentSpread={currentSpread}
          tocOpen={tocOpen}
          isMobile={isMobile}
          mobileSide={mobileSide}
          hoveredLink={hoveredLink}
          onOpenBook={handleOpenBook}
          onCloseBook={handleCloseBook}
          onNextPage={handleNextPage}
          onPrevPage={handlePrevPage}
          onJumpToSpread={handleJumpToSpread}
          onToggleToc={() => setTocOpen((v) => !v)}
          onResetCamera={() => setResetSignal((s) => s + 1)}
          onZoom={(delta) => setZoomCommand((prev) => ({ id: prev.id + 1, delta }))}
          onToggleMobileSide={setMobileSide}
        />
      </div>
    </SceneErrorBoundary>
  );
}

export default App;
