'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChatSidebar } from '@/components/ChatSidebar';
import { ChatHeader } from '@/components/ChatHeader';
import { MessageBubble } from '@/components/MessageBubble';
import { ChatInput } from '@/components/ChatInput';
import { ServerSelectorDialog } from '@/components/ServerSelectorDialog';
import { useSocket } from '@/hooks/useSocket';
import { mockContacts, mockMessages } from '@/data/mockContacts';
import { Contact, Message } from '@/types';

export default function ChatPage() {
  console.log('🏁 [ChatPage] КОМПОНЕНТ РЕНДЕРИТСЯ 🏁');
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [username, setUsername] = useState<string>('');
  const [wsUrl, setWsUrl] = useState<string>('http://localhost:3001');
  const [selectedContact, setSelectedContact] = useState<Contact>(mockContacts[0]);
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [showServerSelector, setShowServerSelector] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  console.log('🏁 [ChatPage] Текущее состояние:');
  console.log('🏁 [ChatPage] username:', username);
  console.log('🏁 [ChatPage] wsUrl:', wsUrl);
  console.log('🏁 [ChatPage] isDataLoaded:', isDataLoaded);

  // Эффект для отслеживания изменений состояния
  useEffect(() => {
    console.log('📊 [ChatPage] useEffect отслеживания состояния');
    console.log('📊 [ChatPage] username изменился:', username);
    console.log('📊 [ChatPage] wsUrl изменился:', wsUrl);
    console.log('📊 [ChatPage] isDataLoaded:', isDataLoaded);
  }, [username, wsUrl, isDataLoaded]);

  // Загрузка данных пользователя
  useEffect(() => {
    console.log('🔍 [ChatPage] Загружаю данные из localStorage...');
    console.log('🔍 [ChatPage] Весь localStorage:', localStorage);

    const savedUsername = localStorage.getItem('mazik-username');
    const savedWsUrl = localStorage.getItem('mazik-ws-url');

    console.log('🔍 [ChatPage] Загруженные данные:', { savedUsername, savedWsUrl });
    console.log('🔍 [ChatPage] Тип savedUsername:', typeof savedUsername);
    console.log('🔍 [ChatPage] Длина savedUsername:', savedUsername?.length);

    if (!savedUsername) {
      console.log('⚠️ [ChatPage] username не найден, редирект на /login');
      console.log('⚠️ [ChatPage] savedUsername значение:', savedUsername);
      console.log('⚠️ [ChatPage] savedUsername === null?', savedUsername === null);
      console.log('⚠️ [ChatPage] savedUsername === undefined?', savedUsername === undefined);
      console.log('⚠️ [ChatPage] savedUsername === ""?', savedUsername === "");
      router.push('/login');
      return;
    }

    // Используем requestAnimationFrame для отложенного обновления состояния
    requestAnimationFrame(() => {
      console.log('🔄 [ChatPage] Устанавливаю username:', savedUsername);
      console.log('🔄 [ChatPage] Устанавливаю wsUrl:', savedWsUrl);
      setUsername(savedUsername);
      if (savedWsUrl) {
        setWsUrl(savedWsUrl);
      }
      setIsDataLoaded(true);
      console.log('✅ [ChatPage] Данные загружены');
      console.log('✅ [ChatPage] username теперь:', savedUsername);
      console.log('✅ [ChatPage] wsUrl теперь:', savedWsUrl || wsUrl);
      console.log('✅ [ChatPage] isDataLoaded:', true);
    });
  }, [router]);

  // Хук WebSocket - вызываем только если есть username
  console.log('🚨🚨🚨 [ChatPage] ВЫЗЫВАЮ useSocket 🚨🚨🚨');
  console.log('🚨 [ChatPage] Вызываю useSocket с параметрами:', { wsUrl, username });
  console.log('🚨 [ChatPage] username пустой?', !username);
  console.log('🚨 [ChatPage] wsUrl:', wsUrl);
  console.log('🚨 [ChatPage] wsUrl тип:', typeof wsUrl);
  console.log('🚨 [ChatPage] username тип:', typeof username);
  const {
    isConnected,
    connectionStatus,
    sendMessage,
    connectedUsers,
  } = useSocket({
    wsUrl: username ? wsUrl : '', // Не подключаемся, если нет username
    username,
    onMessageReceived: (newMessage) => {
      if (newMessage.from === selectedContact.username) {
        setMessages(prev => [...prev, newMessage]);
      }
    },
  });

  // Прокрутка к последнему сообщению
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSelectContact = (contact: Contact) => {
    setSelectedContact(contact);
    setShowSidebar(false);
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;
    
    // Добавляем сообщение локально
    const newMessage: Message = {
      id: Date.now().toString(),
      from: username,
      to: selectedContact.username,
      text,
      timestamp: new Date(),
      isOwn: true,
      status: 'sending',
      encrypted: true,
    };
    
    setMessages(prev => [...prev, newMessage]);
    
    // Отправляем через WebSocket
    sendMessage(text, selectedContact.username);
    
    // Обновляем последнее сообщение у контакта
    const updatedContacts = mockContacts.map(contact => 
      contact.id === selectedContact.id 
        ? { ...contact, lastMessage: text, lastSeen: new Date() }
        : contact
    );
    
    // В реальном приложении здесь было бы обновление состояния контактов
  };

  const handleSelectServer = (newWsUrl: string) => {
    setWsUrl(newWsUrl);
    localStorage.setItem('mazik-ws-url', newWsUrl);
  };

  // Если нет пользователя, показываем загрузку
  console.log('🔍 [ChatPage] Проверка username для рендера:', username);
  if (!username) {
    console.log('⏳ [ChatPage] Показываю загрузку, username пустой');
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⟳</div>
          <p className="text-[#e5e5e5]">Загружаем...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#0a0a0a] overflow-hidden">
      <div className="flex h-full">
        {/* Сайдбар для десктопа */}
        <div className={`hidden md:flex md:w-80 ${showSidebar ? 'md:flex' : 'md:hidden'}`}>
          <ChatSidebar
            currentUser={username}
            activeContactId={selectedContact.id}
            onSelectContact={handleSelectContact}
            onNewChat={() => alert('Функция "Новый чат" в разработке')}
          />
        </div>

        {/* Основная область чата */}
        <div className="flex-1 flex flex-col">
          {/* Заголовок чата */}
          <ChatHeader
            contact={selectedContact}
            connectionStatus={connectionStatus}
            onServerSelect={() => setShowServerSelector(true)}
            isEncrypted={true}
          />

          {/* Сообщения */}
          <div className="flex-1 overflow-y-auto bg-[#0f0f0f] p-4 md:p-6">
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Ввод сообщения */}
          <ChatInput
            onSendMessage={handleSendMessage}
            disabled={!isConnected}
          />
        </div>
      </div>

      {/* Кнопка меню для мобильных */}
      <button
        onClick={() => setShowSidebar(!showSidebar)}
        className="md:hidden fixed bottom-4 right-4 bg-[#2563EB] text-white p-3 rounded-full shadow-lg z-10"
      >
        {showSidebar ? '✕' : '☰'}
      </button>

      {/* Сайдбар для мобильных */}
      {showSidebar && (
        <div className="md:hidden fixed inset-0 z-20">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowSidebar(false)} />
          <div className="absolute inset-y-0 left-0 w-80">
            <ChatSidebar
              currentUser={username}
              activeContactId={selectedContact.id}
              onSelectContact={(contact) => {
                handleSelectContact(contact);
                setShowSidebar(false);
              }}
              onNewChat={() => {
                alert('Функция "Новый чат" в разработке');
                setShowSidebar(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Диалог выбора сервера */}
      <ServerSelectorDialog
        isOpen={showServerSelector}
        currentServer={wsUrl}
        onSelectServer={handleSelectServer}
        onClose={() => setShowServerSelector(false)}
      />
    </div>
  );
}