// Cookie-based session management — zero dependencies
const crypto = require('crypto');

const SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const sessions = new Map();

function generateSessionId() {
  return crypto.randomBytes(32).toString('hex');
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach(c => {
    const [key, ...rest] = c.trim().split('=');
    cookies[key] = rest.join('=');
  });
  return cookies;
}

function getSession(req) {
  const cookies = parseCookies(req.headers.cookie);
  const sid = cookies['sid'];
  if (sid && sessions.has(sid)) {
    return sessions.get(sid);
  }
  return null;
}

function createSession(res, data) {
  const sid = generateSessionId();
  sessions.set(sid, data);
  const cookie = `sid=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`;
  res.setHeader('Set-Cookie', cookie);
  return sid;
}

function destroySession(req, res) {
  const cookies = parseCookies(req.headers.cookie);
  const sid = cookies['sid'];
  if (sid) sessions.delete(sid);
  res.setHeader('Set-Cookie', 'sid=; Path=/; HttpOnly; Max-Age=0');
}

module.exports = { getSession, createSession, destroySession };
