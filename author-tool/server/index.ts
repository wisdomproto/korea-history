import { protectAdmin } from './admin-auth.js';
import { registerDirectory } from './member-directory.js';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { config } from './config.js';
import { errorMiddleware } from './middleware.js';
import examRoutes from './routes/exam.routes.js';
import questionRoutes from './routes/question.routes.js';
import generatorRoutes from './routes/generator.routes.js';
import imageRoutes from './routes/image.routes.js';
import pdfImportRoutes from './routes/pdf-import.routes.js';
import keywordRoutes from './routes/keyword.routes.js';
import cardNewsRoutes from './routes/card-news.routes.js';
import notesRoutes from './routes/notes.routes.js';
import contentRoutes from './routes/content.routes.js';
import projectRoutes from './routes/project.routes.js';
import blogToolsRoutes from './routes/blog-tools.routes.js';
import googleToolsRoutes from './routes/google-tools.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import cbtRoutes from './routes/cbt.routes.js';
import summaryNoteRoutes from './routes/summary-note.routes.js';
import cardnewsTemplateRoutes from './routes/cardnews-template.routes.js';
import instagramRoutes from './routes/instagram.routes.js';
import weeklyReportRoutes from './routes/weekly-report.routes.js';
import envStatusRoutes from './routes/env-status.routes.js';
import ideasRoutes from './routes/ideas.routes.js';
import publishJobRoutes from './routes/publish-job.routes.js';
import commentsRoutes from './routes/comments.routes.js';
import adCampaignsRoutes from './routes/ad-campaigns.routes.js';
import channelAnalyticsRoutes from './routes/channel-analytics.routes.js';
import competitorsRoutes from './routes/competitors.routes.js';
import strategyRoutes from './routes/strategy.routes.js';
import civilNotesRoutes from './routes/civil-notes.routes.js';
import reminderRoutes from './routes/reminder.routes.js';
import { startCron } from './services/cron.service.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV !== 'production';

async function startServer() {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ success: true, data: { status: 'ok' } });
  });
  if (isDev) app.use(cors());
  else {
    protectAdmin(app);
    registerDirectory(app);
  }
  app.use(express.json({ limit: '10mb' }));

  // R2 proxy — bypass CORS for Expo dev (localhost:8081 → R2)
  if (config.r2.publicUrl) {
    app.use('/r2', cors(), async (req, res) => {
      const r2Url = `${config.r2.publicUrl}${req.path}`;
      try {
        const upstream = await fetch(r2Url);
        if (!upstream.ok) {
          res.status(upstream.status).end();
          return;
        }
        const ct = upstream.headers.get('content-type');
        if (ct) res.setHeader('Content-Type', ct);
        res.setHeader('Cache-Control', 'public, max-age=300');
        const buf = Buffer.from(await upstream.arrayBuffer());
        res.send(buf);
      } catch {
        res.status(502).json({ error: 'R2 proxy error' });
      }
    });
  }

  // API routes
  app.use('/api/exams', examRoutes);
  app.use('/api/questions', questionRoutes);
  app.use('/api/generate', generatorRoutes);
  app.use('/api/images', imageRoutes);
  app.use('/api/pdf', pdfImportRoutes);
  app.use('/api/keywords', keywordRoutes);
  app.use('/api/card-news', cardNewsRoutes);
  app.use('/api/notes', notesRoutes);
  app.use('/api/contents', contentRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/blog-tools', blogToolsRoutes);
  app.use('/api/google-tools', googleToolsRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/cbt', cbtRoutes);
  app.use('/api/summary-notes', summaryNoteRoutes);
  app.use('/api/cardnews-templates', cardnewsTemplateRoutes);
  app.use('/api/instagram', instagramRoutes);
  app.use('/api/weekly-reports', weeklyReportRoutes);
  app.use('/api/env-status', envStatusRoutes);
  app.use('/api/ideas', ideasRoutes);
  app.use('/api/publish-jobs', publishJobRoutes);
  app.use('/api/comments', commentsRoutes);
  app.use('/api/ad-campaigns', adCampaignsRoutes);
  app.use('/api/channel-analytics', channelAnalyticsRoutes);
  app.use('/api/competitors', competitorsRoutes);
  app.use('/api/strategy', strategyRoutes);
  app.use('/api/civil-notes', civilNotesRoutes);
  app.use('/api/reminders', reminderRoutes);

  app.use(errorMiddleware as express.ErrorRequestHandler);

  // --- Strategy docs (HTML files in /docs) ---
  // 사이드바 footer 버튼에서 열림. 새 문서 추가 시 docs/ 에 HTML 파일만 두면 됨.
  const docsPath = path.resolve(__dirname, '../../docs');
  app.use('/docs', express.static(docsPath));

  // --- Static file serving ---
  if (isDev) {
    // Dev: Vite dev server for author tool at /admin
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Prod: serve author tool at /admin, main app at /
    const adminDistPath = path.resolve(__dirname, '../dist');
    const mainDistPath = path.resolve(__dirname, '../../dist');

    // Author tool (admin)
    app.use('/admin', express.static(adminDistPath));
    app.get('/admin/{*path}', (_req, res) => {
      res.sendFile(path.join(adminDistPath, 'index.html'));
    });

    // Main app (Expo web) — only if built. Railway slim build skips Expo export
    // since gcnote.co.kr (Vercel/Next.js) is the live site; Railway is for /admin.
    const hasMainApp = fs.existsSync(path.join(mainDistPath, 'index.html'));
    if (hasMainApp) {
      app.use(express.static(mainDistPath));
      app.get('{*path}', (_req, res) => {
        res.sendFile(path.join(mainDistPath, 'index.html'));
      });
    } else {
      app.get('{*path}', (_req, res) => {
        res.redirect('/admin');
      });
    }
  }

  app.listen(config.port, () => {
    console.warn(`[Author Tool] http://localhost:${config.port} (${isDev ? 'dev' : 'prod'})`);
    console.warn(`[Data Directory] ${config.dataDir}`);
    startCron();
  });
}

startServer().catch((err) => {
  console.error('Server start failed:', err);
  process.exit(1);
});
