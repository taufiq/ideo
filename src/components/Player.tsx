import { useRef, useEffect } from 'react';

interface PlayerProps {
  videoWidth: number;
  videoHeight: number;
}

export function Player({ videoWidth, videoHeight }: PlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.width = videoWidth;
      canvasRef.current.height = videoHeight;
      ctxRef.current = canvasRef.current.getContext('2d');
    }
  }, [videoWidth, videoHeight]);

  return (
    <div className="flex justify-center items-center bg-[#0f0f1a] rounded-lg overflow-hidden min-h-[200px]">
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-[480px] block"
      />
    </div>
  );
}

export function usePlayerContext() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  const initCanvas = (width: number, height: number) => {
    if (canvasRef.current) {
      canvasRef.current.width = width;
      canvasRef.current.height = height;
      ctxRef.current = canvasRef.current.getContext('2d');
    }
  };

  const drawThumbnail = (thumbnail: ImageBitmap) => {
    if (ctxRef.current && canvasRef.current) {
      ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      ctxRef.current.drawImage(thumbnail, 0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  return { canvasRef, initCanvas, drawThumbnail };
}
