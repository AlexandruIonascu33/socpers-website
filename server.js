const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const ROOT = path.resolve(__dirname);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

function resolveFilePath(urlPath) {
  const cleanRel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  let candidate = path.resolve(ROOT, cleanRel);
  if (candidate !== ROOT && !candidate.startsWith(ROOT + path.sep)) {
    return { forbidden: true };
  }
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return { filePath: candidate };
  }
  if (!path.extname(candidate)) {
    const htmlCandidate = `${candidate}.html`;
    if (htmlCandidate.startsWith(ROOT + path.sep) && fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) {
      return { filePath: htmlCandidate };
    }
  }
  return { notFound: true };
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  if (urlPath === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SECURITY_HEADERS });
    res.end(JSON.stringify({ status: 'ok', service: 'socpers-website' }));
    return;
  }

  const resolved = resolveFilePath(urlPath);
  if (resolved.forbidden) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS });
    res.end('Forbidden');
    return;
  }

  if (resolved.notFound) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', ...SECURITY_HEADERS });
    res.end('<h1>404 - Page Not Found</h1><p><a href="/">Return to SOCPERS Lab</a></p>');
    return;
  }

  const ext = path.extname(resolved.filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheHeader = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext)
    ? 'public, max-age=86400'
    : 'no-cache';

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': cacheHeader,
    ...SECURITY_HEADERS
  });
  fs.createReadStream(resolved.filePath).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`SOCPERS Lab website running at http://localhost:${PORT}`);
});
