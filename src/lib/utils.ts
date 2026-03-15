import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Валидация имени пользователя
export function validateUsername(username: string): boolean {
  const usernameRegex = /^[a-z0-9_-]{3,20}$/;
  return usernameRegex.test(username);
}

// Валидация WebSocket URL (socket.io использует http/https, не ws/wss)
export function validateWsUrl(url: string): boolean {
  try {
    const wsUrl = new URL(url);
    // socket.io использует http:// или https:// для подключения
    return wsUrl.protocol === "http:" || wsUrl.protocol === "https:" || wsUrl.protocol === "ws:" || wsUrl.protocol === "wss:";
  } catch {
    return false;
  }
}

// Форматирование времени для сообщений
export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

// Генерация уникального ID
export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Утилита для объединения классов Tailwind
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}