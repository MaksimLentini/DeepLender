// ============================================================
//  🔷 DeepLender — Серверная часть (Node.js + Express)
// ============================================================

const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
//  ЗАЩИТНЫЕ ЗАГОЛОВКИ (исправленный CSP)
// ============================================================

app.use((req, res, next) => {
  // Разрешаем .map файлы (для отладки Firebase)
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://www.gstatic.com https://*.firebaseio.com https://*.googleapis.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://*.googleapis.com https://*.gstatic.com https://images.unsplash.com https://ui-avatars.com",
    // ⚠️ ВАЖНО: добавляем .gstatic.com для .map файлов
    "connect-src 'self' https://*.firebaseio.com https://*.googleapis.com https://www.gstatic.com",
    "font-src 'self' data:",
    "frame-src 'none'",
    "object-src 'none'"
  ].join('; '));
  
  next();
});

// ============================================================
//  СТАТИЧЕСКИЕ ФАЙЛЫ
// ============================================================

app.use(express.static(path.join(__dirname), {
  maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0,
  etag: true
}));

// ============================================================
//  ЗАПУСК СЕРВЕРА
// ============================================================

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🔷 DeepLender запущен на порту ${PORT}`);
});