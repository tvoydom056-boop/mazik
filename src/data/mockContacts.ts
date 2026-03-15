import { Contact, Message } from '@/types';

// Моковые контакты для демо-режима
export const mockContacts: Contact[] = [
  {
    id: '1',
    username: 'alexey',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alexey',
    lastMessage: 'Привет! Как дела?',
    lastSeen: new Date(Date.now() - 5 * 60 * 1000), // 5 минут назад
    isOnline: true,
    unreadCount: 2,
  },
  {
    id: '2',
    username: 'maria',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=maria',
    lastMessage: 'Готовы документы по проекту',
    lastSeen: new Date(Date.now() - 30 * 60 * 1000), // 30 минут назад
    isOnline: false,
    unreadCount: 0,
  },
  {
    id: '3',
    username: 'dmitry',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=dmitry',
    lastMessage: 'Встречаемся в 15:00',
    lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 часа назад
    isOnline: false,
    unreadCount: 5,
  },
  {
    id: '4',
    username: 'anna',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=anna',
    lastMessage: 'Спасибо за помощь!',
    lastSeen: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 день назад
    isOnline: false,
    unreadCount: 0,
  },
  {
    id: '5',
    username: 'maxim',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=maxim',
    lastMessage: 'Фото из отпуска',
    lastSeen: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 дня назад
    isOnline: false,
    unreadCount: 1,
  },
];

// Моковые сообщения для демо-чата
export const mockMessages: Message[] = [
  {
    id: 'm1',
    from: 'alexey',
    to: 'current-user',
    text: 'Привет! Как дела?',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    isOwn: false,
    status: 'delivered',
    encrypted: true,
  },
  {
    id: 'm2',
    from: 'current-user',
    to: 'alexey',
    text: 'Всё отлично, спасибо! А у тебя?',
    timestamp: new Date(Date.now() - 25 * 60 * 1000),
    isOwn: true,
    status: 'read',
    encrypted: true,
  },
  {
    id: 'm3',
    from: 'alexey',
    to: 'current-user',
    text: 'Тоже хорошо! Завтра встречаемся в 15:00',
    timestamp: new Date(Date.now() - 20 * 60 * 1000),
    isOwn: false,
    status: 'delivered',
    encrypted: true,
  },
  {
    id: 'm4',
    from: 'current-user',
    to: 'alexey',
    text: 'Отлично, буду! Не забудь документы взять',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    isOwn: true,
    status: 'sent',
    encrypted: true,
  },
  {
    id: 'm5',
    from: 'alexey',
    to: 'current-user',
    text: 'Конечно, уже подготовил. До завтра!',
    timestamp: new Date(Date.now() - 10 * 60 * 1000),
    isOwn: false,
    status: 'delivered',
    encrypted: true,
  },
];

// Конфигурация серверов
export const serverConfigs = [
  {
    wsUrl: 'wss://localhost:3001',
    name: 'Локальный сервер',
    description: 'Для разработки и тестирования',
    isDefault: true,
  },
  {
    wsUrl: 'wss://secure-jabber-ws.railway.app',
    name: 'Railway (Production)',
    description: 'Основной продакшен сервер',
    isDefault: false,
  },
  {
    wsUrl: 'wss://ws.example.com',
    name: 'Кастомный сервер',
    description: 'Ваш собственный сервер',
    isDefault: false,
  },
];