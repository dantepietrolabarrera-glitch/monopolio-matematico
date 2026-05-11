import { useRef, useState, useCallback } from 'react';
import { useMotionValue, useSpring, animate, type MotionValue } from 'framer-motion';

export type CameraMode = 'follow' | 'free';

const MIN_ZOOM      = 0.18;
const MAX_ZOOM      = 1.6;
const FOLLOW_ZOOM   = 0.65;
const OVERVIEW_ZOOM = 0.38;

export interface CameraController {
  panX: MotionValue<number>;
  panY: MotionValue<number>;
  zoom: MotionValue<number>;
  boardRotation:  MotionValue<number>; // degrees (animated)
  rotationSteps:  number;              // increments on each 90° click → triggers re-follow
  mode:     CameraMode;
  dragging: boolean;
  setMode:      (m: CameraMode) => void;
  focusOn:      (bx: number, by: number, targetZoom?: number) => void;
  focusOnMany:  (positions: { x: number; y: number }[]) => void;
  rotateBoard90: () => void;
  onWheel:        (e: React.WheelEvent) => void;
  onPointerDown:  (e: React.PointerEvent) => void;
  onPointerMove:  (e: React.PointerEvent) => void;
  onPointerUp:    () => void;
}

export function useCameraController(): CameraController {
  const [mode, setModeState]     = useState<CameraMode>('follow');
  const [dragging, setDragging]  = useState(false);
  const [rotationSteps, setRotationSteps] = useState(0);

  const panX          = useMotionValue(0);
  const panY          = useMotionValue(0);
  const zoom          = useSpring(OVERVIEW_ZOOM, { stiffness: 80, damping: 22 });
  const boardRotation = useMotionValue(0);

  // Live refs for use inside callbacks (avoid stale closures)
  const curZoom     = useRef(OVERVIEW_ZOOM);
  const curPan      = useRef({ x: 0, y: 0 });
  const targetRot   = useRef(0);   // intended final rotation (updated on click)
  const lastPtr     = useRef({ x: 0, y: 0 });
  const isDragging  = useRef(false);

  zoom.on('change',          v => { curZoom.current   = v; });
  panX.on('change',          v => { curPan.current.x  = v; });
  panY.on('change',          v => { curPan.current.y  = v; });

  const setMode = useCallback((m: CameraMode) => setModeState(m), []);

  // focusOn uses targetRot so the camera lands correctly even mid-rotation-animation
  const focusOn = useCallback((bx: number, by: number, targetZoom = FOLLOW_ZOOM) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const R  = (targetRot.current * Math.PI) / 180;
    // With transform order translate→rotate→scale (origin 0,0):
    // screen = (panX + bx·zoom·cos R − by·zoom·sin R,
    //           panY + bx·zoom·sin R + by·zoom·cos R)
    const tx = vw / 2 - targetZoom * (bx * Math.cos(R) - by * Math.sin(R));
    const ty = vh / 2 - targetZoom * (bx * Math.sin(R) + by * Math.cos(R));
    animate(panX, tx, { type: 'spring', stiffness: 90, damping: 22 });
    animate(panY, ty, { type: 'spring', stiffness: 90, damping: 22 });
    zoom.set(targetZoom);
  }, [panX, panY, zoom]);

  const focusOnMany = useCallback((positions: { x: number; y: number }[]) => {
    if (positions.length === 0) return;
    const ax = positions.reduce((s, p) => s + p.x, 0) / positions.length;
    const ay = positions.reduce((s, p) => s + p.y, 0) / positions.length;
    focusOn(ax, ay, OVERVIEW_ZOOM);
  }, [focusOn]);

  // Each click adds 90° clockwise (smooth spring animation)
  const rotateBoard90 = useCallback(() => {
    const newDeg = targetRot.current + 90;
    targetRot.current = newDeg;
    animate(boardRotation, newDeg, { type: 'spring', stiffness: 90, damping: 22 });
    setRotationSteps(prev => prev + 1);
  }, [boardRotation]);

  // Zoom toward cursor (works in both modes)
  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.88 : 1.12;
    const nz   = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, curZoom.current * factor));
    const rect = e.currentTarget.getBoundingClientRect();
    const cx   = e.clientX - rect.left;
    const cy   = e.clientY - rect.top;
    const nx   = cx - (cx - curPan.current.x) * (nz / curZoom.current);
    const ny   = cy - (cy - curPan.current.y) * (nz / curZoom.current);
    zoom.set(nz);
    panX.set(nx);
    panY.set(ny);
  }, [panX, panY, zoom]);

  // Drag pan (free mode only)
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (mode !== 'free') return;
    isDragging.current = true;
    setDragging(true);
    lastPtr.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, [mode]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastPtr.current.x;
    const dy = e.clientY - lastPtr.current.y;
    lastPtr.current = { x: e.clientX, y: e.clientY };
    panX.set(curPan.current.x + dx);
    panY.set(curPan.current.y + dy);
  }, [panX, panY]);

  const onPointerUp = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    setDragging(false);
  }, []);

  return {
    panX, panY, zoom, boardRotation,
    rotationSteps,
    mode, dragging, setMode,
    focusOn, focusOnMany, rotateBoard90,
    onWheel, onPointerDown, onPointerMove, onPointerUp,
  };
}
