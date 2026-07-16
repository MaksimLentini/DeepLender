// ============================================================
//  🔷 DeepLender — Серверная часть (Node.js + Express)
//  Запуск: npm start
// ============================================================

// ============================================================
// 1. ЗАГРУЗКА ПЕРЕМЕННЫХ ОКРУЖЕНИЯ
// ============================================================

// Загружаем .env для локальной разработки
try {
  require('dotenv').config();
} catch (e) {
  // dotenv не установлен — используем переменные из Render
  console.log('ℹ️ dotenv не найден, используем системные переменные');
}

// Проверяем наличие ключей Firebase
const requiredEnvVars = [
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_STORAGE_BUCKET',
  'FIREBASE_MESSAGING_SENDER_ID',
  'FIREBASE_APP_ID'
];

const missingVars = requiredEnvVars.filter(key => !process.env[key]);
if (missingVars.length > 0) {
  console.warn('⚠️ Отсутствуют переменные окружения:', missingVars.join(', '));
  console.warn('ℹ️ Используются значения по умолчанию из firebase-config.js');
}

// ============================================================
// 2. ПОДКЛЮЧЕНИЕ ЗАВИСИМОСТЕЙ
// ============================================================

const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// 3. ЗАЩИТА ОТ DDoS И БРУТФОРСА
// ============================================================

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // максимум 100 запросов с одного IP
  message: 'Слишком много запросов, попробуйте позже',
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api', limiter);

// ============================================================
// 4. ЗАЩИТА ОТ XSS, CSRF И ДРУГИХ АТАК
// ============================================================

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://www.gstatic.com",
        "https://*.firebaseio.com",
        "https://*.googleapis.com"
      ],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: [
        "'self'",
        "data:",
        "https://*.googleapis.com",
        "https://*.gstatic.com",
        "https://images.unsplash.com",
        "https://ui-avatars.com"
      ],
      connectSrc: [
        "'self'",
        "https://*.firebaseio.com",
        "https://*.googleapis.com"
      ],
      fontSrc: ["'self'", "data:"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

// CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['https://deeplender-chat.onrender.com']
    : ['http://localhost:3000'],
  credentials: true
}));

// Сжатие
app.use(compression());

// ============================================================
// 5. ЛОГИРОВАНИЕ
// ============================================================

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// ============================================================
// 6. СТАТИЧЕСКИЕ ФАЙЛЫ
// ============================================================

app.use(express.static(path.join(__dirname), {
  maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0,
  etag: true,
  index: false
}));

// ============================================================
// 7. API МАРШРУТЫ
// ============================================================

app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    env: process.env.NODE_ENV,
    // Проверяем, загрузились ли переменные
    firebaseConfigured: !!process.env.FIREBASE_API_KEY
  });
});

// Проверка переменных окружения
app.get('/api/env-check', (req, res) => {
  // Скрываем реальные значения, показываем только статус
  res.json({
    nodeEnv: process.env.NODE_ENV || '❌ не установлен',
    port: process.env.PORT || '❌ не установлен',
    firebaseApiKey: process.env.FIREBASE_API_KEY ? '✅ установлен' : '❌ не установлен',
    firebaseAuthDomain: process.env.FIREBASE_AUTH_DOMAIN ? '✅ установлен' : '❌ не установлен',
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID ? '✅ установлен' : '❌ не установлен',
    firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET ? '✅ установлен' : '❌ не установлен',
    firebaseMessagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID ? '✅ установлен' : '❌ не установлен',
    firebaseAppId: process.env.FIREBASE_APP_ID ? '✅ установлен' : '❌ не установлен'
  });
});

// ============================================================
// 8. ОБРАБОТКА ОШИБОК
// ============================================================

app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  const message = process.env.NODE_ENV === 'production'
    ? 'Внутренняя ошибка сервера'
    : err.message;
  res.status(500).json({
    error: message,
    timestamp: new Date().toISOString()
  });
});

// ============================================================
// 9. ЗАПУСК
// ============================================================

app.listen(PORT, '0.0.0.0', () => {
  console.log('═══════════════════════════════════════════');
  console.log('  🔷 DeepLender Сервер запущен');
  console.log(`  📡 Порт: ${PORT}`);
  console.log(`  🌐 Режим: ${process.env.NODE_ENV || 'development'}`);
  console.log(`  🔗 URL: http://localhost:${PORT}`);
  console.log('  🛡️  Защита: максимальная');
  console.log('  🔥 Firebase: ' + (process.env.FIREBASE_API_KEY ? '✅ подключен' : '❌ не настроен'));
  console.log('═══════════════════════════════════════════');
});

process.on('SIGTERM', () => {
  console.log('🛑 Получен SIGTERM, завершаем работу...');
  process.exit(0);
});