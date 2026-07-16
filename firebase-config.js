// ============================================================
//  🔥 Firebase Config — с переменными окружения
//  Поддерживает: Render (production) и локальную разработку
// ============================================================

// Для локальной разработки загружаем .env
try {
  // Проверяем, что мы не в браузере
  if (typeof process !== 'undefined' && process.env) {
    require('dotenv').config();
  }
} catch (e) {
  // Если dotenv не установлен — игнорируем
}

// ============================================================
//  🔥 ВАШ КОНФИГ FIREBASE
//  Замените значения по умолчанию на свои
// ============================================================

const firebaseConfig = {
  // Используем переменные окружения (на Render)
  // или значения по умолчанию (для локальной разработки)
  apiKey: process.env.FIREBASE_API_KEY || "AIzaSyBvX4QSkv8I4Xk5Q6s7p8t9u0i1o2p3q4r5s6t7u8v9w0x1y2z",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "deeplender-demo.firebaseapp.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "deeplender-demo",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "deeplender-demo.appspot.com",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "123456789012",
  appId: process.env.FIREBASE_APP_ID || "1:123456789012:web:abcdef1234567890",
  measurementId: process.env.FIREBASE_MEASUREMENT_ID || "G-XXXXXXXXXX"
};

// ============================================================
//  ИНИЦИАЛИЗАЦИЯ FIREBASE
// ============================================================

// Проверяем, что Firebase уже не инициализирован
if (typeof firebase !== 'undefined' && !firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Получаем сервисы
const auth = typeof firebase !== 'undefined' ? firebase.auth() : null;
const db = typeof firebase !== 'undefined' ? firebase.firestore() : null;
const storage = typeof firebase !== 'undefined' ? firebase.storage() : null;

// ============================================================
//  ЭКСПОРТ
// ============================================================

// Экспорт для Node.js (сервер)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { firebaseConfig, auth, db, storage };
}

// Экспорт для браузера (клиент)
if (typeof window !== 'undefined') {
  window.firebaseConfig = firebaseConfig;
  window.auth = auth;
  window.db = db;
  window.storage = storage;
}

// Логируем конфиг для отладки (только в development)
if (process.env.NODE_ENV !== 'production') {
  console.log('🔷 Firebase Config загружен:', {
    apiKey: firebaseConfig.apiKey ? '✅ установлен' : '❌ не установлен',
    authDomain: firebaseConfig.authDomain || '❌ не установлен',
    projectId: firebaseConfig.projectId || '❌ не установлен',
    storageBucket: firebaseConfig.storageBucket || '❌ не установлен'
  });
}