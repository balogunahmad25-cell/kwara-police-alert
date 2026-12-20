// Kwara Police Alert - service worker (shows notifications when the app is closed)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data.json(); } catch (e) { d = { title: "New alert", body: "Open the app to read it." }; }
  const urgent = d.priority === "urgent";
  event.waitUntil(
    self.registration.showNotification(d.title || "New alert", {
      body: d.body || "",
      tag: d.id ? "alert-" + d.id : "alert",
      requireInteraction: urgent,
      vibrate: urgent ? [300, 150, 300, 150, 300] : [200],
      data: { url: self.registration.scope }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ("focus" in c) return c.focus(); }
      return self.clients.openWindow(url);
    })
  );
});
