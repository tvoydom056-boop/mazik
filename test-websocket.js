const WebSocket = require('ws');

// Тест WebSocket сервера
console.log('🔌 Тестирование WebSocket сервера...');

const ws = new WebSocket('ws://localhost:3001');

ws.on('open', function open() {
  console.log('✅ WebSocket соединение установлено');
  
  // Отправляем тестовое сообщение
  ws.send(JSON.stringify({
    type: 'register',
    username: 'test-user'
  }));
});

ws.on('message', function incoming(data) {
  console.log('📨 Получено сообщение:', data.toString());
  
  // Закрываем соединение после получения ответа
  setTimeout(() => {
    ws.close();
    console.log('🔌 Соединение закрыто');
    process.exit(0);
  }, 1000);
});

ws.on('error', function error(err) {
  console.error('❌ Ошибка WebSocket:', err.message);
  process.exit(1);
});

ws.on('close', function close() {
  console.log('🔌 Соединение закрыто сервером');
});

// Таймаут
setTimeout(() => {
  console.log('⏰ Таймаут: WebSocket сервер не отвечает');
  process.exit(1);
}, 5000);