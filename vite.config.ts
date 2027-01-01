import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      /* الريلود التلقائي بيتخطى أي حماية للتطبيق: ورقة امتحان مفتوحة اتقفلت
         واترجعت لأول سؤال. بنسجّل التحديث ونطبقه احنا في الوقت الآمن. */
      registerType: 'prompt',
      // التسجيل من مكان واحد بس: src/main.tsx بينادي registerSW().
      // من غير السطر ده الـplugin ممكن يحقن سكريبت تاني في index.html
      // فيبقى عندنا تسجيلين لنفس الـworker.
      injectRegister: null,
      // المانيفست الوحيد هو public/manifest.json — مفيش ملف تاني يتولّد
      manifest: false,
      includeAssets: ['robots.txt', 'push-sw.js'],
      workbox: {
        // الـworker اللي بينزل للمتصفح هو الملف اللي Workbox بيولّده،
        // والـpush handler بيتحمّل جواه من push-sw.js. مفيش public/sw.js
        // تاني (اتشال): الملف القديم كان بيتمسح في البيلد فمكانه ماكانش
        // بيوصل للمستخدم، وكان بيدّي إحساس إن فيه worker تاني شغال.
        importScripts: ['/push-sw.js'],
        /* pfb و ttf بتاعة خطوط pdf.js القياسية: من غيرها الملف اللي مش
           مضمّم خطوطه بيطلع فاضي أو بخط غلط وانت أوفلاين. */
        /* الصور مش في البرستة: ٢.٤ ميجا صور كانت بتنزل مع أول زيارة عشان
           تتحفظ للأوفلاين، وده كان بيزاحم التحميل الحقيقي. الصور بقت
           CacheFirst وقت ما تتعرض، والبرستة فضلت للكود والخطوط والملفات
           اللي الأوفلاين محتاجها فعلاً. */
        globPatterns: [
          '**/*.{js,mjs,css,html,ico,svg,woff2,json,pfb,ttf,otf,bcmap}',
          'icons/*.png',
        ],
        // الأيقونة الأصلية 1024 للفن فقط: مش محتاجة تتحمل مع كل تحديث
        /* أكبر شانكين مش في البرستة: صفحة يوتيوب ٥٢٤ ك.ب وكانت بتنزل مع
           أول زيارة لحد ما فتحها حد، ومحرك الـpdf ٣١٩ ك.ب. الاتنين بيتخزنوا
           أول ما يتفتحوا فعلاً (runtimeCaching تحت)، فالأوفلاين بيفضل شغال
           بعد أول زيارة للصفحة، وأول تحميل بقى أخف بحوالي ٨٤٠ ك.ب. */
        globIgnores: [
          '**/icons/icon.png',
          '**/youtube-lessons.json',
          '**/YouTubePage-*.js',
          '**/pdf.worker.min-*.js',
        ],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        // صفحة التشخيص وملف المانيفست لازم يروحوا للشبكة، مش لـ index.html:
        // من غير كده الـ navigateFallback بيرجّع التطبيق بدل الصفحة نفسها.
        navigateFallbackDenylist: [/^\/diag\.html/, /^\/manifest\.json$/],
        runtimeCaching: [
          {
            /* الشانكات الكبيرة المستثناة من البرستة: تتخزن أول ما تتفتح. */
            urlPattern: /\/assets\/(YouTubePage-|pdf\.worker\.min-).*\.js$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'page-chunks',
              expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 60 },
            },
          },
          {
            /* صور الواجهة: تتخزن أول ما تتعرض، وتفضل للأوفلاين بعد كده. */
            urlPattern: /\.(?:png|jpe?g|webp|avif)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'images',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'app-images-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 60
              }
            }
          },
          {
            /* الصفحة نفسها (index.html) بتيجي من الشبكة الأول: الكاش يبقى
               خطة الاحتياطي لما النت يقطع. لو خدناها من الكاش على طول،
               الطالب بيفضل على بندل قديم بعد كل نشر. */
            urlPattern: ({ request }) => request.destination === 'document',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'app-shell',
              networkTimeoutSeconds: 4,
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          },
          {
            urlPattern: ({ request }) =>
              request.destination === 'script' ||
              request.destination === 'style',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'app-static-assets',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          }
        ]
      }
    })
  ],
  build: {
    target: 'esnext',
    minify: 'esbuild',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          ui: ['framer-motion', 'lucide-react']
        }
      }
    }
  }
});