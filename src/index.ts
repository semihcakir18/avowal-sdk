// src/index.ts
import { CameraManager } from './ui/camera';
import { DetectionEngine } from './core/engine';

export class AvowalSDK {
  private camera: CameraManager;
  private engine: DetectionEngine;

  constructor(config: { selector: string }) {
    this.camera = new CameraManager(config.selector);
    this.engine = new DetectionEngine();

    // Bağlantıyı Kur: Engine bir şey bulunca ne yapalım?
    this.engine.onResult = (result) => {
      console.log("SDK Sonuç Yakaladı:", result);
      // İleride buraya: this.events.emit('face-detected', result); gelecek
    };
  }

  public async start() {
    await this.camera.startStream();
    
    // Kamera döngüsünü başlatıyoruz
    // CameraManager'a "Her karede bu fonksiyonu çalıştır" diyebilirsin
    this.loop();
  }

  private loop() {
    // 1. Video frame'ini canvas'a çiz
    this.camera.drawCurrentFrame();

    // 2. Canvas'tan görüntü verisini al
    const imageData = this.camera.captureFrame();

    // 3. Engine'e gönder (Worker arkada halleder)
    if (imageData) {
      this.engine.processFrame(imageData);
    }

    // 4. Bir sonraki frame'de tekrar çalış
    requestAnimationFrame(() => this.loop());
  }
}

// ---------------------------------------------------------
// TEST ALANI (Geliştirme yaparken burayı açık tutabilirsin)
// ---------------------------------------------------------

// Sayfa yüklendiğinde otomatik çalışsın diye:
document.addEventListener("DOMContentLoaded", () => {
  // index.html içindeki <div id="app"></div>'i hedefliyoruz
  const sdk = new AvowalSDK({ selector: "#app" });
  sdk.start();
});
