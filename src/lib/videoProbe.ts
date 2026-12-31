import type { ImportedVideo } from '../types';

function waitForMetadata(video: HTMLVideoElement): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('video-timeout'));
    }, 12000);
    const cleanup = () => {
      window.clearTimeout(timer);
      video.removeEventListener('loadedmetadata', onLoaded);
      video.removeEventListener('error', onError);
    };
    const onLoaded = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('video-decode'));
    };
    video.addEventListener('loadedmetadata', onLoaded);
    video.addEventListener('error', onError);
  });
}

function waitForPlayable(video: HTMLVideoElement): Promise<void> {
  if (video.readyState >= 2) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error('video-load-timeout'));
    }, 15000);
    const cleanup = () => {
      window.clearTimeout(timer);
      video.removeEventListener('loadeddata', onReady);
      video.removeEventListener('canplay', onReady);
      video.removeEventListener('error', onError);
    };
    const onReady = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('video-decode'));
    };
    video.addEventListener('loadeddata', onReady);
    video.addEventListener('canplay', onReady);
    video.addEventListener('error', onError);
  });
}

function seekToFrame(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      video.removeEventListener('seeked', finish);
      resolve();
    };
    // Seeking a multi-minute file can take several seconds under software
    // decoding (e.g. headless test browsers). Wait for the real frame.
    const timer = window.setTimeout(finish, 12000);
    video.addEventListener('seeked', finish);
    try {
      video.currentTime = Math.max(0, time);
    } catch {
      finish();
    }
  });
}

/**
 * Read real metadata and grab a poster frame from a local File in the browser.
 * P0: everything stays local; no upload and no external request.
 */
export async function probeVideoFile(file: File): Promise<ImportedVideo> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.src = objectUrl;

    await waitForMetadata(video);
    await waitForPlayable(video);

    if (!video.videoWidth || !video.videoHeight) {
      throw new Error('video-no-picture');
    }

    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const width = video.videoWidth;
    const height = video.videoHeight;

    // Grab a frame further in so an old film's dark lead-in does not become
    // the poster frame. Short clips use 8% of their duration instead.
    const target =
      duration > 30
        ? Math.min(8, duration * 0.08)
        : Math.max(0, Math.min(duration * 0.08, Math.max(0, duration - 0.05)));
    await seekToFrame(video, target);

    const canvas = document.createElement('canvas');
    const maxWidth = 1280;
    const scale = Math.min(1, maxWidth / width);
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas-unavailable');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const poster = canvas.toDataURL('image/jpeg', 0.84);

    return {
      name: file.name,
      size: file.size,
      mime: file.type || 'video/*',
      duration,
      width,
      height,
      posterTime: target,
      poster,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
