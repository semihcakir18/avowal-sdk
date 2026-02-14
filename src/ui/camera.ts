// src/ui/camera.ts

export class CameraManager {
  private hostElement: HTMLElement; // Müşterinin div'i (#app)
  private shadowRoot: ShadowRoot;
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
    this.shadowRoot = this.hostElement.attachShadow({ mode: "open" });

    // 3. UI Elementlerini oluştur (Video gizli, Canvas görünür)
    this.videoElement = document.createElement("video");
    this.videoElement.style.display = "none"; // Videoyu gizle, biz canvas kullanacağız
    this.videoElement.autoplay = true;
    this.videoElement.playsInline = true;

    this.canvasElement = document.createElement("canvas");
    // Canvas'a stil ver (Shadow DOM içinde olduğu için sadece burayı etkiler)
    this.canvasElement.style.width = "50%";
    this.canvasElement.style.height = "50%";
    this.canvasElement.style.objectFit = "cover";
    this.canvasElement.style.borderRadius = "12px";
    console.log(
      "Canvas size : ",
      this.canvasElement.width,
      this.canvasElement.height,
    );

    // 4. Elementleri Shadow DOM'a ekle
    this.shadowRoot.appendChild(this.videoElement);
    this.shadowRoot.appendChild(this.canvasElement);

    // 5. Context'i al
    this.ctx = this.canvasElement.getContext("2d")!;
  }

  // Kamerayı başlatan fonksiyon
  async startStream() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: "user" },
      });

      this.videoElement.srcObject = stream;

      // Video metadatasını bekle ki canvas boyutunu ayarlayabilelim
      this.videoElement.onloadedmetadata = () => {
        this.canvasElement.width = this.videoElement.videoWidth;
        this.canvasElement.height = this.videoElement.videoHeight;
        console.log(
          "Canvas size after metadata load : ",
          this.canvasElement.width,
          this.canvasElement.height,
        );
        // Artık play() metodunu burada çağırmıyoruz
        // Render loop'u SDK tarafında kontrol ediliyor
      };
    } catch (err) {
      console.error("Kamera izni hatası:", err);
    }
  }

  // Video frame'ini canvas'a çizen metod
  // Artık döngüyü SDK kontrol ediyor, bu metod sadece çizim yapıyor
  public drawCurrentFrame(): void {
    if (this.videoElement.paused || this.videoElement.ended) return;

    // Videodaki görüntüyü Canvas'a çiz
    this.ctx.drawImage(
      this.videoElement,
      0,
      0,
      this.canvasElement.width,
      this.canvasElement.height,
    );
  }
  public captureFrame(): ImageData | null {
    // 1. Güvenlik kontrolü: Video oynamıyorsa veya boyutu yoksa boş dön
    if (
      this.videoElement.paused ||
      this.videoElement.ended ||
      this.canvasElement.width === 0
    ) {
      return null;
    }

    // 2. Canvas üzerindeki pikselleri "ImageData" objesi olarak al
    // (x:0, y:0, genişlik, yükseklik)
    // Bu işlem CPU kullanır, o yüzden her milisaniyede bir çağırmamak lazım.
    return this.ctx.getImageData(
      0,
      0,
      this.canvasElement.width,
      this.canvasElement.height,
    );
  }
}
