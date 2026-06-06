import { Input, BlobSource, CanvasSink, ALL_FORMATS } from 'mediabunny';

const THUMBNAIL_COUNT = 50;
const THUMBNAIL_WIDTH = 160;

self.onmessage = async (event: MessageEvent<any>) => {
  const { type } = event.data;

  if (type === 'init') {
    const { file } = event.data;
    const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
    const videoTrack = await input.getPrimaryVideoTrack();

    if (!videoTrack) {
      self.postMessage({ type: 'error', message: 'No video track found.' });
      return;
    }

    const decodable = await videoTrack.canDecode();
    if (!decodable) {
      self.postMessage({ type: 'error', message: 'Format not supported.' });
      return;
    }

    const duration = await input.computeDuration();
    const width = await videoTrack.getDisplayWidth();
    const height = await videoTrack.getDisplayHeight();

    const sink = new CanvasSink(videoTrack, { width: THUMBNAIL_WIDTH });

    const timestamps = Array.from({ length: THUMBNAIL_COUNT }, (_, i) =>
      (i / (THUMBNAIL_COUNT - 1)) * duration
    );

    self.postMessage({ type: 'ready', duration, width, height, thumbnailCount: THUMBNAIL_COUNT });

    for (let i = 0; i < THUMBNAIL_COUNT; i++) {
      const t = timestamps[i];
      const result = await sink.getCanvas(t);

      if (result) {
        const bitmap = await createImageBitmap(result.canvas);
        self.postMessage(
          { type: 'thumbnail', bitmap, index: i, timestamp: t },
          { transfer: [bitmap] },
        );
      }
    }

    self.postMessage({ type: 'done' });
  }
};
