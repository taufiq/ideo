import { useRef, useCallback, useEffect } from 'react';

export interface VideoInfo {
  duration: number;
  width: number;
  height: number;
}

export interface UseVideoWorkerReturn {
  loadVideo: (file: File) => void;
  thumbnails: React.MutableRefObject<(ImageBitmap | null)[]>;
  videoInfo: React.MutableRefObject<VideoInfo | null>;
  isReady: React.MutableRefObject<boolean>;
  thumbnailCount: React.MutableRefObject<number>;
  thumbnailsReceived: React.MutableRefObject<number>;
}

export function useVideoWorker(): UseVideoWorkerReturn {
  const workerRef = useRef<Worker | null>(null);
  const thumbnailsRef = useRef<(ImageBitmap | null)[]>([]);
  const videoInfoRef = useRef<VideoInfo | null>(null);
  const isReadyRef = useRef(false);
  const thumbnailCountRef = useRef(0);
  const thumbnailsReceivedRef = useRef(0);

  useEffect(() => {
    const worker = new Worker(new URL('../workers/videoWorker.ts', import.meta.url), {
      type: 'module',
    });
    workerRef.current = worker;

    worker.onmessage = (event) => {
      const data = event.data;

      if (data.type === 'ready') {
        videoInfoRef.current = {
          duration: data.duration,
          width: data.width,
          height: data.height,
        };
        thumbnailCountRef.current = data.thumbnailCount;
        thumbnailsRef.current = new Array(data.thumbnailCount).fill(null);
        isReadyRef.current = true;
      }

      if (data.type === 'thumbnail') {
        thumbnailsRef.current[data.index] = data.bitmap;
        thumbnailsReceivedRef.current++;
      }

      if (data.type === 'done') {
        // All thumbnails generated
      }

      if (data.type === 'error') {
        console.error('Worker error:', data.message);
      }
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  const loadVideo = useCallback((file: File) => {
    isReadyRef.current = false;
    thumbnailsReceivedRef.current = 0;
    thumbnailsRef.current = [];
    videoInfoRef.current = null;
    workerRef.current?.postMessage({ type: 'init', file });
  }, []);

  return {
    loadVideo,
    thumbnails: thumbnailsRef,
    videoInfo: videoInfoRef,
    isReady: isReadyRef,
    thumbnailCount: thumbnailCountRef,
    thumbnailsReceived: thumbnailsReceivedRef,
  };
}
