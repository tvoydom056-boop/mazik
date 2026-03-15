// Интерфейсы для системы мессенджера

export interface Message {
  id: string;
  from: string;
  to: string;
  text: string;
  timestamp: Date;
  isOwn: boolean;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'error';
  encrypted: boolean;
}

export interface Contact {
  id: string;
  username: string;
  avatar?: string;
  lastMessage: string;
  lastSeen: Date;
  isOnline: boolean;
  unreadCount: number;
}