/* 通知を受け取って表示し、アイコンのバッジに数字を出す（サービスワーカー）
   iPhone は「届いた通知は必ず表示する」決まりなので、どんな時も表示する */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { const p = e.data ? e.data.json() : {}; d = p.data || p; } catch (err) { }
  const n = Number(d.badge || 0);
  const badge = self.navigator.setAppBadge
    ? (n > 0 ? self.navigator.setAppBadge(n) : self.navigator.clearAppBadge()).catch(() => {})
    : Promise.resolve();
  e.waitUntil(Promise.all([badge, self.registration.showNotification(d.title || '中部伸誓会', {
    body: d.body || '新しいお知らせがあります',
    icon: 'icon-192.png',
    tag: 'shinseikai-' + Date.now(),
    data: { url: './' }
  })]));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('./');
  }));
});
