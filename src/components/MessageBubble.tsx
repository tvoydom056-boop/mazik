'use client';

import React from 'react';
import { Message } from '@/types';

interface MessageBubbleProps {
  message: Message;
  className?: string;
}

export function MessageBubble({ message, className }: MessageBubbleProps) {
  const isOwn = message.isOwn;

  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending': return '🔄';
      case 'sent': return '✓';
      case 'delivered': return '✓✓';
      case 'read': return '✓✓';
      default: return '';
    }
  };

  const getTimeString = () => {
    return message.timestamp.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4 ${className || ''}`}
    >
      <div
        className={`max-w-[70%] rounded-2xl p-4 ${
          isOwn
            ? 'bg-[#2563EB] text-white rounded-br-none'
            : 'bg-[#262626] text-[#e5e5e5] rounded-bl-none'
        }`}
      >
        <div className="whitespace-pre-wrap break-words mb-2">
          {message.text}
        </div>
        
        <div className={`flex items-center justify-end gap-1 text-xs ${
          isOwn ? 'text-blue-200' : 'text-[#737373]'
        }`}>
          <span>{getTimeString()}</span>
          {isOwn && <span className="ml-1">{getStatusIcon()}</span>}
          {message.encrypted && (
            <span className="ml-1" title="Сообщение зашифровано">🔒</span>
          )}
        </div>
      </div>
    </div>
  );
}