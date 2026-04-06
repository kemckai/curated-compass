const express = require('express');
const session = require('express-session');
const path = require('path');
const crypto = require('crypto');
const DB = require('./db');

const app = express();
const PORT = 4000;

// Middleware
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// Make session user + flash available to all templates
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
});

// Auth middleware
function requireAuth(req, res, next) {
  if (!req.session.user) {
    req.session.flash = 'Please log in to continue.';
    return res.redirect('/login');
  }
  next();
}
function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.redirect('/');
  }
  next();
}

// ===== PUBLIC ROUTES =====

app.get('/', (req, res) => {
  const testimonials = DB.getFeaturedTestimonials();
  res.render('home', { testimonials });
});

app.get('/about', (req, res) => res.render('about'));
app.get('/destinations', (req, res) => res.render('destinations'));
app.get('/services', (req, res) => res.render('services'));

app.get('/contact', (req, res) => res.render('contact', { success: false }));
app.post('/contact', (req, res) => {
  const { name, email, phone, destination, travel_dates, message } = req.body;
  if (name && email && message) {
    DB.createInquiry(name, email, phone || '', destination || '', travel_dates || '', message);
  }
  res.render('contact', { success: true });
});

app.get('/login', (req, res) => res.render('login'));
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = DB.authenticateUser(email, password);
  if (!user) {
    req.session.flash = 'Invalid email or password.';
    return res.redirect('/login');
  }
  req.session.user = { id: user.id, email: user.email, full_name: user.full_name, role: user.role };
  res.redirect(user.role === 'admin' ? '/admin' : '/portal');
});

app.get('/register', (req, res) => res.render('register'));
app.post('/register', (req, res) => {
  const { full_name, email, phone, password, password2 } = req.body;
  if (password !== password2) {
    req.session.flash = 'Passwords do not match.';
    return res.redirect('/register');
  }
  if (!full_name || !email || !password) {
    req.session.flash = 'All required fields must be filled.';
    return res.redirect('/register');
  }
  const user = DB.createUser(email, password, full_name, phone || '', 'client');
  if (!user) {
    req.session.flash = 'An account with that email already exists.';
    return res.redirect('/register');
  }
  req.session.flash = 'Account created! Please log in.';
  res.redirect('/login');
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// ===== CLIENT PORTAL =====

app.get('/portal', requireAuth, (req, res) => {
  const trips = DB.getTripsByUser(req.session.user.id);
  const upcoming = trips.filter(t => t.status === 'booked' || t.status === 'planning' || t.status === 'inquiry');
  res.render('portal/dashboard', { trips: upcoming });
});

app.get('/portal/trips', requireAuth, (req, res) => {
  const trips = DB.getTripsByUser(req.session.user.id);
  res.render('portal/trips', { trips });
});

app.get('/portal/inquiry', requireAuth, (req, res) => {
  res.render('portal/inquiry', { success: false });
});
app.post('/portal/inquiry', requireAuth, (req, res) => {
  const { destination, departure_date, return_date, travelers, notes } = req.body;
  DB.createTrip(req.session.user.id, destination, departure_date || '', return_date || '', parseInt(travelers) || 1, 'inquiry', notes || '');
  DB.createInquiry(req.session.user.full_name, req.session.user.email, '', destination, `${departure_date || 'TBD'} to ${return_date || 'TBD'}`, notes || '');
  res.render('portal/inquiry', { success: true });
});

app.get('/portal/profile', requireAuth, (req, res) => {
  const user = DB.findUserById(req.session.user.id);
  res.render('portal/profile', { profile: user, success: false });
});
app.post('/portal/profile', requireAuth, (req, res) => {
  const { full_name, email, phone, password, password2 } = req.body;
  const updates = { full_name, email, phone: phone || '' };
  if (password && password === password2) updates.password = password;
  DB.updateUser(req.session.user.id, updates);
  req.session.user.full_name = full_name;
  req.session.user.email = email;
  const user = DB.findUserById(req.session.user.id);
  res.render('portal/profile', { profile: user, success: true });
});

// ===== ADMIN ROUTES =====

app.get('/admin', requireAdmin, (req, res) => {
  const clients = DB.getClientUsers();
  const inquiries = DB.getAllInquiries();
  const trips = DB.getAllTrips();
  const testimonials = DB.getAllTestimonials();
  res.render('admin/dashboard', {
    stats: {
      clients: clients.length,
      inquiries: inquiries.length,
      trips: trips.length,
      testimonials: testimonials.length
    }
  });
});

app.get('/admin/inquiries', requireAdmin, (req, res) => {
  const inquiries = DB.getAllInquiries().reverse();
  res.render('admin/inquiries', { inquiries });
});
app.post('/admin/inquiries/:id', requireAdmin, (req, res) => {
  DB.updateInquiry(parseInt(req.params.id), { status: req.body.status });
  res.redirect('/admin/inquiries');
});

app.get('/admin/clients', requireAdmin, (req, res) => {
  const clients = DB.getClientUsers();
  res.render('admin/clients', { clients });
});

app.get('/admin/testimonials', requireAdmin, (req, res) => {
  const testimonials = DB.getAllTestimonials();
  res.render('admin/testimonials', { testimonials });
});
app.post('/admin/testimonials', requireAdmin, (req, res) => {
  const { client_name, destination, rating, review_text } = req.body;
  DB.createTestimonial(client_name, destination, parseInt(rating) || 5, review_text, true);
  res.redirect('/admin/testimonials');
});
app.post('/admin/testimonials/:id/delete', requireAdmin, (req, res) => {
  DB.deleteTestimonial(parseInt(req.params.id));
  res.redirect('/admin/testimonials');
});

// 404
app.use((req, res) => {
  res.status(404).send(`
    <!DOCTYPE html><html><head><meta charset="UTF-8"><title>404</title><link rel="stylesheet" href="/css/style.css"></head>
    <body style="display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center;">
      <div><h1 style="font-size:4rem;color:var(--gold);">404</h1><p style="font-size:1.2rem;color:var(--text-light);">This destination doesn't exist yet.</p><a href="/" class="btn btn-navy" style="margin-top:1rem;">Return Home</a></div>
    </body></html>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log(`✦ The Curated Compass running on http://localhost:${PORT}`);
});
