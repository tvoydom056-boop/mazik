'use client';

import React, { useState, useEffect } from 'react';
import { Contact } from '@/types';
import { Search, Video } from 'lucide-react';

interface ChatHeaderProps {
  contact: Contact;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
  onServerSelect: () => void;
  className?: string;
  isEncrypted?: boolean;
}

export function ChatHeader({
  contact,
  connectionStatus,
  onServerSelect,
  className,
  isEncrypted = true,
}: ChatHeaderProps) {
  const [currentTime, setCurrentTime] = useState<number>(contact.lastSeen.getTime());

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Используем requestAnimationFrame для отложенного обновления состояния
      requestAnimationFrame(() => {
        setCurrentTime(Date.now());
      });
    }
  }, []);

  const getStatusText = () => {
    if (contact.isOnline) {
      return 'В сети';
    }

    const minutesAgo = Math.floor((currentTime - contact.lastSeen.getTime()) / (1000 * 60));
    
    if (minutesAgo < 1) {
      return 'Только что';
    } else if (minutesAgo < 60) {
      return `Был(а) ${minutesAgo} мин. назад`;
    } else if (minutesAgo < 1440) {
      const hours = Math.floor(minutesAgo / 60);
      return `Был(а) ${hours} ч. назад`;
    } else {
      const days = Math.floor(minutesAgo / 1440);
      return `Был(а) ${days} дн. назад`;
    }
  };

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Подключено';
      case 'connecting': return 'Подключается...';
      case 'error': return 'Ошибка';
      default: return 'Отключено';
    }
  };

  return (
    <div className={`bg-[#111111] border-b border-[#1f1f1f] p-4 ${className || ''}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="h-12 w-12 rounded-full bg-[#2a2a2a] flex items-center justify-center">
              <span className="text-[#e5e5e5] font-medium text-lg">
                {contact.username.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#111111] ${
              contact.isOnline ? 'bg-green-500' : 'bg-gray-500'
            }`} />
          </div>
          
          <div>
            <h2 className="font-semibold text-[#e5e5e5] text-lg">{contact.username}</h2>
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${contact.isOnline ? 'bg-green-500' : 'bg-gray-500'}`} />
              <span className="text-sm text-[#737373]">{getStatusText()}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Статус соединения */}
          <div className="hidden md:flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${
              connectionStatus === 'connected' ? 'bg-green-500' :
              connectionStatus === 'connecting' ? 'bg-yellow-500' :
              connectionStatus === 'error' ? 'bg-red-500' : 'bg-gray-500'
            }`} />
            <span className="text-sm text-[#737373]">{getConnectionStatusText()}</span>
          </div>

          {/* E2EE статус */}
          <button
            className={`px-3 py-1 rounded-full ${
              isEncrypted
                ? 'bg-green-900/30 text-green-400 hover:bg-green-900/50'
                : 'bg-red-900/30 text-red-400 hover:bg-red-900/50'
            }`}
            title={isEncrypted ? "End-to-End шифрование включено" : "Шифрование отключено"}
          >
            {isEncrypted ? 'E2EE 🔒' : 'E2EE ⚠️'}
          </button>

          {/* Кнопка смены сервера */}
          <button
            onClick={onServerSelect}
            className="px-3 py-1 rounded-full bg-[#1a1a1a] text-[#737373] hover:bg-[#262626]"
            title="Сменить сервер"
          >
            🌐 Сервер
          </button>

          {/* Действия (disabled) */}
          <div className="flex items-center gap-2">
            <button
              disabled
              className="p-2 rounded-full bg-[#1a1a1a] text-[#737373]"
              title="Поиск"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              disabled
              className="p-2 rounded-full bg-[#1a1a1a] text-[#737373]"
              title="Видеозвонок"
            >
              <Video className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}