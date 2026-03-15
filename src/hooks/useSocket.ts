'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { Message } from '@/types';
import { generateId } from '@/lib/utils';

interface ConnectedUser {
  id: string;
  username: string;
  connectedAt: string;
}

interface SocketUserData {
  id: string;
  username: string;
  timestamp: string;
}

interface SocketMessageData {
  id?: string;
  from?: string;
  to?: string;
  text?: string;
  timestamp?: string;
  encrypted?: boolean;
}

interface UseSocketProps {
  wsUrl: string;
  username?: string;
  onMessageReceived?: (message: Message) => void;
}

interface UseSocketReturn {
  socket: Socket | null;
  isConnected: boolean;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
  messages: Message[];
  sendMessage: (text: string, to: string) => void;
  clearMessages: () => void;
  connectedUsers: ConnectedUser[];
}

export function useSocket({
  wsUrl,
  username,
  onMessageReceived,
}: UseSocketProps): UseSocketReturn {
  console.log('🚀🚀🚀 [useSocket] ХУК ВЫЗВАН 🚀🚀🚀');
  console.log('🚀 [useSocket] Параметры хука:', { wsUrl, username });
  console.log('🚀 [useSocket] wsUrl тип:', typeof wsUrl, 'значение:', wsUrl);
  console.log('🚀 [useSocket] username тип:', typeof username, 'значение:', username);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    'connecting' | 'connected' | 'disconnected' | 'error'
  >('disconnected');
  const [messages, setMessages] = useState<Message[]>([]);
  const [connectedUsers, setConnectedUsers] = useState<ConnectedUser[]>([]);

  const socketRef = useRef<Socket | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const mountedRef = useRef(true);

  // Обновляем ref при изменении messages
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const sendMessage = useCallback((text: string, to: string) => {
    if (!socketRef.current || !socketRef.current.connected) {
      console.error('❌ Socket.io не подключен');
      return;
    }

    // В MVP используем простое шифрование
    const encryptedText = text; // В реальной реализации: encryptMessage(text, secretKey)

    const message: Message = {
      id: generateId(),
      from: username || 'anonymous',
      to,
      text: encryptedText,
      timestamp: new Date(),
      isOwn: true,
      status: 'sending',
      encrypted: true,
    };

    // Локально добавляем сообщение
    setMessages(prev => [...prev, message]);

    try {
      // Отправляем через socket.io
      socketRef.current.emit('message', {
        to,
        text: encryptedText,
        timestamp: message.timestamp.toISOString(),
        from: username,
        encrypted: true,
      });

      console.log(`📤 Сообщение отправлено: ${text.substring(0, 50)}...`);

      // Обновляем статус сообщения
      setTimeout(() => {
        if (!mountedRef.current) return;
        setMessages(prev =>
          prev.map(msg =>
            msg.id === message.id ? { ...msg, status: 'sent' } : msg
          )
        );
      }, 300);
    } catch (error) {
      console.error('❌ Ошибка отправки сообщения:', error);
      // Обновляем статус на ошибку
      setMessages(prev =>
        prev.map(msg =>
          msg.id === message.id ? { ...msg, status: 'error' } : msg
        )
      );
    }
  }, [username]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  useEffect(() => {
    console.log('════════════════════════════════════════');
    console.log('🔧 [useSocket] useEffect ВЫЗВАН');
    console.log('🔧 [useSocket] Параметры:', { wsUrl, username });
    console.log('🔧 [useSocket] mounted:', mountedRef.current);
    mountedRef.current = true;

    // Отключаем предыдущее соединение, если оно есть
    if (socketRef.current) {
      console.log('🔌 [useSocket] Отключаю предыдущее соединение');
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    if (!wsUrl) {
      console.log('⏸️ [useSocket] Пропускаю подключение: wsUrl пустой');
      console.log('⏸️ [useSocket] wsUrl:', wsUrl);
      console.log('⏸️ [useSocket] username:', username);
      // Используем requestAnimationFrame для отложенного обновления состояния
      requestAnimationFrame(() => {
        setIsConnected(false);
        setConnectionStatus('disconnected');
      });
      return;
    }

    if (!username) {
      console.log('⏸️ [useSocket] Пропускаю подключение: username пустой');
      console.log('⏸️ [useSocket] wsUrl:', wsUrl);
      console.log('⏸️ [useSocket] username:', username);
      // Используем requestAnimationFrame для отложенного обновления состояния
      requestAnimationFrame(() => {
        setIsConnected(false);
        setConnectionStatus('disconnected');
      });
      return;
    }

    // Нормализуем URL: если начинается с ws:// или wss://, заменяем на http:// или https://
    let normalizedUrl = wsUrl;
    console.log(`🔧 [useSocket] Исходный URL для нормализации: "${wsUrl}"`);
    if (wsUrl.startsWith('ws://')) {
      normalizedUrl = wsUrl.replace('ws://', 'http://');
      console.log(`🔧 [useSocket] Нормализован URL: ${wsUrl} -> ${normalizedUrl}`);
    } else if (wsUrl.startsWith('wss://')) {
      normalizedUrl = wsUrl.replace('wss://', 'https://');
      console.log(`🔧 [useSocket] Нормализован URL: ${wsUrl} -> ${normalizedUrl}`);
    } else {
      console.log(`🔧 [useSocket] URL не требует нормализации: ${wsUrl}`);
    }

    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      console.error('❌ [useSocket] Неверный URL. Должен начинаться с http://, https://, ws:// или wss://');
      return;
    }

    // Используем requestAnimationFrame для отложенного обновления состояния
    requestAnimationFrame(() => {
      setConnectionStatus('connecting');
    });

    try {
      console.log('🔄 [useSocket] Попытка подключения к socket.io:', normalizedUrl);
      console.log('🔄 [useSocket] Исходный URL:', wsUrl);
      console.log('🔄 [useSocket] Имя пользователя:', username);
      // Подключаемся к реальному Socket.io серверу
      const newSocket = io(normalizedUrl, {
        transports: ['polling', 'websocket'], // Разрешаем оба транспорта
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 20000,
        forceNew: false,
        withCredentials: false,
        path: '/socket.io/',
      });

      socketRef.current = newSocket;
      // Используем requestAnimationFrame для отложенного обновления состояния
      requestAnimationFrame(() => {
        setSocket(newSocket);
      });

      newSocket.on('connect', () => {
        console.log('✅ Socket.io подключен');
        console.log('✅ Socket ID:', newSocket.id);
        console.log('✅ Подключение к:', normalizedUrl);
        if (mountedRef.current) {
          setIsConnected(true);
          setConnectionStatus('connected');

          // Регистрируем пользователя
          if (username) {
            console.log(`📨 Отправляю регистрацию для пользователя: ${username}`);
            newSocket.emit('register', username);
            console.log(`👤 Регистрация пользователя отправлена: ${username}`);
          }
        }
      });

      // Обработка успешной регистрации
      newSocket.on('registered', (data: SocketUserData) => {
        console.log('✅ Регистрация подтверждена:', data);
        console.log('✅ Пользователь зарегистрирован как:', data.username);
        console.log('✅ Socket ID:', data.id);
      });

      newSocket.on('disconnect', (reason?: unknown) => {
        const reasonStr = typeof reason === 'string' ? reason : 'Unknown reason';
        console.log('🔌 Socket.io отключен:', reasonStr);
        if (mountedRef.current) {
          setIsConnected(false);
          setConnectionStatus('disconnected');
        }
      });

      newSocket.on('connect_error', (error?: unknown) => {
        const errorObj = error instanceof Error ? error : new Error(String(error));
        console.error('❌ Ошибка подключения Socket.io:', errorObj);
        console.error('❌ Подробности ошибки:', error);
        console.error('❌ Проверьте, что сервер socket.io запущен на', normalizedUrl);
        if (mountedRef.current) {
          setConnectionStatus('error');
        }
      });

      // Получение списка пользователей
      newSocket.on('users_list', (users: ConnectedUser[]) => {
        if (mountedRef.current && Array.isArray(users)) {
          setConnectedUsers(users);
          console.log(`👥 Получен список пользователей: ${users.length}`);
        }
      });

      // Пользователь подключился
      newSocket.on('user_connected', (user: SocketUserData) => {
        if (mountedRef.current && user?.username) {
          console.log(`👤 Пользователь подключился: ${user.username}`);
          // Обновляем список пользователей
          newSocket.emit('get_users');
        }
      });

      // Пользователь отключился
      newSocket.on('user_disconnected', (user: SocketUserData) => {
        if (mountedRef.current && user?.username) {
          console.log(`👤 Пользователь отключился: ${user.username}`);
          // Обновляем список пользователей
          newSocket.emit('get_users');
        }
      });

      // Получение сообщения
      newSocket.on('message', (data: SocketMessageData) => {
        try {
          console.log('📨 [useSocket] Получено сообщение через socket.io:', data);
          console.log('📨 [useSocket] Текущий username:', username);
          console.log('📨 [useSocket] Данные сообщения:', {
            from: data.from,
            to: data.to,
            textLength: data.text?.length
          });

          const message: Message = {
            id: data.id || generateId(),
            from: data.from || 'unknown',
            to: data.to || username || 'anonymous',
            text: data.text || '',
            timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
            isOwn: false,
            status: 'delivered',
            encrypted: data.encrypted || false,
          };

          if (mountedRef.current) {
            setMessages(prev => [...prev, message]);

            if (onMessageReceived) {
              onMessageReceived(message);
            }
          }
        } catch (error) {
          console.error('❌ Ошибка обработки сообщения:', error, data);
        }
      });

      // Демо-режим: симулируем получение сообщений
      let demoInterval: NodeJS.Timeout | null = null;
      if (process.env.NEXT_PUBLIC_DEBUG === 'true') {
        demoInterval = setInterval(() => {
          if (isConnected && Math.random() > 0.7) {
            const demoMessages = [
              'Привет! Как дела?',
              'Уже посмотрел документы?',
              'Встречаемся завтра в 15:00',
              'Пришли, пожалуйста, финальную версию',
              'Спасибо за помощь!',
            ];

            const randomMessage = demoMessages[Math.floor(Math.random() * demoMessages.length)];

            const message: Message = {
              id: generateId(),
              from: ['alexey', 'maria', 'dmitry'][Math.floor(Math.random() * 3)],
              to: username || 'current-user',
              text: randomMessage,
              timestamp: new Date(),
              isOwn: false,
              status: 'delivered',
              encrypted: true,
            };

            if (mountedRef.current) {
              setMessages(prev => [...prev, message]);

              if (onMessageReceived) {
                onMessageReceived(message);
              }
            }
          }
        }, 10000);
      }

      // Очистка
      return () => {
        console.log('🧹 [useSocket] Очистка эффекта');
        mountedRef.current = false;

        if (demoInterval) {
          clearInterval(demoInterval);
        }

        if (newSocket && newSocket.connected) {
          console.log('🔌 [useSocket] Отключаю socket перед очисткой');
          newSocket.disconnect();
        }
      };
    } catch (error) {
      console.error('Ошибка создания Socket.io соединения:', error);
      // Используем requestAnimationFrame для отложенного обновления состояния
      requestAnimationFrame(() => {
        setConnectionStatus('error');
      });
    }
  }, [wsUrl, username, onMessageReceived, isConnected]);

  return {
    socket,
    isConnected,
    connectionStatus,
    messages,
    sendMessage,
    clearMessages,
    connectedUsers,
  };
}
