import { useRef, useCallback } from 'react';

interface TimelineProps {
  videoDuration: number;
  thumbnails: React.MutableRefObject<(ImageBitmap | null)[]>;
  isReady: boolean;
  onScrub: (timestamp: number) => void;
}

export function Timeline({ videoDuration, thumbnails, isReady, onScrub }: TimelineProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef<HTMLDivElement>(null);
  const hoverPreviewRef = useRef<HTMLCanvasElement>(null);
  const hoverWrapperRef = useRef<HTMLDivElement>(null);
  const hoverCtxRef = useRef<CanvasRenderingContext2D | null>(null);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isReady || videoDuration === 0 || thumbnails.current.length === 0) return;

      const rect = timelineRef.current!.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const pct = Math.max(0, Math.min(1, x / rect.width));
      const timestamp = pct * videoDuration;

      // Move playhead
      if (playheadRef.current) {
        playheadRef.current.style.transform = `translateX(${x}px)`;
      }

      // Position hover preview wrapper
      const previewWidth = 160;
      const previewLeft = Math.max(0, Math.min(rect.width - previewWidth, x - previewWidth / 2));
      if (hoverWrapperRef.current) {
        hoverWrapperRef.current.style.left = `${previewLeft}px`;
      }

      // Find and draw nearest thumbnail
      const idx = Math.round(pct * (thumbnails.current.length - 1));
      const thumbnail = thumbnails.current[idx];

      if (thumbnail && hoverPreviewRef.current) {
        if (!hoverCtxRef.current) {
          hoverCtxRef.current = hoverPreviewRef.current.getContext('2d');
        }
        hoverCtxRef.current?.clearRect(0, 0, 160, 90);
        hoverCtxRef.current?.drawImage(thumbnail, 0, 0, 160, 90);
      }

      onScrub(timestamp);
    },
    [isReady, videoDuration, thumbnails, onScrub]
  );

  const handleMouseLeave = useCallback(() => {
    hoverCtxRef.current?.clearRect(0, 0, 160, 90);
  }, []);

  return (
    <div
      ref={timelineRef}
      className="relative h-12 bg-[#16213e] border border-[#0f3460] rounded-md cursor-crosshair overflow-visible hover:border-[#e94560] group"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={playheadRef}
        className="absolute top-0 bottom-0 w-0.5 bg-[#e94560] pointer-events-none z-10"
        style={{ transform: 'translateX(0)' }}
      />
      {/* Floating hover preview — appears on hover */}
      <div
        ref={hoverWrapperRef}
        className="absolute bottom-14 w-[160px] h-[90px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-100 z-30"
      >
        <canvas
          ref={hoverPreviewRef}
          width={160}
          height={90}
          className="w-full h-full bg-[#0f0f1a] border-2 border-[#e94560] rounded-md shadow-lg shadow-black/50"
        />
        {/* Tooltip arrow pointing down */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-[#e94560]" />
      </div>
    </div>
  );
}
