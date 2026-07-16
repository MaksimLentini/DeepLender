// ============================================================
//  🔥 Firebase Config — ТОЛЬКО ДЛЯ БРАУЗЕРА
//  Убираем process.env, так как это Node.js код
// ============================================================

// ============================================================
//  🔥 ВАШ КОНФИГ FIREBASE (вставьте свои данные)
// ============================================================

const firebaseConfig = {
  apiKey: "AIzaSyBvX4QSkv8I4Xk5Q6s7p8t9u0i1o2p3q4r5s6t7u8v9w0x1y2z",
  authDomain: "deeplender-demo.firebaseapp.com",
  projectId: "deeplender-demo",
  storageBucket: "deeplender-demo.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};

// ============================================================
//  🔥 ИНИЦИАЛИЗАЦИЯ FIREBASE
// ============================================================

// Проверяем, что Firebase загружен
if (typeof firebase === 'undefined') {
  console.error('❌ Firebase SDK не загружен! Проверьте подключение в HTML.');
} else {
  // Проверяем, не инициализирован ли уже Firebase
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
    console.log('✅ Firebase инициализирован');
  } else {
    console.log('ℹ️ Firebase уже инициализирован');
  }
}

// ============================================================
//  🔥 ПОЛУЧАЕМ СЕРВИСЫ
// ============================================================

// Используем try/catch для безопасности
let auth, db, storage;

try {
  auth = firebase.auth();
  db = firebase.firestore();
  storage = firebase.storage();
  console.log('✅ Firebase сервисы получены');
} catch (error) {
  console.error('❌ Ошибка получения сервисов Firebase:', error);
}

// ============================================================
//  🔥 ЭКСПОРТ ДЛЯ ГЛОБАЛЬНОГО ИСПОЛЬЗОВАНИЯ
// ============================================================

// Делаем глобальными (для использования в других скриптах)
window.firebaseConfig = firebaseConfig;
window.auth = auth;
window.db = db;
window.storage = storage;

// ============================================================
//  🔥 ПРОВЕРКА ПОДКЛЮЧЕНИЯ
// ============================================================

// Проверяем состояние аутентификации
if (auth) {
  auth.onAuthStateChanged(user => {
    if (user) {
      console.log('✅ Пользователь авторизован:', user.email);
    } else {
      console.log('ℹ️ Пользователь не авторизован');
    }
  });
} else {
  console.error('❌ Auth не доступен');
}

console.log('🔷 Firebase Config загружен:', {
  apiKey: firebaseConfig.apiKey ? '✅ установлен' : '❌ не установлен',
  authDomain: firebaseConfig.authDomain || '❌ не установлен',
  projectId: firebaseConfig.projectId || '❌ не установлен'
});