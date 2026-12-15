import { useCallback, useEffect, useRef, useState } from 'react';
import { getFrameUrl, TOTAL_FRAMES } from '../utils/frames';

const CONCURRENCY = 6;
const INITIAL_BUFFER_TARGET = 12;

/**
 * Progressively preloads and decodes all timelapse JPG frames in sequence,
 * while allowing instant priority boosting when the user scrubs or jumps.
 */
export function useFramePreloader() {
  const imagesRef = useRef(new Array(TOTAL_FRAMES).fill(null));
  const loadingRef = useRef(new Set());
  const queueRef = useRef([]);
  const activeCountRef = useRef(0);
  const mountedRef = useRef(true);

  const [loadedCount, setLoadedCount] = useState(0);
  const [initialReady, setInitialReady] = useState(false);
  const [firstFrameReady, setFirstFrameReady] = useState(false);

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
          setLoadedCount((prev) => {
            const next = prev + 1;
            if (next >= INITIAL_BUFFER_TARGET) {
              setInitialReady(true);
            }
            return next;
          });
          if (index === 0) {
            setFirstFrameReady(true);
          }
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
    const initialQueue = Array.from({ length: TOTAL_FRAMES }, (_, i) => i);
    queueRef.current = initialQueue;
    processQueue();

    return () => {
      mountedRef.current = false;
    };
  }, [processQueue]);

  /**
   * Moves the target frame and a lookahead window to the front of the preload queue.
   */
  const prioritizeFrame = useCallback(
    (targetIndex) => {
      const lookahead = 16;
      const priorityIndices = [];
      for (let offset = 0; offset < lookahead; offset += 1) {
        const idx = (targetIndex + offset) % TOTAL_FRAMES;
        if (!imagesRef.current[idx] && !loadingRef.current.has(idx)) {
          priorityIndices.push(idx);
        }
      }

      if (priorityIndices.length === 0) return;

      const prioritySet = new Set(priorityIndices);
      queueRef.current = [
        ...priorityIndices,
        ...queueRef.current.filter((idx) => !prioritySet.has(idx)),
      ];
      processQueue();
    },
    [processQueue]
  );

  const getImage = useCallback((index) => imagesRef.current[index], []);

  return {
    loadedCount,
    totalFrames: TOTAL_FRAMES,
    progressPercent: Math.round((loadedCount / TOTAL_FRAMES) * 100),
    firstFrameReady,
    initialReady,
    prioritizeFrame,
    getImage,
  };
}
