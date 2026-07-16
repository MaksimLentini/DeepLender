// ============================================================
//  🔥 ВАШ КОНФИГ FIREBASE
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
//  🔥 ИНИЦИАЛИЗАЦИЯ
// ============================================================

// Проверяем, что Firebase загружен
if (typeof firebase === 'undefined') {
  console.error('❌ Firebase SDK не загружен! Проверьте подключение в HTML.');
} else {
  // Инициализируем
  firebase.initializeApp(firebaseConfig);
  console.log('✅ Firebase инициализирован');
}

// Получаем сервисы
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// ============================================================
//  🔥 ПРОВЕРКА ПОДКЛЮЧЕНИЯ (для отладки)
// ============================================================

// Проверяем, что Firebase видит конфиг
console.log('🔷 Firebase Config:', {
  apiKey: firebaseConfig.apiKey ? '✅ установлен' : '❌ не установлен',
  authDomain: firebaseConfig.authDomain || '❌ не установлен',
  projectId: firebaseConfig.projectId || '❌ не установлен'
});

// Проверяем аутентификацию
auth.onAuthStateChanged(user => {
  if (user) {
    console.log('✅ Пользователь авторизован:', user.email);
  } else {
    console.log('ℹ️ Пользователь не авторизован');
  }
});

// ============================================================
//  🔥 ЭКСПОРТ
// ============================================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { firebaseConfig, auth, db, storage };
}