import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import {
  getEmailStatusSnapshot,
  processInquiryNotifyRequest,
} from './src/utils/inquiryServerHandler.ts';
import {
  processPortfolioImageUpload,
  resolveUploadedImagePath,
} from './src/utils/uploadServerHandler.ts';
import {
  processBulkEmailSendRequest,
  processBulkEmailStatusRequest,
} from './src/utils/bulkEmailServerHandler.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/inquiries/email-status', async (_req, res) => {
    const snapshot = await getEmailStatusSnapshot();
    res.json(snapshot);
  });

  app.post('/api/inquiries/notify', async (req, res) => {
    const result = await processInquiryNotifyRequest({
      clientIp: req.ip || 'unknown',
      body: req.body,
    });
    res.status(result.statusCode).json(result.payload);
  });

  app.get('/api/bulk-email/status', async (req, res) => {
    const result = await processBulkEmailStatusRequest({
      authHeader: req.headers.authorization,
    });
    res.status(result.statusCode).json(result.payload);
  });

  app.post(
    '/api/bulk-email/send',
    express.json({ limit: '512kb' }),
    async (req, res) => {
      const result = await processBulkEmailSendRequest({
        authHeader: req.headers.authorization,
        body: req.body,
      });
      res.status(result.statusCode).json(result.payload);
    }
  );

  app.post(
    '/api/uploads/portfolio-image',
    express.json({ limit: '3mb' }),
    async (req, res) => {
      const result = await processPortfolioImageUpload({
        authHeader: req.headers.authorization,
        body: req.body,
      });
      res.status(result.statusCode).json(result.payload);
    }
  );

  app.get('/api/uploads/portfolio/:filename', (req, res) => {
    const resolved = resolveUploadedImagePath(String(req.params.filename || ''));
    if (!resolved) {
      res.status(404).json({ ok: false, error: 'Image not found.' });
      return;
    }
    res.setHeader('Content-Type', resolved.contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved.filePath);
  });

  if (!IS_PRODUCTION) {
    const viteModule = await import('vite');
    const vite = await viteModule.createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RHportfolio server listening on http://0.0.0.0:${PORT}`);
  });
}

void createApp();
