import mongoose from 'mongoose';
import User from './models/User.js';
import Tournament from './models/Tournament.js';

const seed = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/sports_tournament');
    
    await User.deleteMany({});
    await Tournament.deleteMany({});

    const usersToCreate = [
      { name: 'Super Admin User', email: 'admin@nexus.com', password: 'password123', role: 'Super Admin', emailVerified: true, isActive: true },
      { name: 'Organizer User', email: 'organizer@nexus.com', password: 'password123', role: 'Organizer', emailVerified: true, isActive: true },
      { name: 'Team Manager User', email: 'manager@nexus.com', password: 'password123', role: 'Team Manager', emailVerified: true, isActive: true },
      { name: 'Spectator User', email: 'user@nexus.com', password: 'password123', role: 'Spectator', emailVerified: true, isActive: true }
    ];

    const users = await User.insertMany(usersToCreate.map(u => new User(u)));
    // Wait! insertMany skips pre-save hooks. Let's do it one by one.
    await User.deleteMany({});
    const createdUsers = [];
    for (const u of usersToCreate) {
      const user = await User.create(u);
      createdUsers.push(user);
    }

    const organizer = createdUsers.find(u => u.role === 'Organizer');
    const tournament = await Tournament.create({
      name: 'Nexus Alpha Cup',
      slug: 'nexus-alpha-cup',
      sport: 'Football',
      format: 'Knockout',
      venue: 'Nexus Stadium',
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      maxTeams: 16,
      manager: organizer._id,
      status: 'Open',
      isApproved: true,
      visibility: 'Public',
      inviteCode: 'TEST1234',
      qrJoinCode: 'QR1234'
    });

    console.log('Seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seed();
