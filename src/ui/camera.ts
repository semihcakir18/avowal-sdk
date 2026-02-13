// src/ui/camera.ts

export class CameraManager {
  private hostElement: HTMLElement; // Müşterinin div'i (#app)
  private shadowRoot: ShadowRoot;   // Senin izole alanın
  private videoElement: HTMLVideoElement;
  private canvasElement: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(selector: string) {
    // 1. Müşterinin verdiği div'i bul
    const element = document.querySelector(selector);
    if (!element) {
      throw new Error(`AvowalSDK Error: Element ${selector} bulunamadı!`);
    }
    this.hostElement = element as HTMLElement;

    // 2. O div'in içine Shadow DOM aç (Dışarıdaki CSS'ten etkilenmez)
    this.shadowRoot = this.hostElement.attachShadow({ mode: 'open' });

    // 3. UI Elementlerini oluştur (Video gizli, Canvas görünür)
    this.videoElement = document.createElement('video');
    this.videoElement.style.display = 'none'; // Videoyu gizle, biz canvas kullanacağız
    this.videoElement.autoplay = true;
    this.videoElement.playsInline = true;

    this.canvasElement = document.createElement('canvas');
    // Canvas'a stil ver (Shadow DOM içinde olduğu için sadece burayı etkiler)
    this.canvasElement.style.width = '100%';
    this.canvasElement.style.height = '100%';
    this.canvasElement.style.objectFit = 'cover';
    this.canvasElement.style.borderRadius = '12px'; // Biraz estetik

    // 4. Elementleri Shadow DOM'a ekle
    this.shadowRoot.appendChild(this.videoElement);
    this.shadowRoot.appendChild(this.canvasElement);

    // 5. Context'i al
    this.ctx = this.canvasElement.getContext('2d')!;
  }

  // Kamerayı başlatan fonksiyon
  async startStream() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' }
      });
      
      this.videoElement.srcObject = stream;
      
      // Video metadatasını bekle ki canvas boyutunu ayarlayabilelim
      this.videoElement.onloadedmetadata = () => {
        this.canvasElement.width = this.videoElement.videoWidth;
        this.canvasElement.height = this.videoElement.videoHeight;
        this.play();
      };
    } catch (err) {
      console.error("Kamera izni hatası:", err);
    }
  }

  // Döngüyü başlatan fonksiyon (Render Loop)
  private play() {
    if (this.videoElement.paused || this.videoElement.ended) return;

    // Videodaki görüntüyü Canvas'a çiz
    this.ctx.drawImage(this.videoElement, 0, 0, this.canvasElement.width, this.canvasElement.height);

    // Sonsuz döngü (60 FPS için)
    requestAnimationFrame(() => this.play());
  }
}