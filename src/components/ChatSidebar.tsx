'use client';

import React from 'react';
import { Contact } from '@/types';
import { mockContacts } from '@/data/mockContacts';
import { formatTime, cn } from '@/lib/utils';
import { UserPlus, Settings } from 'lucide-react';

interface ChatSidebarProps {
  currentUser?: string;
  contacts?: Contact[];
  activeContactId?: string;
  onSelectContact: (contact: Contact) => void;
  onNewChat: () => void;
  className?: string;
}

export function ChatSidebar({
  currentUser = 'user123',
  contacts = mockContacts,
  activeContactId,
  onSelectContact,
  onNewChat,
  className,
}: ChatSidebarProps) {
  const totalUnread = contacts.reduce((sum, contact) => sum + contact.unreadCount, 0);

  return (
    <div className={cn('flex flex-col h-full bg-[#111111] border-r border-[#1f1f1f]', className)}>
      {/* Заголовок с информацией о пользователе */}
      <div className="p-4 border-b border-[#1f1f1f]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#2563EB] flex items-center justify-center">
              <span className="text-white font-semibold">
                {currentUser.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-[#e5e5e5]">{currentUser}</h3>
              <p className="text-xs text-[#737373]">Online</p>
            </div>
          </div>
          <span className="bg-[#2563EB] text-white text-xs font-medium px-2 py-1 rounded-full">
            {totalUnread}
          </span>
        </div>
      </div>

      {/* Кнопки действий */}
      <div className="p-4 flex gap-2">
        <button
          className="flex-1 bg-[#1a1a1a] border border-[#1f1f1f] hover:bg-[#262626] h-10 rounded-md flex items-center justify-center gap-2"
          onClick={onNewChat}
        >
          <UserPlus className="h-4 w-4 text-[#e5e5e5]" />
          <span className="text-[#e5e5e5]">Новый чат</span>
        </button>
        <button
          className="flex-1 bg-[#1a1a1a] border border-[#1f1f1f] hover:bg-[#262626] h-10 rounded-md flex items-center justify-center gap-2"
          disabled
        >
          <Settings className="h-4 w-4 text-[#737373]" />
          <span className="text-[#737373]">Настройки</span>
        </button>
      </div>

      <div className="h-[1px] bg-[#1f1f1f]" />

      {/* Список контактов */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-2">
          <h4 className="px-2 text-xs font-semibold text-[#737373] uppercase tracking-wider mb-2">
            Контакты
          </h4>
          {contacts.map((contact) => (
            <button
              key={contact.id}
              className={cn(
                'w-full flex items-center gap-3 p-3 rounded-lg transition-colors mb-1',
                activeContactId === contact.id
                  ? 'bg-[#262626]'
                  : 'hover:bg-[#1a1a1a]'
              )}
              onClick={() => onSelectContact(contact)}
            >
              <div className="relative">
                <div className="h-12 w-12 rounded-full bg-[#2a2a2a] flex items-center justify-center">
                  <span className="text-[#e5e5e5] font-medium">
                    {contact.username.charAt(0).toUpperCase()}
                  </span>
                </div>
                {contact.isOnline && (
                  <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-[#111111]" />
                )}
              </div>
              <div className="flex-1 text-left">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-[#e5e5e5]">{contact.username}</h4>
                  <span className="text-xs text-[#737373]">
                    {formatTime(contact.lastSeen)}
                  </span>
                </div>
                <p className="text-sm text-[#737373] truncate">
                  {contact.lastMessage}
                </p>
              </div>
              {contact.unreadCount > 0 && (
                <span className="ml-auto bg-[#2563EB] text-white text-xs font-medium px-2 py-1 rounded-full">
                  {contact.unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Мобильное меню (только на мобильных) */}
      <div className="p-4 border-t border-[#1f1f1f] md:hidden">
        <button className="w-full justify-start text-[#737373] hover:text-[#e5e5e5]">
          <span className="flex items-center">
            ☰ Меню
          </span>
        </button>
      </div>
    </div>
  );
}