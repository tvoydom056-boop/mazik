'use client';

import React, { useState } from 'react';
import { serverConfigs } from '@/data/mockContacts';

interface ServerSelectorDialogProps {
  isOpen: boolean;
  currentServer: string;
  onSelectServer: (serverUrl: string) => void;
  onClose: () => void;
}

export function ServerSelectorDialog({
  isOpen,
  currentServer,
  onSelectServer,
  onClose,
}: ServerSelectorDialogProps) {
  const [customServer, setCustomServer] = useState('');

  if (!isOpen) return null;

  const handleSelectServer = (serverUrl: string) => {
    onSelectServer(serverUrl);
    onClose();
  };

  const handleSaveCustomServer = () => {
    if (customServer.trim()) {
      // Базовая валидация URL
      const url = customServer.trim();
      const wsUrl = url.startsWith('ws://') || url.startsWith('wss://') 
        ? url 
        : `wss://${url}`;
      
      onSelectServer(wsUrl);
      setCustomServer('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#111111] border border-[#1f1f1f] rounded-lg w-full max-w-md">
        {/* Заголовок */}
        <div className="p-6 border-b border-[#1f1f1f]">
          <h2 className="text-xl font-semibold text-[#e5e5e5]">Выбор сервера</h2>
          <p className="text-sm text-[#737373] mt-1">
            Выберите сервер для подключения WebSocket
          </p>
        </div>

        {/* Список серверов */}
        <div className="p-6 space-y-3">
          {serverConfigs.map((server) => (
            <button
              key={server.wsUrl}
              onClick={() => handleSelectServer(server.wsUrl)}
              className={`w-full p-4 rounded-lg border text-left transition-colors ${
                currentServer === server.wsUrl
                  ? 'border-[#2563EB] bg-[#1a1a1a]'
                  : 'border-[#1f1f1f] hover:border-[#333333] hover:bg-[#1a1a1a]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-[#e5e5e5]">{server.name}</div>
                  <div className="text-sm text-[#737373] mt-1">{server.description}</div>
                  <div className="text-xs text-[#737373] mt-1 font-mono">{server.wsUrl}</div>
                </div>
                {server.isDefault && (
                  <span className="px-2 py-1 text-xs bg-[#2563EB] text-white rounded-full">
                    По умолчанию
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Кастомный сервер */}
        <div className="p-6 border-t border-[#1f1f1f]">
          <h3 className="font-medium text-[#e5e5e5] mb-3">Добавить свой сервер</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={customServer}
              onChange={(e) => setCustomServer(e.target.value)}
              placeholder="wss://example.com:3001"
              className="flex-1 bg-[#1a1a1a] border border-[#1f1f1f] text-[#e5e5e5] rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            <button
              onClick={handleSaveCustomServer}
              disabled={!customServer.trim()}
              className="px-4 py-2 bg-[#2563EB] text-white rounded hover:bg-[#1d4ed8] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Добавить
            </button>
          </div>
          <p className="text-xs text-[#737373] mt-2">
            Формат: wss://хост:порт или ws://хост:порт
          </p>
        </div>

        {/* Футер */}
        <div className="p-6 border-t border-[#1f1f1f] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1a1a1a] text-[#e5e5e5] rounded hover:bg-[#262626]"
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
}