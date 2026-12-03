// Web push: receives FCM messages while the site is closed or in the
// background. Must stay at the site root. Keep the config in sync with the
// `web` options in lib/firebase_options.dart.
importScripts('https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyBwvGGOQyml42CVyreX4mw6qytdnHrH7J4',
  appId: '1:600107924644:web:4665daaa14bca68a10ba31',
  messagingSenderId: '600107924644',
  projectId: 'domains-app-a6a9b',
  authDomain: 'domains-app-a6a9b.firebaseapp.com',
  storageBucket: 'domains-app-a6a9b.firebasestorage.app',
});

const messaging = firebase.messaging();

// Pushes with a `notification` block are drawn by the SDK itself. Data-only
// pushes are drawn here, unless they are silent state updates.
messaging.onBackgroundMessage((payload) => {
  if (payload.notification) return;
  const data = payload.data || {};
  // Silent state updates (PushNotificationEvent.silent in Dart).
  if (data.event === 'library_status') return;
  const title = data.title || 'Domains';
  return self.registration.showNotification(title, {
    body: data.body || '',
    icon: 'icons/Icon-192.png',
    data: data,
  });
});

// Tap: focus an open tab of the site, or open a new one.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      return clients.openWindow('./');
    })
  );
});
