// Seed the database with initial data
const DB = require('./db');
const fs = require('fs');
const path = require('path');

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// Reset DB
const dbPath = path.join(dataDir, 'db.json');
if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);

console.log('🌱 Seeding database...');

// Create admin user
const admin = DB.createUser('misty@thecuratedcompass.net', 'compass2026', 'Misty McKay Burkhart', '484-904-9500', 'admin');
console.log(`  ✓ Admin: ${admin.email}`);

// Create demo client
const demo = DB.createUser('demo@example.com', 'demo2026', 'Jane Traveler', '555-123-4567', 'client');
console.log(`  ✓ Client: ${demo.email}`);

// Create testimonials
DB.createTestimonial(
  'Sarah & David K.',
  'Santorini, Greece',
  5,
  'Misty planned the most incredible honeymoon for us in Santorini. Every detail was perfect — from the cliffside suite with caldera views to the private sunset sailing tour. She even arranged a surprise anniversary dinner at a restaurant we never would have found on our own. This was truly a once-in-a-lifetime experience.',
  true
);

DB.createTestimonial(
  'The Reynolds Family',
  'Maui, Hawaii',
  5,
  'We had been planning a family trip to Hawaii for years and kept putting it off because the logistics felt overwhelming with three kids. Misty made it effortless. She found the perfect resort with a kids club, booked our snorkeling tours, and even arranged a private luau. The kids are still talking about it months later!',
  true
);

DB.createTestimonial(
  'Margaret T.',
  'African Safari, Kenya & Tanzania',
  5,
  'At 68, I finally checked off my lifelong dream of an African safari. Misty understood exactly what I needed — a luxury lodge experience with expert guides and comfortable transportation between parks. Watching the wildebeest migration from our private veranda was a moment I will carry with me forever. Thank you, Misty.',
  true
);

DB.createTestimonial(
  'Carlos & Elena M.',
  'Caribbean Cruise',
  5,
  'Misty booked us on the most amazing Caribbean cruise for our 25th anniversary. She secured a balcony suite upgrade and arranged private shore excursions at every port. Her insider knowledge of the cruise industry meant we had experiences most passengers never get. We are already planning our next trip with her!',
  true
);

console.log('  ✓ 4 testimonials created');

// Create sample trips for demo user
DB.createTrip(demo.id, 'Amalfi Coast, Italy', '2026-06-15', '2026-06-25', 2, 'planning', 'Anniversary trip — looking for boutique hotels and cooking classes');
DB.createTrip(demo.id, 'Alaska Inside Passage Cruise', '2026-08-01', '2026-08-10', 4, 'booked', 'Family trip — balcony cabin confirmed on Holland America');
DB.createTrip(demo.id, 'Bali & Komodo Islands', '2026-11-10', '2026-11-22', 2, 'inquiry', 'Interested in luxury eco-resorts and private boat tours');

console.log('  ✓ 3 sample trips created');

// Create a sample inquiry
DB.createInquiry('Robert Chen', 'robert@example.com', '555-987-6543', 'Galápagos Islands', 'March 2027', 'We are a group of 6 interested in a small-ship expedition cruise. Looking for expert naturalist guides and luxury accommodations.');

console.log('  ✓ 1 sample inquiry created');
console.log('\n✅ Database seeded successfully!');
console.log(`   DB location: ${dbPath}`);
