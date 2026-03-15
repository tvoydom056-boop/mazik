/**
 * Простая библиотека шифрования для демо MVP
 * ВНИМАНИЕ: Это демо-реализация, не использовать в production!
 */

const DEMO_SECRET_KEY = 'mazik-demo-secret-key-2024';

/**
 * Простое шифрование для демо (в production используйте Web Crypto API)
 */
export function encryptMessage(text: string, secretKey: string = DEMO_SECRET_KEY): string {
  try {
    // Демо-шифрование: просто кодируем в base64
    // В реальном приложении используйте: Web Crypto API или библиотеку типа crypto-js
    const encoded = btoa(encodeURIComponent(text));
    return `encrypted:${encoded}`;
  } catch (error) {
    console.error('Ошибка шифрования:', error);
    return text; // В случае ошибки возвращаем исходный текст
  }
}

/**
 * Простое дешифрование для демо
 */
export function decryptMessage(encryptedText: string, secretKey: string = DEMO_SECRET_KEY): string {
  try {
    // Проверяем формат зашифрованного сообщения
    if (!encryptedText.startsWith('encrypted:')) {
      return encryptedText; // Не зашифровано
    }
    
    const encoded = encryptedText.substring(10); // Убираем 'encrypted:'
    // Демо-дешифрование: декодируем из base64
    const decoded = decodeURIComponent(atob(encoded));
    return decoded;
  } catch (error) {
    console.error('Ошибка дешифрования:', error);
    return encryptedText; // В случае ошибки возвращаем исходный текст
  }
}

/**
 * Генерация ключа для демо (в production используйте безопасную генерацию)
 */
export function generateDemoKey(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  return `demo-key-${timestamp}-${random}`;
}

/**
 * Проверка, является ли текст зашифрованным
 */
export function isEncrypted(text: string): boolean {
  return text.startsWith('encrypted:');
}

/**
 * Хэширование для демо (в production используйте безопасные алгоритмы)
 */
export function simpleHash(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * Демо-функция для отображения процесса шифрования в UI
 */
export function demoEncryptStepByStep(text: string): {
  steps: Array<{ step: string; result: string }>;
  encrypted: string;
} {
  const steps = [
    { step: 'Исходный текст', result: text },
    { step: 'Кодировка UTF-8', result: encodeURIComponent(text) },
    { step: 'Base64 кодирование', result: btoa(encodeURIComponent(text)) },
    { step: 'Добавление префикса', result: `encrypted:${btoa(encodeURIComponent(text))}` },
  ];
  
  return {
    steps,
    encrypted: steps[steps.length - 1].result,
  };
}

/**
 * Демо-функция для отображения процесса дешифрования в UI
 */
export function demoDecryptStepByStep(encryptedText: string): {
  steps: Array<{ step: string; result: string }>;
  decrypted: string;
} {
  if (!isEncrypted(encryptedText)) {
    return {
      steps: [{ step: 'Текст не зашифрован', result: encryptedText }],
      decrypted: encryptedText,
    };
  }
  
  const encoded = encryptedText.substring(10);
  const steps = [
    { step: 'Зашифрованный текст', result: encryptedText },
    { step: 'Удаление префикса', result: encoded },
    { step: 'Base64 декодирование', result: atob(encoded) },
    { step: 'Декодировка UTF-8', result: decodeURIComponent(atob(encoded)) },
  ];
  
  return {
    steps,
    decrypted: steps[steps.length - 1].result,
  };
}