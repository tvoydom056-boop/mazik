'use client';

import React, { useState, useEffect } from 'react';
import { Contact } from '@/types';

interface ChatHeaderProps {
  contact: Contact;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
  onServerSelect: () => void;
  className?: string;
}

export function ChatHeader({
  contact,
  connectionStatus,
  onServerSelect,
  className,
}: ChatHeaderProps) {
  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  
  // Обновляем время каждую минуту
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // Каждую минуту
    
    return () => clearInterval(interval);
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
      case 'connecting': return 'Подключение...';
      case 'error': return 'Ошибка';
      default: return 'Отключено';
    }
  };

  return (
    <div className={`bg-[#111111] border-b border-[#1f1f1f] p-4 ${className || ''}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#2563EB] flex items-center justify-center text-white font-semibold">
            {contact.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-[#e5e5e5]">{contact.username}</h2>
              <div className={`w-2 h-2 rounded-full ${contact.isOnline ? 'bg-green-500' : 'bg-gray-500'}`} />
            </div>
            <p className="text-sm text-[#737373]">
              {contact.isOnline ? 'В сети' : getStatusText()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1f1f1f] text-[#737373] text-sm">
            <div className={`w-2 h-2 rounded-full ${
              connectionStatus === 'connected' ? 'bg-green-500' :
              connectionStatus === 'connecting' ? 'bg-yellow-500' :
              connectionStatus === 'error' ? 'bg-red-500' : 'bg-gray-500'
            }`} />
            <span>{getConnectionStatusText()}</span>
          </div>

          <button
            onClick={onServerSelect}
            className="px-3 py-1.5 rounded-lg bg-[#1f1f1f] hover:bg-[#2a2a2a] text-[#e5e5e5] text-sm transition-colors"
          >
            Сменить сервер
          </button>
        </div>
      </div>
    </div>
  );
}