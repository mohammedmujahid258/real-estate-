import { useCallback, useEffect, useRef } from 'react';
import { getFrameUrl, TOTAL_FRAMES } from '../utils/frames';

const CONCURRENCY = 6;

/**
 * Preloads all 240 frames in a two-pass order (every 4th frame first for instant
 * full-page scrubbing coverage, then all remaining frames) with img.decode().
 */
export function useScrollFrames(onFrameDecoded) {
  const imagesRef = useRef(new Array(TOTAL_FRAMES).fill(null));
  const loadingRef = useRef(new Set());
  const queueRef = useRef([]);
  const activeCountRef = useRef(0);
  const mountedRef = useRef(true);
  const callbackRef = useRef(onFrameDecoded);
  callbackRef.current = onFrameDecoded;

  const processQueue = useCallback(() => {
    while (activeCountRef.current < CONCURRENCY && queueRef.current.length > 0) {
      const index = queueRef.current.shift();
      if (imagesRef.current[index] || loadingRef.current.has(index)) {
        continue;
      }

      loadingRef.current.add(index);
      activeCountRef.current += 1;

      const img = new Image();
      img.decoding = 'async';
      img.src = getFrameUrl(index);

      const finalize = () => {
        loadingRef.current.delete(index);
        activeCountRef.current -= 1;

        if (!mountedRef.current) return;

        if (!imagesRef.current[index]) {
          imagesRef.current[index] = img;
          callbackRef.current?.(index, img);
        }
        processQueue();
      };

      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(finalize).catch(finalize);
        } else {
          finalize();
        }
      };

      img.onerror = () => {
        loadingRef.current.delete(index);
        activeCountRef.current -= 1;
        if (mountedRef.current) {
          processQueue();
        }
      };
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    // Pass 1: every 4th frame for immediate coverage across the entire scroll range
    // Pass 2: all remaining frames for 100% frame-by-frame smoothness
    const pass1 = [];
    const pass2 = [];
    for (let i = 0; i < TOTAL_FRAMES; i += 1) {
      if (i % 4 === 0) {
        pass1.push(i);
      } else {
        pass2.push(i);
      }
    }

    queueRef.current = [...pass1, ...pass2];
    processQueue();

    return () => {
      mountedRef.current = false;
    };
  }, [processQueue]);

  const prioritizeAround = useCallback(
    (centerIndex) => {
      const priority = [];
      for (let offset = -4; offset <= 4; offset += 1) {
        const idx = centerIndex + offset;
        if (
          idx >= 0 &&
          idx < TOTAL_FRAMES &&
          !imagesRef.current[idx] &&
          !loadingRef.current.has(idx)
        ) {
          priority.push(idx);
        }
      }
      if (priority.length === 0) return;
      const prioritySet = new Set(priority);
      queueRef.current = [
        ...priority,
        ...queueRef.current.filter((idx) => !prioritySet.has(idx)),
      ];
      processQueue();
    },
    [processQueue]
  );

  const getNearestImage = useCallback((targetIndex) => {
    const images = imagesRef.current;
    if (images[targetIndex]) return images[targetIndex];

    for (let radius = 1; radius < 12; radius += 1) {
      if (targetIndex - radius >= 0 && images[targetIndex - radius]) {
        return images[targetIndex - radius];
      }
      if (targetIndex + radius < TOTAL_FRAMES && images[targetIndex + radius]) {
        return images[targetIndex + radius];
      }
    }
    return null;
  }, []);

  return {
    getImage: (index) => imagesRef.current[index],
    getNearestImage,
    prioritizeAround,
  };
}
