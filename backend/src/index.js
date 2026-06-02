const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const bibleRoutes = require('./routes/bibleRoutes');
const faqRoutes = require('./routes/faqRoutes');
const adminFaqRoutes = require('./routes/adminFaqRoutes');
const liturgyRoutes = require('./routes/liturgyRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const adminFeedbackRoutes = require('./routes/adminFeedbackRoutes');
const adminUsersRoutes = require('./routes/adminUsersRoutes');
const adminProfileRoutes = require('./routes/adminProfileRoutes');
const passport = require('./passport');
const { ensureSuperadminSeeded } = require('./services/superadminSeeder');

const app = express();
app.use(passport.initialize());

app.use(helmet());

const LOCAL_DEV_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function isCorsOriginAllowed(origin) {
  if (!origin) return true;
  if (config.corsOrigins.includes(origin)) return true;
  return config.env === 'development' && LOCAL_DEV_ORIGIN.test(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      if (isCorsOriginAllowed(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10kb' }));

const adminStaticDir = path.join(__dirname, '..', 'public', 'admin');
app.use(
  '/admin',
  express.static(adminStaticDir, {
    index: 'index.html',
    setHeaders(res, filePath) {
      if (filePath.endsWith('.html') || filePath.endsWith('.js') || filePath.endsWith('.css')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      }
    },
  })
);

const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests' },
  /** Local dev / tests: Expo HMR and prefetch easily exceed production caps. */
  skip: () => config.rateLimit.skip,
});
app.use('/api/', limiter);

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/bible', bibleRoutes);
app.use('/api/faq', faqRoutes);
app.use('/api/admin/faq', adminFaqRoutes);
app.use('/api/liturgy', liturgyRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin/feedback', adminFeedbackRoutes);
app.use('/api/admin/users', adminUsersRoutes);
app.use('/api/admin/profile', adminProfileRoutes);

app.get('/health', (req, res) => res.json({ ok: true }));

app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  const message = status === 500 ? 'Something went wrong. Please try again.' : err.message;
  if (status === 500) {
    console.error(err);
  }
  res.status(status).json({ success: false, message });
});

if (require.main === module) {
  (async () => {
    try {
      await ensureSuperadminSeeded();
    } catch (e) {
      console.warn('Superadmin seeder failed:', e?.message || e);
    }
    app.listen(config.port, () => {
      console.log(`URCA API listening on port ${config.port} (superadmin web UI: /admin)`);
    });
  })();
}

module.exports = app;
