'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function ChatPage() {
  const router = useRouter();
  const [username, setUsername] = useState<string>('');
  const [wsUrl, setWsUrl] = useState<string>('wss://localhost:3001');
  
  useEffect(() => {
    // Используем setTimeout для отложенного обновления состояния
    const savedUsername = localStorage.getItem('secure-jabber-username');
    const savedWsUrl = localStorage.getItem('secure-jabber-ws-url');
    
    if (!savedUsername) {
      router.push('/login');
      return;
    }
    
    // Асинхронное обновление состояния
    setTimeout(() => {
      setUsername(savedUsername);
      if (savedWsUrl) {
        setWsUrl(savedWsUrl);
      }
    }, 0);
  }, [router]);

  if (!username) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#2563EB] mx-auto mb-4"></div>
          <p className="text-[#e5e5e5]">Загрузка...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[#e5e5e5] mb-4">Чат</h1>
        <p className="text-[#737373]">Добро пожаловать, {username}!</p>
      </div>
    </div>
  );
}