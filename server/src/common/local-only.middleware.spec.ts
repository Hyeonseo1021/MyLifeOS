import { CLIENT_ORIGIN, localOnly } from './local-only.middleware';

function run(hostname: string, headers: Record<string, string> = {}) {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const next = jest.fn();
  localOnly({ hostname, headers } as any, res as any, next);
  return { allowed: next.mock.calls.length === 1, res };
}

describe('localOnly', () => {
  it.each([
    ['앱 화면', 'localhost', { origin: CLIENT_ORIGIN }],
    ['터미널 도구', '127.0.0.1', {}],
    ['앱의 단순 GET', 'localhost', { 'sec-fetch-site': 'same-site' }],
  ])('%s 요청을 허용한다', (_name, hostname, headers) => {
    expect(run(hostname, headers as any).allowed).toBe(true);
  });

  it.each([
    ['다른 사이트', 'localhost', { origin: 'https://evil.example' }],
    ['출처가 null인', 'localhost', { origin: 'null' }],
    ['다른 사이트의 단순 GET', 'localhost', { 'sec-fetch-site': 'cross-site' }],
    ['DNS rebinding', 'evil.example', {}],
  ])('%s 요청을 거부한다', (_name, hostname, headers) => {
    const { allowed, res } = run(hostname, headers as any);
    expect(allowed).toBe(false);
    expect(res.status).toHaveBeenCalledWith(403);
  });
});
