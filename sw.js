/* Fonal – értesítések fogadása.
 * Az új iOS (18.4-től) a reggeli értesítést és a jelvényt maga teszi ki, ez a fájl a többi böngészőnek kell,
 * és az értesítésre koppintást kezeli. Az oldalt nem gyorsítótárazza, így a frissítés mindig rögtön látszik. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  if (e.notification) return;   // az iOS már összeállította az értesítést, változtatás nélkül kiteszi
  var m = null;
  try { m = e.data && e.data.json(); } catch (x) {}
  var n = (m && m.notification) || {};
  var db = m && m.app_badge !== undefined ? Number(m.app_badge) : NaN;
  var munka = [self.registration.showNotification(n.title || 'Nézz rá a mai szálaidra', {
    body: n.body || '', lang: 'hu', tag: n.tag || 'fonal-reggel', icon: 'ikon-512.png', data: { url: n.navigate || '' }
  })];
  if (self.navigator.setAppBadge && db >= 0) {
    munka.push((db ? self.navigator.setAppBadge(db) : self.navigator.clearAppBadge()).catch(function () {}));
  }
  e.waitUntil(Promise.all(munka));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    return l.length ? l[0].focus() : self.clients.openWindow(url);
  }));
});
