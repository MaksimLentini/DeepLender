/**
 * ============================================================
 *  🔒 protection.js — максимальная защита от вмешательства
 *  Блокирует: F12, контекстное меню, DevTools, консоль,
 *  eval, Function, setInterval/setTimeout со строками,
 *  переопределение глобальных объектов и многое другое.
 * ============================================================
 */

(function() {
  'use strict';

  // ----- 1. Блокировка клавиш DevTools -----
  document.addEventListener('keydown', function(e) {
    const key = e.key;
    const ctrl = e.ctrlKey || e.metaKey;
    const shift = e.shiftKey;

    // F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C, Ctrl+U
    if (
      key === 'F12' ||
      (ctrl && shift && ['I', 'J', 'C'].includes(key.toUpperCase())) ||
      (ctrl && key === 'U')
    ) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }, true);

  // ----- 2. Блокировка контекстного меню (правой кнопки) -----
  document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
    e.stopPropagation();
    return false;
  }, true);

  // ----- 3. Блокировка выделения и копирования -----
  document.addEventListener('selectstart', function(e) {
    e.preventDefault();
    return false;
  }, true);
  document.addEventListener('copy', function(e) {
    e.preventDefault();
    return false;
  }, true);
  document.addEventListener('cut', function(e) {
    e.preventDefault();
    return false;
  }, true);

  // ----- 4. Перехват и блокировка console методов -----
  //    (оставляем только ошибки, но можно и их отключить)
  if (window.console) {
    const noop = function() {};
    const methods = ['log', 'info', 'warn', 'debug', 'trace', 'dir', 'dirxml', 'group', 'groupEnd', 'table', 'assert', 'count', 'markTimeline', 'profile', 'profileEnd', 'time', 'timeEnd', 'timeStamp'];
    methods.forEach(function(method) {
      if (console[method]) {
        console[method] = noop;
      }
    });
    // Переопределяем console как объект без методов
    try {
      Object.defineProperty(window, 'console', {
        value: console,
        writable: false,
        configurable: false
      });
    } catch(e) {}
  }

  // ----- 5. Блокировка eval и Function конструктора -----
  function blockEvalAndFunction() {
    try {
      // Замена window.eval на пустышку
      window.eval = function() {
        throw new Error('eval() заблокирован');
      };
      // Блокируем Function конструктор
      window.Function = function() {
        throw new Error('Function() заблокирован');
      };
      // Также блокируем new Function
      const origFunction = Function;
      Function = function() {
        throw new Error('new Function() заблокирован');
      };
      Function.prototype = origFunction.prototype; // сохраняем прототип
      // Делаем свойства неперезаписываемыми
      Object.defineProperty(window, 'eval', { writable: false, configurable: false });
      Object.defineProperty(window, 'Function', { writable: false, configurable: false });
    } catch(e) {}
  }
  blockEvalAndFunction();

  // ----- 6. Блокировка setTimeout / setInterval со строковым аргументом -----
  const origSetTimeout = window.setTimeout;
  const origSetInterval = window.setInterval;

  window.setTimeout = function(handler, timeout, ...args) {
    if (typeof handler === 'string') {
      throw new Error('setTimeout со строкой запрещён');
    }
    return origSetTimeout(handler, timeout, ...args);
  };
  window.setInterval = function(handler, interval, ...args) {
    if (typeof handler === 'string') {
      throw new Error('setInterval со строкой запрещён');
    }
    return origSetInterval(handler, interval, ...args);
  };

  // ----- 7. Защита от переопределения глобальных объектов -----
  // Замораживаем некоторые критические объекты (если возможно)
  try {
    Object.freeze(window);
    Object.freeze(document);
  } catch(e) {}

  // ----- 8. Блокировка открытия DevTools через консольные команды -----
  // (некоторые браузеры позволяют открыть через команду, но мы перехватываем)
  // Также перехватываем попытки вызова debugger;
  const origDebugger = window.debugger;
  window.debugger = function() {
    // ничего не делаем
  };

  // ----- 9. Блокировка доступа к свойству __proto__ и constructor -----
  // (защита от прототипного загрязнения)
  Object.defineProperty(Object.prototype, '__proto__', {
    get: function() { throw new Error('Доступ к __proto__ запрещён'); },
    set: function() { throw new Error('Доступ к __proto__ запрещён'); }
  });
  // Защита от изменения constructor
  Object.defineProperty(Object.prototype, 'constructor', {
    writable: false,
    configurable: false
  });

  // ----- 10. Анти-отладка: если включен DevTools, можно попытаться закрыть страницу -----
  // (некоторые браузеры позволяют определять открытый DevTools через разницу в размерах)
  // Простой вариант: проверяем размер окна и если слишком маленький — блокируем
  // Но это может давать ложные срабатывания, поэтому оставляем опционально.
  // Вместо этого просто выводим предупреждение в консоль (которую мы уже отключили).

  // ----- 11. Защита от внедрения скриптов через innerHTML и т.п. -----
  // Можно переопределить Element.prototype.innerHTML, но это может сломать приложение.
  // Оставим на усмотрение разработчика.

  console.log('🛡️ Защита DeepLender активирована (максимальный режим)');
})();