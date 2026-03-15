'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Message } from '@/types';
import { generateId } from '@/lib/utils';

interface UseSocketProps {
  wsUrl: string;
  username?: string;
  onMessageReceived?: (message: Message) => void;
}

interface UseSocketReturn {
  socket: WebSocket | null;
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
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    'connecting' | 'connected' | 'disconnected' | 'error'
  >('disconnected');
  const [messages, setMessages] = useState<Message[]>([]);
  
  const socketRef = useRef<WebSocket | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const mountedRef = useRef(true);

  // Обновляем ref при изменении messages
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const sendMessage = useCallback((text: string, to: string) => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      console.error('WebSocket не подключен');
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
      // Отправляем через WebSocket
      socketRef.current.send(JSON.stringify({
        type: 'message',
        to,
        text,
        timestamp: message.timestamp.toISOString(),
        from: username,
      }));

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
      const newSocket = new WebSocket(wsUrl);
      
      socketRef.current = newSocket;
      // Используем requestAnimationFrame для отложенного обновления состояния
      requestAnimationFrame(() => {
        setSocket(newSocket);
      });

      newSocket.onopen = () => {
        console.log('WebSocket подключен');
        if (mountedRef.current) {
          setIsConnected(true);
          setConnectionStatus('connected');
          
          // Регистрируем пользователя
          if (username) {
            newSocket.send(JSON.stringify({
              type: 'register',
              username,
            }));
          }
        }
      };

      newSocket.onclose = (event) => {
        console.log('WebSocket отключен:', event.code, event.reason);
        if (mountedRef.current) {
          setIsConnected(false);
          setConnectionStatus('disconnected');
        }
      };

      newSocket.onerror = (error) => {
        console.error('Ошибка WebSocket:', error);
        if (mountedRef.current) {
          setConnectionStatus('error');
        }
      };

      newSocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('Получено сообщение:', data);
          
          if (data.type === 'message') {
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

            if (mountedRef.current) {
              setMessages(prev => [...prev, message]);
              
              if (onMessageReceived) {
                onMessageReceived(message);
              }
            }
          }
        } catch (error) {
          console.error('Ошибка обработки сообщения:', error, event.data);
        }
      };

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
        
        if (newSocket && newSocket.readyState === WebSocket.OPEN) {
          newSocket.close();
        }
      };
    } catch (error) {
      console.error('Ошибка создания WebSocket:', error);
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