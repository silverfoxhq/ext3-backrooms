// EXT3 // BACKROOMS 99 — HYPER-REALISTIC MIXED-MEDIA PHOTO ASSET LOADER
// Loads authentic 1994 photographic intrusions (Trinitron CRT TV, optical pool water caustics,
// midnight rain-streaked glass, corroded iron valve pipe, peeling Backrooms wallpaper/concrete)
// to composite seamlessly into the crisp 32-bit pixel-art world!

const REAL_ASSET_PATHS = {
  crtTv: "./assets/real/crt_tv.png",
  waterCaustics: "./assets/real/water_caustics.jpg",
  rainWindow: "./assets/real/rain_window.jpg",
  rustedPipe: "./assets/real/rusted_pipe.png",
  crumblingPatch: "./assets/real/crumbling_patch.png",
};

export const realMedia = {
  ready: {},
  images: {},
  waterPattern: null,
};

for (const [key, src] of Object.entries(REAL_ASSET_PATHS)) {
  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    realMedia.images[key] = img;
    realMedia.ready[key] = true;
    if (key === "waterCaustics") {
      realMedia.waterPattern = null; // rebuild lazily on first ctx
    }
  };
  img.onerror = () => {
    realMedia.ready[key] = false;
  };
  img.src = src;
}

export function getRealImage(key) {
  return realMedia.ready[key] ? realMedia.images[key] : null;
}

export function getWaterPattern(ctx) {
  const img = getRealImage("waterCaustics");
  if (!img) return null;
  if (!realMedia.waterPattern) {
    try {
      realMedia.waterPattern = ctx.createPattern(img, "repeat");
    } catch {
      return null;
    }
  }
  return realMedia.waterPattern;
}
