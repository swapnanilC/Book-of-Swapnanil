import React from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { PageLink } from '../data/bookData';
import { LibraryEnvironment } from './components/LibraryEnvironment';
import { BookModel } from './components/BookModel';
import { CameraRig } from './components/CameraRig';

interface BookSceneProps {
  isOpen: boolean;
  currentSpread: number;
  isMobile: boolean;
  mobileSide: 'left' | 'right';
  resetSignal: number;
  zoomCommand: { id: number; delta: number };
  reducedMotion: boolean;
  onOpenBook: () => void;
  onNextPage: () => void;
  onPrevPage: () => void;
  onHoverLink: (link: PageLink | null) => void;
}

export const BookScene: React.FC<BookSceneProps> = ({
  isOpen,
  currentSpread,
  isMobile,
  mobileSide,
  resetSignal,
  zoomCommand,
  reducedMotion,
  onOpenBook,
  onNextPage,
  onPrevPage,
  onHoverLink,
}) => {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [1.35, 3.85, 3.75], fov: 36, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      className="w-full h-full block"
    >
      <color attach="background" args={['#090605']} />
      <fog attach="fog" args={['#090605', 8.5, 21]} />

      <LibraryEnvironment reducedMotion={reducedMotion} />

      <BookModel
        isOpen={isOpen}
        currentSpread={currentSpread}
        reducedMotion={reducedMotion}
        onOpenBook={onOpenBook}
        onNextPage={onNextPage}
        onPrevPage={onPrevPage}
        onHoverLink={onHoverLink}
      />

      <CameraRig
        isOpen={isOpen}
        isMobile={isMobile}
        mobileSide={mobileSide}
        resetSignal={resetSignal}
        zoomCommand={zoomCommand}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
};
