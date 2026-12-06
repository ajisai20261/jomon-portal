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

  // 全キャッシュ層を完全に無効化
  response.headers.set('Cache-Control', 'no-cache, no-store, max-age=0, must-revalidate, proxy-revalidate');
  response.headers.set('Pragma', 'no-cache');
  response.headers.set('Expires', '-1');
  response.headers.set('Surrogate-Control', 'no-store');
  response.headers.set('Vary', '*');

  return response;
}

// API と HTML ページのみに適用（画像・ゲームアセット等の静的ファイルはキャッシュさせる）
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon|images|survivor-game|.*\\.(?:png|jpg|jpeg|webp|gif|svg|ico|mp3|ogg|wav|js|css|woff2?)$).*)'],
};
