const CACHE_NAME = 'kaix-tactical-kelly-v1';

// キャッシュするファイルのリスト
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// 【インストール時の処理】
// アプリが初めて開かれたときに、必要なファイルをキャッシュに保存します
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        // もしアイコンファイル等が無くてもインストールが止まらないようにエラーをキャッチ
        return cache.addAll(urlsToCache).catch(err => console.warn('Cache partially failed (might be missing icon files):', err));
      })
  );
});

// 【アクティベート時の処理】
// 新しいバージョン（CACHE_NAME）になったときに、古いキャッシュを自動で削除します
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// 【フェッチ（通信）時の処理】
// オフラインでも動くように「キャッシュ・ファースト（キャッシュがあればそれを返す）」で動作させます
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // キャッシュ内に該当データがあればそれを返す
        if (response) {
          return response;
        }
        // キャッシュになければネットワーク（サーバー）から取得する
        return fetch(event.request);
      })
  );
});
