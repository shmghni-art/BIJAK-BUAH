import { Capacitor } from "@capacitor/core";
import { registerSW } from "virtual:pwa-register";
import { FRUITS } from "../data/fruits";

export const FRUIT_IMAGES_CACHE_NAME = "fruit-images-cache";

export interface OfflineStatusSnapshot {
  isOnline: boolean;
  isNativeApp: boolean;
  swReady: boolean;
  imagesCached: number;
  imagesTotal: number;
  isCachingAssets: boolean;
  offlineReady: boolean;
}

type OfflineListener = (snapshot: OfflineStatusSnapshot) => void;

class OfflineAssetManager {
  private initialized = false;
  private listeners = new Set<OfflineListener>();
  private assetSyncPromise: Promise<void> | null = null;

  private state: OfflineStatusSnapshot = {
    isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
    isNativeApp: Capacitor.isNativePlatform(),
    swReady: Capacitor.isNativePlatform(),
    imagesCached: Capacitor.isNativePlatform() ? FRUITS.length : 0,
    imagesTotal: FRUITS.length,
    isCachingAssets: false,
    offlineReady: Capacitor.isNativePlatform(),
  };

  public getSnapshot(): OfflineStatusSnapshot {
    return { ...this.state };
  }

  public subscribe(listener: OfflineListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private updateState(patch: Partial<OfflineStatusSnapshot>): void {
    const next: OfflineStatusSnapshot = {
      ...this.state,
      ...patch,
    };
    next.offlineReady =
      next.isNativeApp ||
      (next.swReady &&
        next.imagesCached >= next.imagesTotal &&
        next.imagesTotal > 0);
    this.state = next;
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public init(): void {
    if (this.initialized || typeof window === "undefined") return;
    this.initialized = true;

    const handleOnline = () => {
      this.updateState({ isOnline: true });
      if (!this.state.isNativeApp) {
        void this.verifyAndCacheAllAssets();
      }
    };
    const handleOffline = () => {
      this.updateState({ isOnline: false });
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Inside native Capacitor Android APK, all images, fonts and code are bundled in local APK assets
    if (this.state.isNativeApp) {
      this.updateState({
        swReady: true,
        imagesCached: FRUITS.length,
      });
      return;
    }

    // Register Service Worker via vite-plugin-pwa for web / PWA offline operation
    try {
      registerSW({
        immediate: true,
        onRegisteredSW: () => {
          void this.checkServiceWorkerReady();
        },
        onOfflineReady: () => {
          this.updateState({ swReady: true });
          void this.verifyAndCacheAllAssets();
        },
      });
    } catch {
      // Fallback check below
    }

    void this.checkServiceWorkerReady().then(() => {
      void this.verifyAndCacheAllAssets();
    });
  }

  private async checkServiceWorkerReady(): Promise<boolean> {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      return false;
    }
    try {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) =>
          window.setTimeout(() => resolve(null), 4000)
        ),
      ]);
      const ready = Boolean(reg?.active);
      if (ready) {
        this.updateState({ swReady: true });
      }
      return ready;
    } catch {
      return false;
    }
  }

  public async verifyCachedAssets(): Promise<{ images: number }> {
    if (typeof caches === "undefined") {
      return { images: 0 };
    }
    try {
      const imgCache = await caches.open(FRUIT_IMAGES_CACHE_NAME);

      let imgCount = 0;
      for (const fruit of FRUITS) {
        if (!fruit.imageUrl) continue;
        const match = await imgCache.match(fruit.imageUrl);
        if (match) imgCount++;
      }

      this.updateState({ imagesCached: imgCount });
      return { images: imgCount };
    } catch {
      return { images: 0 };
    }
  }

  /**
   * Verifies and caches all 50 local 3D fruit images into Cache Storage (zero online API calls).
   */
  public async verifyAndCacheAllAssets(): Promise<void> {
    if (this.state.isNativeApp) return;
    await this.checkServiceWorkerReady();
    const { images } = await this.verifyCachedAssets();

    if (
      images < FRUITS.length &&
      typeof navigator !== "undefined" &&
      navigator.onLine
    ) {
      await this.syncLocalAssetsToCache();
    }
  }

  public async syncLocalAssetsToCache(): Promise<void> {
    if (
      this.state.isNativeApp ||
      typeof caches === "undefined" ||
      typeof navigator === "undefined" ||
      !navigator.onLine
    ) {
      return;
    }
    if (this.assetSyncPromise) return this.assetSyncPromise;

    this.assetSyncPromise = (async () => {
      this.updateState({ isCachingAssets: true });
      try {
        const imgCache = await caches.open(FRUIT_IMAGES_CACHE_NAME);

        // Cache any missing optimized 3D fruit images (~2.5 MB total)
        const missingImages: string[] = [];
        for (const fruit of FRUITS) {
          if (!fruit.imageUrl) continue;
          if (!(await imgCache.match(fruit.imageUrl))) {
            missingImages.push(fruit.imageUrl);
          }
        }

        const BATCH_SIZE = 6;
        let imagesSoFar = FRUITS.length - missingImages.length;
        for (let i = 0; i < missingImages.length; i += BATCH_SIZE) {
          if (!navigator.onLine) break;
          const batch = missingImages.slice(i, i + BATCH_SIZE);
          await Promise.all(
            batch.map(async (url) => {
              try {
                const res = await fetch(url, { cache: "no-cache" });
                if (res.ok) {
                  await imgCache.put(url, res.clone());
                  imagesSoFar += 1;
                }
              } catch {
                // Retry on next online session
              }
            })
          );
          this.updateState({
            imagesCached: Math.min(imagesSoFar, FRUITS.length),
          });
        }

        // Final strict verification pass directly against Cache Storage
        await this.verifyCachedAssets();
      } finally {
        this.updateState({ isCachingAssets: false });
        this.assetSyncPromise = null;
      }
    })();

    return this.assetSyncPromise;
  }
}

export const offlineManager = new OfflineAssetManager();
