import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { PAGES, PageLink, TOTAL_TURNING_LEAVES } from '../../data/bookData';
import { BOOK_DIM, easeInOutCubic } from '../bookConstants';
import { createCoverLeatherTextures } from '../textures/leatherTexture';
import { createPaperAuxiliaryTextures } from '../textures/paperEdgeTexture';
import { renderBookPage, RenderedPageResult } from '../textures/pageRenderer';
import {
  BackCoverMesh,
  BookSpineMesh,
  createBookBoardGeometry,
  FrontCoverMesh,
} from './BookCoverAssembly';
import { DeformablePage } from './DeformablePage';

interface BookModelProps {
  isOpen: boolean;
  currentSpread: number; // 0..7
  reducedMotion: boolean;
  onOpenBook: () => void;
  onNextPage: () => void;
  onPrevPage: () => void;
  onHoverLink: (link: PageLink | null) => void;
}

/**
 * Complete photorealistic 3D hardcover book resting on the study table:
 * - Physical beveled leather front & back covers with 3D gold ornamentation
 * - Curved 3D ribbed spine with raised hubs & headbands
 * - Layered paper-edge block with real thickness
 * - 7 physically deformable 3D turning leaves (16 pages / 8 spreads)
 * - Crimson silk bookmark ribbon
 */
export const BookModel: React.FC<BookModelProps> = ({
  isOpen,
  currentSpread,
  reducedMotion,
  onOpenBook,
  onNextPage,
  onPrevPage,
  onHoverLink,
}) => {
  const { PAGE_W, PAGE_H, COVER_W, COVER_THICKNESS, BLOCK_THICKNESS } = BOOK_DIM;

  const bookRootRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);
  const spineGroupRef = useRef<THREE.Group>(null);
  const openProgressRef = useRef<number>(isOpen ? 1 : 0);

  const [hoveredState, setHoveredState] = useState<'none' | 'cover' | 'left' | 'right' | 'link'>('none');
  const [fontsLoaded, setFontsLoaded] = useState(false);

  // Wait for classical serif Google Fonts before rendering Canvas2D page & cover textures
  useEffect(() => {
    let active = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsLoaded(true);
      });
    } else {
      setFontsLoaded(true);
    }
    return () => {
      active = false;
    };
  }, []);

  // Cursor feedback
  useEffect(() => {
    if (hoveredState === 'link' || hoveredState === 'cover' || hoveredState === 'left' || hoveredState === 'right') {
      document.body.style.cursor = 'pointer';
    } else {
      document.body.style.cursor = 'auto';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredState]);

  const leather = useMemo(() => createCoverLeatherTextures(), [fontsLoaded]);
  const paperAux = useMemo(() => createPaperAuxiliaryTextures(), []);
  const boardGeom = useMemo(
    () => createBookBoardGeometry(COVER_W, BOOK_DIM.COVER_H, COVER_THICKNESS),
    [COVER_W, COVER_THICKNESS]
  );

  // Render all 16 high-DPI antique book pages
  const renderedPages: RenderedPageResult[] = useMemo(
    () => PAGES.map((spec) => renderBookPage(spec)),
    [fontsLoaded]
  );

  useEffect(() => {
    return () => {
      leather.dispose();
      paperAux.dispose();
      boardGeom.dispose();
      renderedPages.forEach((p) => p.texture.dispose());
    };
  }, [leather, paperAux, boardGeom, renderedPages]);

  // Paper block materials (layered edge textures on outer sides + matte ivory top)
  const blockMaterials = useMemo(() => {
    const edgeMat = new THREE.MeshStandardMaterial({
      map: paperAux.edgeMap,
      bumpMap: paperAux.edgeBump,
      bumpScale: 0.008,
      roughness: 0.88,
      metalness: 0.02,
    });
    const ivoryTopMat = new THREE.MeshStandardMaterial({
      color: '#e8d8b6',
      roughness: 0.9,
      metalness: 0.02,
    });
    // BoxGeometry groups: 0=+X(fore-edge), 1=-X(spine), 2=+Y(top), 3=-Y(bottom), 4=+Z(bottom-edge), 5=-Z(top-edge)
    return [edgeMat, ivoryTopMat, ivoryTopMat, ivoryTopMat, edgeMat, edgeMat];
  }, [paperAux]);

  // Page 15 (Epilogue) material resting atop the right base block
  const epilogueMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: renderedPages[15].texture,
        roughness: 0.86,
        metalness: 0.02,
      }),
    [renderedPages]
  );

  // Page 0 (Ex Libris) material resting on the opened front cover pad
  const exLibrisMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: renderedPages[0].texture,
        roughness: 0.86,
        metalness: 0.02,
      }),
    [renderedPages]
  );

  useEffect(() => {
    return () => {
      blockMaterials.forEach((m) => m.dispose());
      epilogueMat.dispose();
      exLibrisMat.dispose();
    };
  }, [blockMaterials, epilogueMat, exLibrisMat]);

  // Smooth open/close animation of the front cover, spine flex, and book centering on the desk
  useFrame((_, delta) => {
    const targetOpen = isOpen ? 1 : 0;
    const speed = reducedMotion ? 16 : 2.35;
    const diff = targetOpen - openProgressRef.current;

    if (Math.abs(diff) > 0.0005) {
      openProgressRef.current += diff * Math.min(1, delta * speed);
      if (Math.abs(targetOpen - openProgressRef.current) < 0.0008) {
        openProgressRef.current = targetOpen;
      }
    }

    const p = easeInOutCubic(openProgressRef.current);

    // Slide entire book gently from centered-closed (-COVER_W/2) to centered-open (0)
    if (bookRootRef.current) {
      bookRootRef.current.position.x = (-COVER_W / 2) * (1 - p);
    }

    // Rotate front cover physically around spine hinge (+PI swings cover up & left onto table)
    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.z = p * Math.PI;
    }

    // Spine adjusts smoothly as cover opens flat
    if (spineGroupRef.current) {
      spineGroupRef.current.rotation.z = p * (Math.PI * 0.48);
      spineGroupRef.current.position.y = BOOK_DIM.HINGE_Y * (1 - p * 0.65);
    }
  });

  // Base block heights on right and left sides
  // Closed: right block is full BLOCK_THICKNESS (0.34).
  // Open: right block holds the bulk base (0.24), left pad inside front cover holds a gentle 0.06 stack.
  const rightBaseThickness = isOpen ? 0.22 : BLOCK_THICKNESS;
  const rightBaseTopY = COVER_THICKNESS + rightBaseThickness;

  // Inside the opened front cover pivot (which flips 180° around Y=HINGE_Y),
  // local Y for the front cover's inner surface is `BLOCK_THICKNESS / 2` (which lands at world Y = COVER_THICKNESS = 0.075 when open!).
  const leftPadThickness = 0.065;
  const leftBaseTopY = COVER_THICKNESS + leftPadThickness;

  // Helper for UV link hits on fixed Page 0 (Ex Libris) & Page 15 (Epilogue)
  const checkFixedPageLinks = (e: ThreeEvent<PointerEvent | MouseEvent>, links: PageLink[]) => {
    if (!e.uv || !isOpen) return null;
    const u = e.uv.x;
    const canvasY = 1 - e.uv.y;
    for (const l of links) {
      if (!l.rect) continue;
      if (u >= l.rect.x && u <= l.rect.x + l.rect.w && canvasY >= l.rect.y && canvasY <= l.rect.y + l.rect.h) {
        return l;
      }
    }
    return null;
  };

  // Crimson silk bookmark ribbon geometry emerging from bottom edge of book
  const ribbonGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, COVER_THICKNESS + 0.02, PAGE_H * 0.42),
      new THREE.Vector3(0.12, COVER_THICKNESS + 0.015, PAGE_H * 0.54),
      new THREE.Vector3(0.28, 0.012, PAGE_H * 0.66),
      new THREE.Vector3(0.55, 0.008, PAGE_H * 0.78),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.024, 6, false);
  }, [COVER_THICKNESS, PAGE_H]);

  useEffect(() => {
    return () => ribbonGeom.dispose();
  }, [ribbonGeom]);

  return (
    <group ref={bookRootRef} position={[-COVER_W / 2, 0, 0]}>
      {/* 1. BACK COVER resting flush on table Y = 0 */}
      <BackCoverMesh leather={leather} endpaperMap={paperAux.endpaperMap} boardGeom={boardGeom} />

      {/* 2. CURVED 3D RIBBED SPINE */}
      <group ref={spineGroupRef} position={[0.01, BOOK_DIM.HINGE_Y, 0]}>
        <BookSpineMesh leather={leather} />
      </group>

      {/* 3. RIGHT PAPER BLOCK (Thick layered ivory pages beneath turning leaves) */}
      <mesh
        position={[PAGE_W / 2 + 0.015, COVER_THICKNESS + rightBaseThickness / 2, 0]}
        material={blockMaterials}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[PAGE_W, rightBaseThickness, PAGE_H]} />
      </mesh>

      {/* Page 15 (Epilogue) printed atop the Right Paper Block (visible when open at final spread) */}
      {isOpen && (
        <mesh
          position={[PAGE_W / 2 + 0.015, rightBaseTopY + 0.002, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={epilogueMat}
          receiveShadow
          onPointerMove={(e) => {
            if (currentSpread < 7) return;
            e.stopPropagation();
            const hit = checkFixedPageLinks(e, renderedPages[15].links);
            if (hit) {
              onHoverLink(hit);
              setHoveredState('link');
            } else {
              onHoverLink(null);
              setHoveredState('none');
            }
          }}
          onPointerOut={() => {
            onHoverLink(null);
            setHoveredState('none');
          }}
          onClick={(e) => {
            if (currentSpread < 7) return;
            e.stopPropagation();
            const hit = checkFixedPageLinks(e, renderedPages[15].links);
            if (hit) window.open(hit.url, '_blank', 'noopener,noreferrer');
          }}
        >
          <planeGeometry args={[PAGE_W, PAGE_H]} />
        </mesh>
      )}

      {/* 4. FRONT COVER PIVOTING PHYSICALLY AROUND SPINE HINGE */}
      <group ref={frontCoverPivotRef} position={[0.01, BOOK_DIM.HINGE_Y, 0]}>
        <FrontCoverMesh
          leather={leather}
          endpaperMap={paperAux.endpaperMap}
          boardGeom={boardGeom}
          onCoverClick={() => {
            if (!isOpen) onOpenBook();
          }}
          onCoverHover={(hovering) => {
            if (!isOpen) setHoveredState(hovering ? 'cover' : 'none');
          }}
        />

        {/* Left Page Stack Pad + Page 0 (Ex Libris) attached inside the front cover!
            Wait: when open (rotZ = PI), local Y = BLOCK_THICKNESS/2 - 0.002 moves to world Y = 0.075.
            Offsetting downward in local Y (toward -Y_local, which becomes +Y_world when open!)
            raises the left pad to world Y = COVER_THICKNESS + leftPadThickness! */}
        <mesh
          position={[PAGE_W / 2 + 0.015, BOOK_DIM.BLOCK_THICKNESS / 2 - leftPadThickness / 2 - 0.002, 0]}
          material={blockMaterials}
          castShadow
          receiveShadow
          visible={isOpen}
        >
          <boxGeometry args={[PAGE_W, leftPadThickness, PAGE_H]} />
        </mesh>

        {isOpen && (
          <mesh
            position={[PAGE_W / 2 + 0.015, BOOK_DIM.BLOCK_THICKNESS / 2 - leftPadThickness - 0.004, 0]}
            rotation={[Math.PI / 2, 0, Math.PI]}
            material={exLibrisMat}
            receiveShadow
            onPointerMove={(e) => {
              if (currentSpread > 0) return;
              e.stopPropagation();
              const hit = checkFixedPageLinks(e, renderedPages[0].links);
              if (hit) {
                onHoverLink(hit);
                setHoveredState('link');
              } else {
                onHoverLink(null);
                setHoveredState('none');
              }
            }}
            onPointerOut={() => {
              onHoverLink(null);
              setHoveredState('none');
            }}
            onClick={(e) => {
              if (currentSpread > 0) return;
              e.stopPropagation();
              const hit = checkFixedPageLinks(e, renderedPages[0].links);
              if (hit) window.open(hit.url, '_blank', 'noopener,noreferrer');
            }}
          >
            <planeGeometry args={[PAGE_W, PAGE_H]} />
          </mesh>
        )}
      </group>

      {/* 5. SEVEN DEFORMABLE 3D TURNING LEAVES (Pages 1..14) */}
      {Array.from({ length: TOTAL_TURNING_LEAVES }).map((_, i) => {
        const frontPageIdx = i * 2 + 1;
        const backPageIdx = i * 2 + 2;
        const restYRight = rightBaseTopY + (TOTAL_TURNING_LEAVES - i) * 0.0075;
        const restYLeft = leftBaseTopY + (i + 1) * 0.0075;

        return (
          <DeformablePage
            key={i}
            leafIndex={i}
            isTurned={i < currentSpread}
            isBookOpen={isOpen}
            openProgressRef={openProgressRef}
            frontTexture={renderedPages[frontPageIdx].texture}
            backTexture={renderedPages[backPageIdx].texture}
            frontLinks={renderedPages[frontPageIdx].links}
            backLinks={renderedPages[backPageIdx].links}
            restYRight={restYRight}
            restYLeft={restYLeft}
            reducedMotion={reducedMotion}
            onTurnForward={onNextPage}
            onTurnBackward={onPrevPage}
            onHoverLink={(link) => {
              onHoverLink(link);
              setHoveredState(link ? 'link' : 'none');
            }}
            onHoverCorner={(side) => {
              setHoveredState(side ? side : 'none');
            }}
          />
        );
      })}

      {/* 6. CRIMSON SILK BOOKMARK RIBBON */}
      <mesh geometry={ribbonGeom} scale={[1, 0.25, 1]} castShadow receiveShadow>
        <meshStandardMaterial color="#7e1f1b" roughness={0.62} metalness={0.08} />
      </mesh>
    </group>
  );
};
