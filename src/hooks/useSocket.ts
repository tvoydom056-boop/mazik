'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { Message } from '@/types';
import { generateId } from '@/lib/utils';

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

  // Обновляем ref при изменении messages
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const sendMessage = useCallback((text: string, to: string) => {
    if (!socketRef.current || !isConnected) {
      console.error('Socket не подключен');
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

    // Отправляем через сокет
    socketRef.current.emit('message', {
      to,
      text,
      timestamp: message.timestamp.toISOString(),
    });

    // Симулируем отправку на сервер
    setTimeout(() => {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === message.id ? { ...msg, status: 'sent' } : msg
        )
      );

      // Симулируем доставку
      setTimeout(() => {
        setMessages(prev =>
          prev.map(msg =>
            msg.id === message.id ? { ...msg, status: 'delivered' } : msg
          )
        );
      }, 1000);
    }, 300);
  }, [isConnected, username]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  useEffect(() => {
    if (!wsUrl) {
      console.error('WebSocket URL не указан');
      return;
    }

    // Создаем новое подключение
    const newSocket = io(wsUrl, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      timeout: 10000,
    });

    socketRef.current = newSocket;
    setSocket(newSocket);
    setConnectionStatus('connecting');

    // Обработчики событий
    newSocket.on('connect', () => {
      console.log('WebSocket подключен');
      setIsConnected(true);
      setConnectionStatus('connected');

      // Регистрируем пользователя
      if (username) {
        newSocket.emit('register', { username });
      }
    });

    newSocket.on('disconnect', (reason) => {
      console.log('WebSocket отключен:', reason);
      setIsConnected(false);
      setConnectionStatus('disconnected');
    });

    newSocket.on('connect_error', (error) => {
      console.error('Ошибка подключения WebSocket:', error);
      setConnectionStatus('error');
    });

    newSocket.on('message', (data: any) => {
      console.log('Получено сообщение:', data);
      
      const message: Message = {
        id: generateId(),
        from: data.from || 'unknown',
        to: data.to || username || 'anonymous',
        text: data.text || '',
        timestamp: new Date(data.timestamp || Date.now()),
        isOwn: false,
        status: 'delivered',
        encrypted: true,
      };

      setMessages(prev => [...prev, message]);
      
      if (onMessageReceived) {
        onMessageReceived(message);
      }
    });

    // Симулируем получение сообщений в демо-режиме
    if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
      const demoInterval = setInterval(() => {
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

          setMessages(prev => [...prev, message]);
          
          if (onMessageReceived) {
            onMessageReceived(message);
          }
        }
      }, 10000); // Каждые 10 секунд

      return () => {
        clearInterval(demoInterval);
        newSocket.close();
      };
    }

    // Очистка
    return () => {
      if (newSocket) {
        newSocket.close();
      }
    };
  }, [wsUrl, username, onMessageReceived]);

  return {
    socket,
    isConnected,
    connectionStatus,
    messages,
    sendMessage,
    clearMessages,
  };
}