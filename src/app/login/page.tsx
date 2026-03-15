'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { validateUsername, validateWsUrl } from '@/lib/utils';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [wsUrl, setWsUrl] = useState('http://localhost:3001');
  const [showEncryptionInfo, setShowEncryptionInfo] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; wsUrl?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Загружаем сохраненные данные из localStorage
    const savedUsername = localStorage.getItem('mazik-username');
    const savedWsUrl = localStorage.getItem('mazik-ws-url');
    
    // Используем requestAnimationFrame для отложенного обновления состояния
    requestAnimationFrame(() => {
      if (savedUsername) setUsername(savedUsername);
      if (savedWsUrl) setWsUrl(savedWsUrl);
    });
  }, []);

  const validateForm = () => {
    const newErrors: { username?: string; wsUrl?: string } = {};
    
    if (!username.trim()) {
      newErrors.username = 'Введите имя пользователя';
    } else if (!validateUsername(username)) {
      newErrors.username = 'Имя пользователя должно содержать только латинские буквы, цифры, _ и -, от 3 до 20 символов';
    }
    
    if (!wsUrl.trim()) {
      newErrors.wsUrl = 'Введите адрес WebSocket сервера';
    } else if (!validateWsUrl(wsUrl)) {
      newErrors.wsUrl = 'Введите корректный URL (http://, https://, ws:// или wss://)';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    // Сохраняем в localStorage
    console.log('💾 Сохраняю в localStorage:', { username, wsUrl });
    localStorage.setItem('mazik-username', username);
    localStorage.setItem('mazik-ws-url', wsUrl);

    // Проверяем, что сохранилось
    console.log('🔍 Проверка localStorage после сохранения:', {
      savedUsername: localStorage.getItem('mazik-username'),
      savedWsUrl: localStorage.getItem('mazik-ws-url')
    });
    
    // Перенаправляем в чат
    setTimeout(() => {
      router.push('/chat');
    }, 500);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-4">
      {/* Анимация появления */}
      <div className="w-full max-w-md animate-in fade-in-up duration-500">
        {/* Заголовок */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-[#e5e5e5] mb-4">
    🔐 Mazik
          </h1>
          <p className="text-lg text-[#737373]">
            Зашифрованный. Приватный. Твой.
          </p>
        </div>

        {/* Форма */}
        <form onSubmit={handleSubmit} className="bg-[#111111] border border-[#1f1f1f] rounded-xl p-8 space-y-6">
          {/* Поле имени пользователя */}
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-[#e5e5e5] mb-2">
              Имя пользователя
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`w-full bg-[#1a1a1a] border ${
                errors.username ? 'border-red-500' : 'border-[#1f1f1f]'
              } text-[#e5e5e5] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#2563EB]`}
              placeholder="alexey"
              disabled={isLoading}
            />
            {errors.username && (
              <p className="mt-2 text-sm text-red-500">{errors.username}</p>
            )}
            <p className="mt-2 text-xs text-[#737373]">
              Только латинские буквы, цифры, _ и -, от 3 до 20 символов
            </p>
          </div>

          {/* Поле WebSocket сервера */}
          <div>
            <label htmlFor="wsUrl" className="block text-sm font-medium text-[#e5e5e5] mb-2">
              WebSocket сервер
            </label>
            <input
              id="wsUrl"
              type="text"
              value={wsUrl}
              onChange={(e) => setWsUrl(e.target.value)}
              className={`w-full bg-[#1a1a1a] border ${
                errors.wsUrl ? 'border-red-500' : 'border-[#1f1f1f]'
              } text-[#e5e5e5] rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#2563EB]`}
              placeholder="http://localhost:3001"
              disabled={isLoading}
            />
            {errors.wsUrl && (
              <p className="mt-2 text-sm text-red-500">{errors.wsUrl}</p>
            )}
            <p className="mt-2 text-xs text-[#737373]">
              Для разработки: http://localhost:3001
            </p>
          </div>

          {/* Информация о шифровании */}
          <div className="pt-4 border-t border-[#1f1f1f]">
            <button
              type="button"
              onClick={() => setShowEncryptionInfo(!showEncryptionInfo)}
              className="flex items-center gap-2 text-sm text-[#2563EB] hover:text-[#1d4ed8]"
            >
              <span>Как работает шифрование?</span>
              <span>{showEncryptionInfo ? '▲' : '▼'}</span>
            </button>
            
            {showEncryptionInfo && (
              <div className="mt-4 p-4 bg-[#1a1a1a] rounded-lg animate-in fade-in">
                <h3 className="font-medium text-[#e5e5e5] mb-2">End-to-End шифрование</h3>
                <p className="text-sm text-[#737373]">
                  Ваши сообщения шифруются на вашем устройстве и расшифровываются только на устройстве получателя. 
                  Даже сервер не может прочитать содержимое сообщений.
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#737373]">
                  <li>• Сообщения хранятся только на устройствах участников</li>
                  <li>• Шифрование с использованием Web Crypto API</li>
                  <li>• Сервер выступает только посредником</li>
                  <li>• Вы можете менять серверы как перчатки</li>
                </ul>
              </div>
            )}
          </div>

          {/* Кнопка подключения */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#2563EB] text-white font-semibold py-3 px-4 rounded-lg hover:bg-[#1d4ed8] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <span className="animate-spin">⟳</span>
                <span>Подключаемся...</span>
              </>
            ) : (
              'Подключиться'
            )}
          </button>

          {/* Тестовая кнопка для проверки socket.io */}
          <button
            type="button"
            onClick={() => {
              console.log('🔍 Тестирование socket.io подключения...');
              // Импортируем socket.io-client динамически
              import('socket.io-client').then((module) => {
                const io = module.io || module.default;

                const testSocket = io('http://localhost:3001', {
                  transports: ['polling', 'websocket'], // Разрешаем оба транспорта
                  timeout: 10000,
                });

                let isRegistered = false;
                let isConnected = false;

                testSocket.on('connect', () => {
                  console.log('✅ socket.io тест: соединение установлено');
                  isConnected = true;
                  testSocket.emit('register', 'test-user-from-browser');
                });

                testSocket.on('registered', (data) => {
                  console.log('✅ socket.io тест: зарегистрирован', data);
                  isRegistered = true;
                  setTimeout(() => {
                    testSocket.disconnect();
                    console.log('🔌 socket.io тест: соединение закрыто');
                  }, 6000); // Увеличиваем время до отключения
                });

                testSocket.on('connect_error', (error) => {
                  console.error('❌ socket.io тест: ошибка подключения', error);
                });

                testSocket.on('disconnect', (reason) => {
                  console.log('🔌 socket.io тест: отключен', reason);
                });

                setTimeout(() => {
                  if (isConnected && isRegistered) {
                    console.log('✅ socket.io тест: всё работает!');
                    testSocket.disconnect();
                  } else {
                    console.error('❌ socket.io тест: не удалось подключиться за 5 секунд');
                  }
                }, 5000);
              }).catch((error) => {
                console.error('❌ Не удалось загрузить socket.io-client', error);
              });
            }}
            className="w-full mt-4 bg-[#666] text-white font-medium py-3 px-4 rounded-lg hover:bg-[#555] transition-colors"
          >
            Тест socket.io подключения
          </button>
        </form>

        {/* Кнопка для отладки - переход на /chat */}
        <button
          type="button"
          onClick={() => {
            console.log('🔗 Переход на /chat');
            window.location.href = '/chat';
          }}
          className="w-full mt-4 bg-[#2563EB] text-white font-medium py-3 px-4 rounded-lg hover:bg-[#1d4ed8] transition-colors"
        >
          Перейти в чат (отладка)
        </button>

        {/* Информация */}
        <div className="mt-8 text-center">
          <p className="text-sm text-[#737373]">
            Mazik — это приватный мессенджер с End-to-End шифрованием.
          </p>
          <p className="text-sm text-[#737373] mt-2">
            Данные хранятся только на вашем устройстве и устройстве собеседника.
          </p>
        </div>
      </div>
    </div>
  );
}