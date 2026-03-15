'use client';

import React, { useState, useRef, KeyboardEvent } from 'react';
import { Paperclip, Smile, Send } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  disabled?: boolean;
  className?: string;
}

export function ChatInput({ onSendMessage, disabled, className }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [rows, setRows] = useState(1);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessage(value);
    
    // Автоматическое увеличение высоты
    const lineCount = value.split('\n').length;
    const newRows = Math.min(Math.max(lineCount, 1), 4);
    setRows(newRows);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
      setRows(1);
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }
  };

  const characterCount = message.length;
  const showCharacterCount = characterCount > 200;

  return (
    <div className={`bg-[#1a1a1a] border-t border-[#1f1f1f] p-4 ${className || ''}`}>
      <div className="flex items-end gap-3">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            rows={rows}
            disabled={disabled}
            placeholder="Введите сообщение..."
            className="w-full bg-[#262626] text-[#e5e5e5] border border-[#1f1f1f] rounded-lg px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-[#2563EB] disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ minHeight: '44px', maxHeight: '120px' }}
          />
          {showCharacterCount && (
            <div className="absolute bottom-2 right-3 text-xs text-[#737373]">
              {characterCount}/2000
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <button
            disabled={disabled}
            className="p-3 rounded-full bg-[#262626] text-[#737373] hover:text-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed"
            title="Прикрепить файл"
          >
            <Paperclip className="h-5 w-5" />
          </button>
          <button
            disabled={disabled}
            className="p-3 rounded-full bg-[#262626] text-[#737373] hover:text-[#e5e5e5] disabled:opacity-50 disabled:cursor-not-allowed"
            title="Смайлики"
          >
            <Smile className="h-5 w-5" />
          </button>
          <button
            onClick={handleSend}
            disabled={disabled || !message.trim()}
            className="p-3 rounded-full bg-[#2563EB] text-white hover:bg-[#1d4ed8] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            title="Отправить"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
      
      <div className="mt-2 text-xs text-[#737373] text-center">
        Нажмите <kbd className="px-1 py-0.5 bg-[#262626] rounded">Enter</kbd> для отправки,{' '}
        <kbd className="px-1 py-0.5 bg-[#262626] rounded">Shift+Enter</kbd> для новой строки
      </div>
    </div>
  );
}