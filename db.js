// Flat-file JSON database — zero dependencies
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DB_PATH = path.join(__dirname, 'data', 'db.json');

function load() {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return { users: [], trips: [], inquiries: [], testimonials: [], _seq: { users: 0, trips: 0, inquiries: 0, testimonials: 0 } };
  }
}

function save(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// Password hashing with pbkdf2
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const attempt = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return hash === attempt;
}

// CRUD helpers
function nextId(db, table) {
  db._seq[table] = (db._seq[table] || 0) + 1;
  return db._seq[table];
}

const DB = {
  // Users
  createUser(email, password, fullName, phone, role = 'client') {
    const db = load();
    if (db.users.find(u => u.email === email)) return null;
    const user = {
      id: nextId(db, 'users'),
      email,
      password_hash: hashPassword(password),
      full_name: fullName,
      phone: phone || '',
      role,
      created_at: new Date().toISOString()
    };
    db.users.push(user);
    save(db);
    return user;
  },

  findUserByEmail(email) {
    return load().users.find(u => u.email === email) || null;
  },

  findUserById(id) {
    return load().users.find(u => u.id === id) || null;
  },

  authenticateUser(email, password) {
    const user = this.findUserByEmail(email);
    if (!user) return null;
    if (!verifyPassword(password, user.password_hash)) return null;
    return user;
  },

  updateUser(id, updates) {
    const db = load();
    const idx = db.users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    if (updates.password) {
      updates.password_hash = hashPassword(updates.password);
      delete updates.password;
    }
    Object.assign(db.users[idx], updates);
    save(db);
    return db.users[idx];
  },

  getAllUsers() {
    return load().users;
  },

  getClientUsers() {
    return load().users.filter(u => u.role === 'client');
  },

  // Trips
  createTrip(userId, destination, departureDate, returnDate, travelers, status, notes) {
    const db = load();
    const trip = {
      id: nextId(db, 'trips'),
      user_id: userId,
      destination,
      departure_date: departureDate,
      return_date: returnDate,
      travelers: travelers || 1,
      status: status || 'inquiry',
      notes: notes || '',
      created_at: new Date().toISOString()
    };
    db.trips.push(trip);
    save(db);
    return trip;
  },

  getTripsByUser(userId) {
    return load().trips.filter(t => t.user_id === userId);
  },

  getAllTrips() {
    return load().trips;
  },

  updateTrip(id, updates) {
    const db = load();
    const idx = db.trips.findIndex(t => t.id === id);
    if (idx === -1) return null;
    Object.assign(db.trips[idx], updates);
    save(db);
    return db.trips[idx];
  },

  // Inquiries
  createInquiry(name, email, phone, destination, travelDates, message) {
    const db = load();
    const inquiry = {
      id: nextId(db, 'inquiries'),
      name,
      email,
      phone: phone || '',
      destination: destination || '',
      travel_dates: travelDates || '',
      message: message || '',
      status: 'new',
      created_at: new Date().toISOString()
    };
    db.inquiries.push(inquiry);
    save(db);
    return inquiry;
  },

  getAllInquiries() {
    return load().inquiries;
  },

  updateInquiry(id, updates) {
    const db = load();
    const idx = db.inquiries.findIndex(i => i.id === id);
    if (idx === -1) return null;
    Object.assign(db.inquiries[idx], updates);
    save(db);
    return db.inquiries[idx];
  },

  // Testimonials
  createTestimonial(clientName, destination, rating, reviewText, featured) {
    const db = load();
    const t = {
      id: nextId(db, 'testimonials'),
      client_name: clientName,
      destination,
      rating: rating || 5,
      review_text: reviewText,
      featured: featured ? 1 : 0,
      created_at: new Date().toISOString()
    };
    db.testimonials.push(t);
    save(db);
    return t;
  },

  getAllTestimonials() {
    return load().testimonials;
  },

  getFeaturedTestimonials() {
    return load().testimonials.filter(t => t.featured);
  },

  updateTestimonial(id, updates) {
    const db = load();
    const idx = db.testimonials.findIndex(t => t.id === id);
    if (idx === -1) return null;
    Object.assign(db.testimonials[idx], updates);
    save(db);
    return db.testimonials[idx];
  },

  deleteTestimonial(id) {
    const db = load();
    db.testimonials = db.testimonials.filter(t => t.id !== id);
    save(db);
  }
};

module.exports = DB;
