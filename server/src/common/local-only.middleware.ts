import type { NextFunction, Request, Response } from 'express';

export const CLIENT_ORIGIN = 'http://localhost:5173';

const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

/**
 * 다른 웹사이트가 사용자의 브라우저를 통해 이 서버를 호출하는 것을 막는다.
 * CORS는 응답 읽기만 막고 요청 실행은 막지 못하므로 서버에서 직접 거부한다.
 */
export function localOnly(req: Request, res: Response, next: NextFunction) {
  const origin = req.headers.origin;
  const allowed =
    // 외부 도메인이 127.0.0.1을 가리키게 하는 DNS rebinding 차단
    LOCAL_HOSTS.includes(req.hostname) &&
    // 단순 GET에는 Origin이 없으므로 Sec-Fetch-Site로 판단
    (origin
      ? origin === CLIENT_ORIGIN
      : req.headers['sec-fetch-site'] !== 'cross-site');

  if (!allowed) {
    res.status(403).json({ statusCode: 403, message: 'Forbidden' });
    return;
  }
  next();
}
