// detection.worker.ts

// Mesaj geldiğinde tetiklenir
self.onmessage = (event) => {
  console.log("Worker: Patron mesaj attı ->", event.data);

  // CEVAP VERME KISMI BURASI
  // Hedef belirtmene gerek yok, direkt postMessage de.
  // O zaten bu worker'ı kim çağırdıysa ona gider.
  self.postMessage("Tamamdır patron, mesajını aldım!");
};