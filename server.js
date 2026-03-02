const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const BASE = '/weather';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'weather-mexico-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000, path: BASE }
}));

// Users
const users = {
  tati: 'tati123'
};

// Auth middleware
const requireAuth = (req, res, next) => {
  if (req.session.user) {
    next();
  } else {
    res.redirect(BASE + '/login');
  }
};

// Routes
app.get(BASE + '/login', (req, res) => {
  if (req.session.user) return res.redirect(BASE);
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.post(BASE + '/login', (req, res) => {
  const { username, password } = req.body;
  if (users[username] && users[username] === password) {
    req.session.user = username;
    res.redirect(BASE);
  } else {
    res.redirect(BASE + '/login?error=1');
  }
});

app.get(BASE + '/logout', (req, res) => {
  req.session.destroy();
  res.redirect(BASE + '/login');
});

app.get(BASE, requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use(BASE, express.static(path.join(__dirname, 'public')));

// Redirect root to /weather
app.get('/', (req, res) => res.redirect(BASE));

app.listen(PORT, () => {
  console.log('🌤️ Weather Mexico running on port ' + PORT);
});
