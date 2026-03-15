// Валидация имени пользователя
export function validateUsername(username: string): boolean {
  const usernameRegex = /^[a-z0-9_-]{3,20}$/;
  return usernameRegex.test(username);
}

// Валидация WebSocket URL
export function validateWsUrl(url: string): boolean {
  try {
    const wsUrl = new URL(url);
    return wsUrl.protocol === 'ws:' || wsUrl.protocol === 'wss:';
  } catch {
    return false;
  }
}

// Форматирует дату в читаемый вид
export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

// Генерирует уникальный ID
export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Простая функция для объединения классов
export function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}