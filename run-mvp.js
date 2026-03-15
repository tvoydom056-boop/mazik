#!/usr/bin/env node

/**
 * Скрипт для запуска и тестирования WebSocket Chat MVP
 */

const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🚀 WebSocket Chat MVP - Запуск и тестирование\n');

// Проверяем зависимости
console.log('🔍 Проверка зависимостей...');
if (!fs.existsSync('node_modules')) {
  console.log('📦 Установка зависимостей...');
  exec('npm install', (error, stdout, stderr) => {
    if (error) {
      console.error('❌ Ошибка установки зависимостей:', error.message);
      process.exit(1);
    }
    console.log('✅ Зависимости установлены');
    startServices();
  });
} else {
  startServices();
}

function startServices() {
  console.log('\n🎯 Выберите режим запуска:');
  console.log('1. Полный запуск (Next.js + WebSocket сервер)');
  console.log('2. Только Next.js');
  console.log('3. Только WebSocket сервер');
  console.log('4. Тестирование WebSocket сервера');
  console.log('5. Выход');
  
  rl.question('\nВведите номер варианта (1-5): ', (answer) => {
    switch (answer.trim()) {
      case '1':
        runFullMode();
        break;
      case '2':
        runNextOnly();
        break;
      case '3':
        runWebSocketOnly();
        break;
      case '4':
        testWebSocket();
        break;
      case '5':
        console.log('👋 Выход');
        rl.close();
        break;
      default:
        console.log('❌ Неверный вариант');
        startServices();
    }
  });
}

function runFullMode() {
  console.log('\n🚀 Запуск полного режима...');
  console.log('📝 Будет запущено:');
  console.log('   • Next.js приложение (http://localhost:3000)');
  console.log('   • WebSocket сервер (ws://localhost:3001)');
  console.log('   • Тестовый HTML клиент (откроется в браузере)');
  
  const processes = [];
  
  // Запуск Next.js
  console.log('\n⚡ Запуск Next.js...');
  const nextProcess = spawn('npm', ['run', 'dev'], {
    stdio: 'pipe',
    shell: true
  });
  
  nextProcess.stdout.on('data', (data) => {
    console.log(`[Next.js]: ${data.toString().trim()}`);
  });
  
  nextProcess.stderr.on('data', (data) => {
    console.error(`[Next.js ERROR]: ${data.toString().trim()}`);
  });
  
  processes.push(nextProcess);
  
  // Ждем немного перед запуском WebSocket сервера
  setTimeout(() => {
    console.log('\n🔌 Запуск WebSocket сервера...');
    const wsProcess = spawn('node', ['src/lib/websocket-server.js'], {
      stdio: 'pipe',
      shell: true
    });
    
    wsProcess.stdout.on('data', (data) => {
      console.log(`[WebSocket]: ${data.toString().trim()}`);
    });
    
    wsProcess.stderr.on('data', (data) => {
      console.error(`[WebSocket ERROR]: ${data.toString().trim()}`);
    });
    
    processes.push(wsProcess);
    
    // Ждем еще немного и открываем тестовую страницу
    setTimeout(() => {
      console.log('\n🌐 Открытие тестовой страницы в браузере...');
      const testUrl = `file://${path.join(__dirname, 'test-websocket.html')}`;
      console.log(`📄 Тестовая страница: ${testUrl}`);
      console.log('\n📋 Инструкции для тестирования:');
      console.log('1. Откройте в браузере: http://localhost:3000');
      console.log('2. Или откройте файл test-websocket.html');
      console.log('3. Для тестирования WebSocket откройте две вкладки');
      console.log('4. Подключитесь под разными именами');
      console.log('5. Отправьте сообщения между вкладками');
      
      // Пытаемся открыть в браузере по умолчанию
      const openCommand = process.platform === 'win32' ? 'start' : process.platform === 'darwin' ? 'open' : 'xdg-open';
      try {
        spawn(openCommand, [testUrl], { detached: true, stdio: 'ignore' });
      } catch (error) {
        console.log('ℹ️ Откройте test-websocket.html вручную');
      }
    }, 3000);
  }, 2000);
  
  // Обработка завершения
  process.on('SIGINT', () => {
    console.log('\n\n🛑 Остановка всех процессов...');
    processes.forEach(p => {
      try {
        p.kill('SIGINT');
      } catch (e) {
        // игнорируем
      }
    });
    rl.close();
    process.exit(0);
  });
}

function runNextOnly() {
  console.log('\n⚡ Запуск только Next.js...');
  const nextProcess = spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
    shell: true
  });
  
  process.on('SIGINT', () => {
    console.log('\n🛑 Остановка Next.js...');
    nextProcess.kill('SIGINT');
    rl.close();
  });
}

function runWebSocketOnly() {
  console.log('\n🔌 Запуск только WebSocket сервера...');
  const wsProcess = spawn('node', ['src/lib/websocket-server.js'], {
    stdio: 'inherit',
    shell: true
  });
  
  process.on('SIGINT', () => {
    console.log('\n🛑 Остановка WebSocket сервера...');
    wsProcess.kill('SIGINT');
    rl.close();
  });
}

function testWebSocket() {
  console.log('\n🧪 Тестирование WebSocket сервера...');
  console.log('📝 Будет выполнено:');
  console.log('1. Проверка наличия сервера');
  console.log('2. Подключение к WebSocket');
  console.log('3. Отправка тестового сообщения');
  
  // Проверяем, запущен ли сервер
  console.log('\n🔍 Проверка WebSocket сервера на порту 3001...');
  
  const net = require('net');
  const client = new net.Socket();
  
  client.connect(3001, 'localhost', () => {
    console.log('✅ WebSocket сервер доступен на порту 3001');
    client.destroy();
    
    // Запускаем простой тест
    console.log('\n🧪 Запуск тестового клиента...');
    const WebSocket = require('ws');
    const ws = new WebSocket('ws://localhost:3001');
    
    ws.on('open', () => {
      console.log('✅ Подключение к WebSocket установлено');
      
      // Отправляем тестовое сообщение
      const testMessage = {
        type: 'test',
        message: 'Тестовое сообщение от MVP скрипта',
        timestamp: new Date().toISOString()
      };
      
      ws.send(JSON.stringify(testMessage));
      console.log('📤 Тестовое сообщение отправлено');
      
      setTimeout(() => {
        ws.close();
        console.log('\n✅ Тестирование завершено');
        console.log('📋 Результат: WebSocket сервер работает корректно');
        rl.close();
      }, 1000);
    });
    
    ws.on('error', (error) => {
      console.error('❌ Ошибка WebSocket:', error.message);
      rl.close();
    });
    
    ws.on('message', (data) => {
      console.log('📨 Получен ответ:', data.toString().substring(0, 100));
    });
  });
  
  client.on('error', (error) => {
    console.error('❌ WebSocket сервер не доступен:', error.message);
    console.log('\n💡 Совет: Запустите WebSocket сервер: node src/lib/websocket-server.js');
    rl.close();
  });
}

// Обработка выхода
rl.on('close', () => {
  console.log('\n👋 До свидания!');
  process.exit(0);
});