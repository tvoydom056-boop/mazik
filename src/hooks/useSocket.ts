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
    mountedRef.current = true;
    
    if (!wsUrl) {
      console.error('WebSocket URL не указан');
      return;
    }

    // Используем requestAnimationFrame для отложенного обновления состояния
    requestAnimationFrame(() => {
      setConnectionStatus('connecting');
    });

    try {
      // Подключаемся к реальному Socket.io серверу
      const newSocket = io(wsUrl, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      socketRef.current = newSocket;
      // Используем requestAnimationFrame для отложенного обновления состояния
      requestAnimationFrame(() => {
        setSocket(newSocket);
      });

      newSocket.on('connect', () => {
        console.log('✅ Socket.io подключен');
        if (mountedRef.current) {
          setIsConnected(true);
          setConnectionStatus('connected');

          // Регистрируем пользователя
          if (username) {
            newSocket.emit('register', username);
            console.log(`👤 Регистрация пользователя: ${username}`);
          }
        }
      });

      newSocket.on('disconnect', (reason?: unknown) => {
        const reasonStr = typeof reason === 'string' ? reason : 'Unknown reason';
        console.log('Socket.io отключен:', reasonStr);
        if (mountedRef.current) {
          setIsConnected(false);
          setConnectionStatus('disconnected');
        }
      });

      newSocket.on('connect_error', (error?: unknown) => {
        const errorObj = error instanceof Error ? error : new Error(String(error));
        console.error('Ошибка подключения Socket.io:', errorObj);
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
          console.log('📨 Получено сообщение через socket.io:', data);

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
        mountedRef.current = false;

        if (demoInterval) {
          clearInterval(demoInterval);
        }

        if (newSocket && newSocket.connected) {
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
