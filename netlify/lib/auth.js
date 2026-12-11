import jwt from 'jsonwebtoken';

export function verifySession(event) {
  const { CLERK_JWT_PUBLIC_KEY, CLERK_ISSUER, SITE_URL } = process.env;
  if (!CLERK_JWT_PUBLIC_KEY || !CLERK_ISSUER || !SITE_URL) throw new Error('Authentication is not configured');
  const authorization = event.headers?.authorization || event.headers?.Authorization || '';
  if (!authorization.startsWith('Bearer ')) throw new Error('Unauthorized');
  const claims = jwt.verify(authorization.slice(7), CLERK_JWT_PUBLIC_KEY.replace(/\\n/g, '\n'), {
    algorithms: ['RS256'], issuer: CLERK_ISSUER,
  });
  if (!claims.sub || !Number.isFinite(claims.exp) || claims.azp !== new URL(SITE_URL).origin) throw new Error('Unauthorized');
  return claims;
}
