
/* =========================
   モグラたたきゲーム
   Service Worker
========================= */

// キャッシュのバージョン
const CACHE_NAME = "mole-game-cache-v1";

// キャッシュするファイル
const CACHE_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./images/mole.png",
    "./images/startgamen.webp",
    "./images/gamegamen.webp"
];


/* =========================
   インストール
   必要なファイルをキャッシュ
========================= */

self.addEventListener("install", event => {

    event.waitUntil(

        caches.open(CACHE_NAME)

            .then(cache => {

                return cache.addAll(CACHE_FILES);

            })

            .then(() => {

                // 新しいService Workerを有効化
                return self.skipWaiting();

            })

    );

});


/* =========================
   古いキャッシュを削除
========================= */

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys()

            .then(cacheNames => {

                return Promise.all(

                    cacheNames.map(cacheName => {

                        // 現在のバージョン以外を削除
                        if (cacheName !== CACHE_NAME) {

                            return caches.delete(cacheName);

                        }

                    })

                );

            })

            .then(() => {

                // 開いているページも制御する
                return self.clients.claim();

            })

    );

});


/* =========================
   ファイルの読み込み
   オフライン対応
========================= */

self.addEventListener("fetch", event => {

    // GET以外は対象外
    if (event.request.method !== "GET") {
        return;
    }

    // 同じサイトのファイルだけを対象にする
    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) {
        return;
    }

    event.respondWith(

        caches.match(event.request)

            .then(cachedResponse => {

                // キャッシュがあれば返す
                if (cachedResponse) {
                    return cachedResponse;
                }

                // キャッシュがなければネットワークから取得
                return fetch(event.request)

                    .then(response => {

                        // 正常なレスポンスだけキャッシュ
                        if (response && response.status === 200) {

                            const responseClone = response.clone();

                            caches.open(CACHE_NAME)

                                .then(cache => {

                                    cache.put(
                                        event.request,
                                        responseClone
                                    );

                                });

                        }

                        return response;

                    })

                    .catch(() => {

                        // オフラインでHTMLを開く場合
                        if (event.request.mode === "navigate") {

                            return caches.match("./index.html");

                        }

                    });

            })

    );

});
