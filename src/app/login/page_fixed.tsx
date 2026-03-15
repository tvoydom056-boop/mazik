'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { validateUsername, validateWsUrl } from '@/lib/utils';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [wsUrl, setWsUrl] = useState('wss://localhost:3001');
  const [showEncryptionInfo, setShowEncryptionInfo] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; wsUrl?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Используем useCallback для безопасного обновления состояния
  const initializeFromStorage = useCallback(() => {
    const savedUsername = localStorage.getItem('secure-jabber-username');
    const savedWsUrl = localStorage.getItem('secure-jabber-ws-url');
    
    if (savedUsername) {
      setUsername(savedUsername);
    }
    if (savedWsUrl) {
      setWsUrl(savedWsUrl);
    }
  }, []);

  useEffect(() => {
    initializeFromStorage();
  }, [initializeFromStorage]);

  const validateForm = () => {
    const newErrors: { username?: string; wsUrl?: string } = {};
    
    if (!username.trim()) {
      newErrors.username = 'Имя пользователя обязательно';
    } else if (!validateUsername(username)) {
      newErrors.username = 'Имя пользователя должно содержать только буквы a-z, цифры 0-9, символы _ и -, длиной от 3 до 20 символов';
    }
    
    if (!wsUrl.trim()) {
      newErrors.wsUrl = 'Введите адрес WebSocket сервера';
    } else if (!validateWsUrl(wsUrl)) {
      newErrors.wsUrl = 'Введите корректный WebSocket URL (ws:// или wss://)';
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
    localStorage.setItem('secure-jabber-username', username);
    localStorage.setItem('secure-jabber-ws-url', wsUrl);
    
    // Перенаправляем в чат
    setTimeout(() => {
      router.push('/chat');
    }, 300);
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUsername(value);
    
    // Очищаем ошибку при изменении
    if (errors.username) {
      setErrors(prev => ({ ...prev, username: undefined }));
    }
  };

  const handleWsUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setWsUrl(value);
    
    // Очищаем ошибку при изменении
    if (errors.wsUrl) {
      setErrors(prev => ({ ...prev, wsUrl: undefined }));
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md animate-fadeInUp">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-[#e5e5e5] mb-4">🔐 Secure Jabber</h1>
          <p className="text-xl text-[#737373]">Зашифрованный. Приватный. Твой.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-[#e5e5e5] mb-2">
              Имя пользователя
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={handleUsernameChange}
              className={`w-full px-4 py-3 rounded-lg bg-[#111111] border ${
                errors.username ? 'border-red-500' : 'border-[#1f1f1f]'
              } text-[#e5e5e5] placeholder-[#737373] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
              placeholder="Ваш уникальный никнейм"
              disabled={isLoading}
              autoComplete="username"
            />
            {errors.username && (
              <p className="mt-2 text-sm text-red-500">{errors.username}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="wsUrl" className="text-sm font-medium text-[#e5e5e5]">
                Адрес WebSocket сервера
              </label>
              <button
                type="button"
                onClick={() => setShowEncryptionInfo(true)}
                className="text-sm text-[#2563EB] hover:underline"
              >
                Как работает шифрование?
              </button>
            </div>
            <input
              id="wsUrl"
              type="text"
              value={wsUrl}
              onChange={handleWsUrlChange}
              className={`w-full px-4 py-3 rounded-lg bg-[#111111] border ${
                errors.wsUrl ? 'border-red-500' : 'border-[#1f1f1f]'
              } text-[#e5e5e5] placeholder-[#737373] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent`}
              placeholder="wss://ваш-сервер:3001"
              disabled={isLoading}
            />
            {errors.wsUrl && (
              <p className="mt-2 text-sm text-red-500">{errors.wsUrl}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Подключение...' : 'Подключиться'}
          </button>
        </form>

        {showEncryptionInfo && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-6 z-50">
            <div className="bg-[#111111] rounded-lg max-w-md w-full p-6 border border-[#1f1f1f] animate-fadeIn">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-[#e5e5e5]">🔒 Как работает E2EE?</h3>
                <button
                  onClick={() => setShowEncryptionInfo(false)}
                  className="text-[#737373] hover:text-[#e5e5e5]"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-4 text-[#e5e5e5]">
                <p>
                  <strong>End-to-End Encryption (E2EE)</strong> — это метод шифрования, при котором сообщения шифруются на устройстве отправителя и расшифровываются только на устройстве получателя.
                </p>
                <p>
                  Сервер не имеет доступа к содержимому ваших сообщений — он видит только зашифрованные данные.
                </p>
                <p>
                  Каждый диалог имеет уникальные ключи шифрования, которые хранятся только на устройствах участников.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}