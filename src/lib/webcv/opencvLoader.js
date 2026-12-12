// Singleton loader untuk OpenCV.js (WASM) — dimuat dari lokal /opencv/opencv.js (bebas CORS & cepat)

const OPENCV_SOURCES = [
  '/opencv/opencv.js',
  'https://docs.opencv.org/4.10.0/opencv.js',
];

let opencvPromise = null;

async function resolveGlobalCv(timeoutMs = 25000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();

    const check = () => {
      const cvObj = window.cv;

      // Sudah siap langsung sebagai instance cv
      if (cvObj && typeof cvObj.Mat === 'function') {
        resolve(cvObj);
        return;
      }

      // OpenCV.js 4.9+ / 4.10 mengembalikan Promise pada window.cv
      if (cvObj && typeof cvObj.then === 'function') {
        cvObj
          .then((resolved) => {
            if (resolved && typeof resolved.Mat === 'function') {
              window.cv = resolved;
              resolve(resolved);
            } else {
              reject(new Error('Runtime OpenCV.js tidak mengembalikan modul cv.Mat.'));
            }
          })
          .catch(reject);
        return;
      }

      // OpenCV.js versi fungsi factory
      if (typeof cvObj === 'function') {
        try {
          const maybePromise = cvObj();
          if (maybePromise && typeof maybePromise.then === 'function') {
            maybePromise
              .then((resolved) => {
                window.cv = resolved;
                resolve(resolved);
              })
              .catch(reject);
            return;
          }
        } catch {
          // lanjut polling
        }
      }

      // OpenCV.js versi klasik dengan onRuntimeInitialized
      if (cvObj && typeof cvObj === 'object' && !cvObj.__lestariHooked) {
        cvObj.__lestariHooked = true;
        const prevCb = cvObj.onRuntimeInitialized;
        cvObj.onRuntimeInitialized = () => {
          if (typeof prevCb === 'function') prevCb();
          if (window.cv && typeof window.cv.Mat === 'function') {
            resolve(window.cv);
          }
        };
      }

      if (Date.now() - start > timeoutMs) {
        reject(new Error('Waktu inisialisasi OpenCV.js habis.'));
        return;
      }

      setTimeout(check, 100);
    };

    check();
  });
}

function injectScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset.opencvJs = 'true';
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error(`Gagal mengunduh script dari ${src}`));
    };
    document.head.appendChild(script);
  });
}

export function loadOpenCV() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('OpenCV.js hanya dapat dijalankan di browser.'));
  }

  if (window.cv && typeof window.cv.Mat === 'function') {
    return Promise.resolve(window.cv);
  }

  if (opencvPromise) {
    return opencvPromise;
  }

  opencvPromise = (async () => {
    const existing = document.querySelector('script[data-opencv-js="true"]');
    if (existing) {
      return resolveGlobalCv(20000);
    }

    let lastError = null;
    for (const url of OPENCV_SOURCES) {
      try {
        await injectScript(url);
        const cv = await resolveGlobalCv(25000);
        return cv;
      } catch (err) {
        lastError = err;
        document.querySelectorAll('script[data-opencv-js="true"]').forEach((s) => s.remove());
        try {
          delete window.cv;
        } catch {
          window.cv = undefined;
        }
      }
    }

    throw (
      lastError ||
      new Error('Gagal memuat OpenCV.js lokal maupun CDN.')
    );
  })().catch((err) => {
    opencvPromise = null;
    throw err;
  });

  return opencvPromise;
}
