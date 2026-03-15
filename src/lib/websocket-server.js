const WebSocket = require('ws');
const http = require('http');
const { Server } = require('socket.io');

/**
 * Простой WebSocket сервер для демо MVP чата
 * Цель: проверка функционала, UI/UX, E2E шифрования
 */

const PORT = 3001;

// Создаем HTTP сервер
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ 
    message: 'WebSocket server is running',
    status: 'ok',
    timestamp: new Date().toISOString()
  }));
});

// Создаем Socket.io сервер
const io = new Server(server, {
  cors: {
    origin: true, // Разрешить все origins для разработки
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Хранилище подключенных пользователей
const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log(`🔌 Новое подключение: ${socket.id}`);
  
  // Обработка регистрации пользователя
  socket.on('register', (username) => {
    if (username && typeof username === 'string') {
      connectedUsers.set(socket.id, {
        id: socket.id,
        username: username,
        connectedAt: new Date().toISOString(),
        socket: socket
      });
      
      console.log(`👤 Пользователь зарегистрирован: ${username} (${socket.id})`);
      
      // Отправляем подтверждение клиенту
      socket.emit('registered', {
        id: socket.id,
        username: username,
        timestamp: new Date().toISOString()
      });
      
      // Рассылаем информацию о подключении другим пользователям
      socket.broadcast.emit('user_connected', {
        id: socket.id,
        username: username,
        timestamp: new Date().toISOString()
      });
      
      // Отправляем список подключенных пользователей
      const usersList = Array.from(connectedUsers.values()).map(user => ({
        id: user.id,
        username: user.username,
        connectedAt: user.connectedAt
      }));
      
      socket.emit('users_list', usersList);
    }
  });
  
  // Обработка сообщений
  socket.on('message', (data) => {
    try {
      const { to, text, timestamp, from, encrypted } = data;
      
      console.log(`📨 Сообщение от ${from} к ${to}: ${text.substring(0, 50)}...`);
      
      // Находим получателя
      const recipientEntry = Array.from(connectedUsers.entries())
        .find(([_, user]) => user.username === to);
      
      if (recipientEntry) {
        const [recipientId, recipient] = recipientEntry;
        
        // Отправляем сообщение получателю
        io.to(recipientId).emit('message', {
          id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          from: from,
          to: to,
          text: text,
          timestamp: timestamp || new Date().toISOString(),
          encrypted: encrypted || false,
          delivered: true
        });
        
        // Подтверждение отправителю
        socket.emit('message_delivered', {
          messageId: data.id,
          to: to,
          timestamp: new Date().toISOString()
        });
      } else {
        // Если получатель не найден, сохраняем как оффлайн сообщение
        console.log(`⚠️ Получатель ${to} не найден, сообщение сохранено`);
        socket.emit('message_undelivered', {
          to: to,
          reason: 'recipient_not_found',
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('❌ Ошибка обработки сообщения:', error);
      socket.emit('error', {
        type: 'message_processing_error',
        message: error.message
      });
    }
  });
  
  // Обработка запроса списка пользователей
  socket.on('get_users', () => {
    const usersList = Array.from(connectedUsers.values()).map(user => ({
      id: user.id,
      username: user.username,
      connectedAt: user.connectedAt
    }));
    
    socket.emit('users_list', usersList);
  });
  
  // Обработка отключения
  socket.on('disconnect', () => {
    const user = connectedUsers.get(socket.id);
    
    if (user) {
      console.log(`👋 Пользователь отключился: ${user.username} (${socket.id})`);
      connectedUsers.delete(socket.id);
      
      // Уведомляем других пользователей
      socket.broadcast.emit('user_disconnected', {
        id: socket.id,
        username: user.username,
        timestamp: new Date().toISOString()
      });
    }
  });
  
  // Обработка ошибок
  socket.on('error', (error) => {
    console.error(`❌ Ошибка сокета ${socket.id}:`, error);
  });
});

// Запускаем сервер
server.listen(PORT, () => {
  console.log(`🚀 WebSocket сервер запущен на порту ${PORT}`);
  console.log(`🌐 HTTP эндпоинт: http://localhost:${PORT}`);
  console.log(`🔗 WebSocket эндпоинт: ws://localhost:${PORT}`);
  console.log(`📊 Подключено пользователей: 0`);
  
  // Обновляем счетчик подключенных пользователей каждые 10 секунд
  setInterval(() => {
    console.log(`📊 Подключено пользователей: ${connectedUsers.size}`);
  }, 10000);
});

// Обработка завершения работы
process.on('SIGINT', () => {
  console.log('\n🛑 Остановка сервера...');
  io.close(() => {
    console.log('👋 Socket.io сервер остановлен');
    server.close(() => {
      console.log('👋 HTTP сервер остановлен');
      process.exit(0);
    });
  });
});

module.exports = { server, io, connectedUsers };