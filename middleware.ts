import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // www なし・旧ドメインからのアクセスを正規URL (https://www.jomon-portal.jp) へ 301 リダイレクト
  const rawHost = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  const hostname = rawHost.split(':')[0].toLowerCase();
  if (hostname === 'jomon-portal.jp' || hostname === 'jomon-portal.web.app') {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.protocol = 'https:';
    redirectUrl.hostname = 'www.jomon-portal.jp';
    redirectUrl.port = '';
    return NextResponse.redirect(redirectUrl, 301);
  }

  const response = NextResponse.next();

  // HTML は常に最新を確認しつつ、スマホブラウザの bfcache や RSC プリフェッチと衝突する Vary:* / no-store を避ける
  response.headers.set('Cache-Control', 'no-cache, must-revalidate');

  return response;
}

// API と HTML ページのみに適用（画像・ゲームアセット等の静的ファイルはキャッシュさせる）
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon|images|survivor-game|.*\\.(?:png|jpg|jpeg|webp|gif|svg|ico|mp3|ogg|wav|js|css|woff2?)$).*)'],
};
