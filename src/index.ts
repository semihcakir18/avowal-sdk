// src/index.ts
import { CameraManager } from './ui/camera';

// Kullanıcıya sunacağın ana sınıf
export class AvowalSDK {
  private camera: CameraManager;

  constructor(config: { selector: string }) {
    console.log("SDK Başlatılıyor...");
    // CameraManager'a "Git #app div'ine yerleş" diyoruz
    this.camera = new CameraManager(config.selector);
  }

  public async init() {
    await this.camera.startStream();
    console.log("Kamera akışı başladı ve Canvas'a çiziliyor.");
  }
}

// ---------------------------------------------------------
// TEST ALANI (Geliştirme yaparken burayı açık tutabilirsin)
// ---------------------------------------------------------

// Sayfa yüklendiğinde otomatik çalışsın diye:
document.addEventListener('DOMContentLoaded', () => {
  // index.html içindeki <div id="app"></div>'i hedefliyoruz
  const sdk = new AvowalSDK({ selector: '#app' });
  sdk.init();
});