'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Message } from '@/types';
import { generateId } from '@/lib/utils';

interface MockSocket {
  connected: boolean;
  on: <T = unknown>(event: string, callback: (data?: T) => void) => MockSocket;
  emit: (event: string, data: unknown) => void;
  disconnect: () => void;
}

type Socket = MockSocket;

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

  const socketRef = useRef<Socket | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const mountedRef = useRef(true);

  // Обновляем ref при изменении messages
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const sendMessage = useCallback((text: string, to: string) => {
    if (!socketRef.current || !socketRef.current.connected) {
      console.error('Socket.io не подключен');
      return;
    }

    const message: Message = {
      id: generateId(),
      from: username || 'anonymous',
      to,
      text,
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
        text,
        timestamp: message.timestamp.toISOString(),
        from: username,
      });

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
      console.error('Ошибка отправки сообщения:', error);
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
      // Для MVP используем заглушку вместо реального socket.io
      const newSocket = {
        connected: false,
        on: (event: string, callback: (data?: unknown) => void) => {
          console.log(`Socket event registered: ${event}`);
          // Сохраняем callback для эмуляции событий
          // В реальном использовании здесь нужно было бы хранить callback
          return newSocket;
        },
        emit: (event: string, data: unknown) => {
          console.log(`Socket emit: ${event}`, data);
        },
        disconnect: () => {
          console.log('Socket disconnected');
        },
      } as MockSocket;

      socketRef.current = newSocket;
      // Используем requestAnimationFrame для отложенного обновления состояния
      requestAnimationFrame(() => {
        setSocket(newSocket);
      });

      newSocket.on('connect', () => {
        console.log('Socket.io подключен');
        if (mountedRef.current) {
          setIsConnected(true);
          setConnectionStatus('connected');

          // Регистрируем пользователя
          if (username) {
            newSocket.emit('register', { username });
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

      newSocket.on('message', (data?: unknown) => {
        try {
          console.log('Получено сообщение через socket.io:', data);

          // Приводим данные к ожидаемому формату
          const messageData = data && typeof data === 'object' ? data as Record<string, unknown> : {};

          const message: Message = {
            id: generateId(),
            from: typeof messageData.from === 'string' ? messageData.from : 'unknown',
            to: typeof messageData.to === 'string' ? messageData.to : username || 'anonymous',
            text: typeof messageData.text === 'string' ? messageData.text : '',
            timestamp: typeof messageData.timestamp === 'string' || typeof messageData.timestamp === 'number'
              ? new Date(messageData.timestamp)
              : new Date(Date.now()),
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
        } catch (error) {
          console.error('Ошибка обработки сообщения:', error, data);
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
  };
}