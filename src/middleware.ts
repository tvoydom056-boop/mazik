import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Временно отключаем middleware для тестирования
  console.log('Middleware called for:', request.nextUrl.pathname);

  // В реальном приложении здесь была бы проверка авторизации
  // Но для тестирования пропускаем все запросы
  return NextResponse.next();
}

export const config = {
  matcher: ['/chat/:path*'],
};
