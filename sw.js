const CACHE_NAME = 'chuanxun-offline-v1';
const ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './vendor/localforage.min.js',
  './vendor/jszip.min.js',
  './vendor/fontawesome/css/all.min.css',
  './assets/icon.png'
];

// 安装时缓存基本文件
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

// 激活时清理旧缓存
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// 拦截网络请求，优先用本地缓存
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  
  e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      
      return fetch(e.request).then((networkResponse) => {
        // 如果是本地文件，顺便缓存起来
        if (e.request.url.startsWith(self.location.origin)) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, responseClone);
          }).catch(() => {});
        }
        return networkResponse;
      }).catch(() => {
        // 断网且没缓存时的兜底
        return caches.match('./index.html');
      });
    })
  );
});