// src/core/engine.ts

export class DetectionEngine {
  private worker: Worker;
  
  // Dışarıya haber vermek için callback (Basit event yapısı)
  public onResult: ((data: any) => void) | null = null;

  constructor() {
    // Worker'ı burada başlatıyoruz
    this.worker = new Worker(new URL('../workers/detection.worker.ts', import.meta.url), {
      type: 'module'
    });

    this.initListener();
  }

  private initListener() {
    // Worker'dan gelen karmaşık mesajları burada dinle
    this.worker.onmessage = (event) => {
      const { type, payload } = event.data;

      if (type === 'DETECTION_RESULT') {
        // Dışarıya sadece temiz veriyi haber ver
        if (this.onResult) {
          this.onResult(payload);
        }
      }
    };
  }

  // Dışarıdan görüntü verisi alıp worker'a ileten metod
  public processFrame(imageData: ImageData) {
    // Transferable Object kullanarak performanslı gönderim
    this.worker.postMessage(
      { type: 'PROCESS_IMAGE', data: imageData }, 
      [imageData.data.buffer] // Sıfır kopyalama (Zero-copy) transferi
    );
  }

  public terminate() {
    this.worker.terminate();
  }
}