import { useState, useRef, useEffect } from "react";
import { useVideoWorker } from "./hooks/useVideoWorker";
import { Player } from "./components/Player";
import { Timeline } from "./components/Timeline";
import bunnyVideo from "./assets/big-buck-bunny-trimmed.mp4";

export default function App() {
  const {
    loadVideo,
    thumbnails,
    videoInfo,
    isReady,
    thumbnailCount,
    thumbnailsReceived,
  } = useVideoWorker();

  const [status, setStatus] = useState("Loading Big Buck Bunny...");

  // Auto-load the default video on mount
  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch(bunnyVideo, { signal: controller.signal });
        const blob = await res.blob();
        const file = new File([blob], "big-buck-bunny-trimmed.mp4", {
          type: "video/mp4",
        });
        setStatus("Loading video...");
        loadVideo(file);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setStatus("Failed to load default video.");
          console.error(err);
        }
      }
    })();
    return () => controller.abort();
  }, []);
  const playerCanvasRef = useRef<HTMLCanvasElement>(null);
  const playerCtxRef = useRef<CanvasRenderingContext2D | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus("Loading video...");
    loadVideo(file);
  };

  // Poll for thumbnail updates (since refs don't trigger re-renders)
  useEffect(() => {
    const checkReady = () => {
      if (isReady.current && videoInfo.current) {
        const received = thumbnailsReceived.current;
        const total = thumbnailCount.current;

        if (received === total) {
          setStatus(`Ready! ${total} thumbnails — hover timeline to preview`);
        } else {
          setStatus(`Thumbnail ${received}/${total}...`);
        }

        // Initialize player canvas once
        if (playerCanvasRef.current && !playerCtxRef.current) {
          playerCanvasRef.current.width = videoInfo.current.width;
          playerCanvasRef.current.height = videoInfo.current.height;
          playerCtxRef.current = playerCanvasRef.current.getContext("2d");
        }
      }
    };

    const interval = setInterval(checkReady, 100);
    return () => clearInterval(interval);
  });

  const handleScrub = (timestamp: number) => {
    if (!videoInfo.current) return;
    const pct = timestamp / videoInfo.current.duration;
    const idx = Math.round(pct * (thumbnails.current.length - 1));
    const thumbnail = thumbnails.current[idx];

    if (thumbnail && playerCtxRef.current && playerCanvasRef.current) {
      playerCtxRef.current.clearRect(
        0,
        0,
        playerCanvasRef.current.width,
        playerCanvasRef.current.height,
      );
      playerCtxRef.current.drawImage(
        thumbnail,
        0,
        0,
        playerCanvasRef.current.width,
        playerCanvasRef.current.height,
      );
    }

    setStatus(
      `${timestamp.toFixed(2)}s / ${videoInfo.current.duration.toFixed(2)}s (thumbnail #${idx + 1})`,
    );
  };

  return (
    <div className="w-full max-w-[900px] mx-auto flex flex-col gap-4 p-5">
      <input
        type="file"
        accept="video/*"
        onChange={handleFileChange}
        className="self-start p-2.5 text-sm text-white bg-[#16213e] border border-[#0f3460] rounded-md cursor-pointer"
      />

      <div className="flex justify-center items-center bg-[#0f0f1a] rounded-lg overflow-hidden min-h-[200px]">
        <canvas
          ref={playerCanvasRef}
          className="max-w-full max-h-[480px] block"
        />
      </div>

      <Timeline
        videoDuration={videoInfo.current?.duration ?? 0}
        thumbnails={thumbnails}
        isReady={isReady.current}
        onScrub={handleScrub}
      />

      <p className="text-sm text-gray-400 text-center">{status}</p>
    </div>
  );
}
