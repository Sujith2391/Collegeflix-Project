// backend/seed.js
// Idempotent seed: clears the Memory collection and re-inserts sample data
// spread across 4 academic years (seasons) and several series (categories).
// Run with:  node seed.js   (from the backend folder)

require('dotenv').config();
const mongoose = require('mongoose');
const Memory = require('./models/Memory');

const SAMPLE_IMAGES = [
  'https://picsum.photos/seed/cf1/800/600',
  'https://picsum.photos/seed/cf2/800/600',
  'https://picsum.photos/seed/cf3/800/600',
  'https://picsum.photos/seed/cf4/800/600',
  'https://picsum.photos/seed/cf5/800/600',
  'https://picsum.photos/seed/cf6/800/600',
];
const SAMPLE_VIDEO = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

const seedData = [
  // --- Year 1 ---
  { title: 'Orientation Day', category: 'College', people: ['Alex', 'Sam'], academicYear: 1, episode: 1, description: 'First day on campus, totally lost but excited.' },
  { title: 'Hostel Room 204', category: 'Hostel', people: ['Jordan', 'Sam'], academicYear: 1, episode: 1, description: 'Our first hostel room.' },
  { title: 'Canteen Crew', category: 'Friends', people: ['Alex', 'Jordan', 'Sam'], academicYear: 1, episode: 1, description: 'Daily canteen hangs.' },

  // --- Year 2 ---
  { title: 'Fest Performance', category: 'Events', people: ['Alex'], academicYear: 2, episode: 1, description: 'Our band played at the cultural fest.' },
  { title: 'Goa Trip', category: 'Trips', people: ['Alex', 'Jordan', 'Sam', 'Mia'], academicYear: 2, episode: 1, description: 'The legendary Goa trip.' },
  { title: 'Library Nights', category: 'College', people: ['Mia', 'Sam'], academicYear: 2, episode: 2, description: 'Finals week grind.' },

  // --- Year 3 ---
  { title: 'Road Trip to Manali', category: 'Trips', people: ['Jordan', 'Mia'], academicYear: 3, episode: 1, description: 'Mountains and bad jokes.' },
  { title: 'Hostel Farewell', category: 'Hostel', people: ['Alex', 'Jordan', 'Sam', 'Mia'], academicYear: 3, episode: 2, description: 'Last night in the old hostel.' },
  { title: 'Project Demo Day', category: 'College', people: ['Alex', 'Mia'], academicYear: 3, episode: 3, description: 'We actually shipped it.' },

  // --- Year 4 ---
  { title: 'Convocation', category: 'Events', people: ['Alex', 'Jordan', 'Sam', 'Mia'], academicYear: 4, episode: 1, description: 'We made it.' },
  { title: 'Final Goodbye', category: 'Friends', people: ['Alex', 'Jordan', 'Sam', 'Mia'], academicYear: 4, episode: 2, description: 'Saying see you soon.' },
  { title: 'Alumni Meet', category: 'Trips', people: ['Sam', 'Mia'], academicYear: 4, episode: 2, description: 'Back where it started.' },
];

const buildDocs = () =>
  seedData.map((m, i) => ({
    ...m,
    tags: [m.category, ...m.people],
    mediaUrl: i % 4 === 0 ? SAMPLE_VIDEO : SAMPLE_IMAGES[i % SAMPLE_IMAGES.length],
    createdAt: new Date(2022 + (m.academicYear - 1), (i % 12), 15),
  }));

(async () => {
  if (!process.env.MONGO_URI) {
    console.error('❌ MONGO_URI is not set. Add it to backend/.env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    await Memory.deleteMany({});
    console.log('🧹 Cleared existing memories');

    await Memory.insertMany(buildDocs());
    console.log(`🌱 Seeded ${seedData.length} memories across 4 years`);

    await mongoose.disconnect();
    console.log('👋 Done');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
})();
