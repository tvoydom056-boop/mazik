import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Если пользователь пытается перейти в чат без логина
  if (pathname.startsWith('/chat')) {
    // Проверяем наличие username в localStorage через cookie
    // В реальном приложении используем сессии или токены
    // Здесь для простоты проверяем заголовок или cookie
    
    // Если нет username в URL параметрах или cookie, перенаправляем на логин
    const username = request.cookies.get('username')?.value;
    
    if (!username) {
      // Проверяем также localStorage через заголовки (для демо)
      const localStorageHeader = request.headers.get('x-localstorage-username');
      
      if (!localStorageHeader) {
        // Перенаправляем на страницу логина
        const loginUrl = new URL('/login', request.url);
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/chat/:path*'],
};