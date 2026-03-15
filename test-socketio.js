const { io } = require('socket.io-client');

// Тест Socket.io сервера
console.log('🔌 Тестирование Socket.io сервера...');

const socket = io('ws://localhost:3001', {
  transports: ['websocket'],
  timeout: 5000
});

socket.on('connect', () => {
  console.log('✅ Socket.io соединение установлено');
  
  // Отправляем тестовое сообщение
  socket.emit('register', 'test-user');
});

socket.on('registered', (data) => {
  console.log('✅ Пользователь зарегистрирован:', data);
  
  // Запрашиваем список пользователей
  socket.emit('get_users');
});

socket.on('users_list', (users) => {
  console.log('📋 Получен список пользователей:', users.length);
  
  // Закрываем соединение
  setTimeout(() => {
    socket.disconnect();
    console.log('🔌 Соединение закрыто');
    process.exit(0);
  }, 1000);
});

socket.on('connect_error', (err) => {
  console.error('❌ Ошибка подключения:', err.message);
  process.exit(1);
});

socket.on('disconnect', (reason) => {
  console.log('🔌 Отключен:', reason);
});

// Таймаут
setTimeout(() => {
  console.log('⏰ Таймаут: Socket.io сервер не отвечает');
  process.exit(1);
}, 10000);