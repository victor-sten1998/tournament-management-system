import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';

import User from '../models/User.js';
import Tournament from '../models/Tournament.js';
import Team from '../models/Team.js';
import Player from '../models/Player.js';
import Match from '../models/Match.js';
import Standings from '../models/Standings.js';
import Notification from '../models/Notification.js';
import Ticket from '../models/Ticket.js';
import Payment from '../models/Payment.js';
import MediaAsset from '../models/MediaAsset.js';
import Certificate from '../models/Certificate.js';
import Expense from '../models/Expense.js';
import Sponsorship from '../models/Sponsorship.js';
import PrizePayout from '../models/PrizePayout.js';
import ChatMessage from '../models/ChatMessage.js';

dotenv.config();
await connectDB();

const importData = async () => {
  try {
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany(),
      Tournament.deleteMany(),
      Team.deleteMany(),
      Player.deleteMany(),
      Match.deleteMany(),
      Standings.deleteMany(),
      Notification.deleteMany(),
      Ticket.deleteMany(),
      Payment.deleteMany(),
      MediaAsset.deleteMany(),
      Certificate.deleteMany(),
      Expense.deleteMany(),
      Sponsorship.deleteMany(),
      PrizePayout.deleteMany(),
      ChatMessage.deleteMany(),
    ]);

    console.log('👤 Creating users...');
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash('password123', salt);

    const users = await User.insertMany([
      { name: 'Super Admin', email: 'admin@nexus.sports', password: hashed, role: 'Super Admin', organization: 'NEXUS.SPORTS HQ', phone: '+1-555-0001', isActive: true, emailVerified: true, profileCompleted: true, profileCompletionStep: 3 },
      { name: 'Alex Organizer', email: 'organizer@nexus.sports', password: hashed, role: 'Organizer', organization: 'Elite Sports Agency', phone: '+1-555-0002', isActive: true, emailVerified: true, profileCompleted: true, profileCompletionStep: 3 },
      { name: 'Sarah Coach', email: 'coach@nexus.sports', password: hashed, role: 'Coach', organization: 'Champions FC', phone: '+1-555-0003', isActive: true, emailVerified: true, profileCompleted: true, profileCompletionStep: 3 },
      { name: 'John Team Manager', email: 'manager@nexus.sports', password: hashed, role: 'Manager', organization: 'Sports Academy', phone: '+1-555-0004', isActive: true, emailVerified: true, profileCompleted: true, profileCompletionStep: 3 },
      { name: 'Mike Player', email: 'player@nexus.sports', password: hashed, role: 'Player', organization: 'Rising Stars', phone: '+1-555-0005', isActive: true, emailVerified: true, profileCompleted: true, profileCompletionStep: 3 },
      { name: 'Rachel Referee', email: 'referee@nexus.sports', password: hashed, role: 'Referee', organization: 'Pro Ref Guild', phone: '+1-555-0006', isActive: true, emailVerified: true, profileCompleted: true, profileCompletionStep: 3 },
      { name: 'Sam Spectator', email: 'spectator@nexus.sports', password: hashed, role: 'Spectator', organization: 'Fan Club', phone: '+1-555-0007', isActive: true, emailVerified: true, profileCompleted: true, profileCompletionStep: 3 },
    ]);

    const [admin, organizer, coach, teamManager, playerUser, refereeUser, spectatorUser] = users;
    console.log('✅ Users created:', users.length);

    console.log('🏆 Creating tournaments...');
    const tournamentData = [
      {
        name: 'Premier Football League 2026',
        slug: 'premier-football-league-2026',
        sport: 'Football',
        format: 'League',
        venue: 'Wembley Stadium, London',
        startDate: new Date('2026-05-01'),
        endDate: new Date('2026-06-30'),
        registrationDeadline: new Date('2026-04-20'),
        rules: 'FIFA standard rules apply. 90 minutes per match + injury time. 3 points for win, 1 for draw.',
        entryFee: 2000,
        prizePool: 500000,
        maxTeams: 16,
        banner: '',
        status: 'Active',
        manager: organizer._id,
        isApproved: true,
        approvedBy: admin._id,
        description: 'The most prestigious football tournament of 2026 featuring top clubs from around the world.',
      },
      {
        name: 'IPL Cricket Championship T20',
        slug: 'ipl-cricket-championship-t20',
        sport: 'Cricket',
        format: 'Group Stage + Knockout',
        venue: "Lord's Cricket Ground, London",
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-08-15'),
        registrationDeadline: new Date('2026-06-15'),
        rules: 'ICC T20 rules. 20 overs per side. Power play rules apply.',
        entryFee: 1500,
        prizePool: 300000,
        maxTeams: 8,
        banner: '',
        status: 'Open',
        manager: organizer._id,
        isApproved: true,
        approvedBy: admin._id,
        description: 'T20 cricket tournament following ICC regulations with top international clubs.',
      },
      {
        name: 'Global Esports Masters 2026',
        slug: 'global-esports-masters-2026',
        sport: 'Esports',
        format: 'Double Elimination',
        venue: 'Online — Battlenet Arena',
        startDate: new Date('2026-06-01'),
        endDate: new Date('2026-06-15'),
        registrationDeadline: new Date('2026-05-25'),
        rules: 'Counter Strike 2 competitive format. Best of 3 maps. Anti-cheat required.',
        entryFee: 500,
        prizePool: 100000,
        maxTeams: 32,
        banner: '',
        status: 'Open',
        manager: organizer._id,
        isApproved: true,
        approvedBy: admin._id,
        description: 'The most competitive CS2 tournament with teams from 20+ countries.',
      },
      {
        name: 'NBA Pro Basketball Cup',
        slug: 'nba-pro-basketball-cup',
        sport: 'Basketball',
        format: 'Knockout',
        venue: 'Madison Square Garden, New York',
        startDate: new Date('2026-09-01'),
        endDate: new Date('2026-09-20'),
        registrationDeadline: new Date('2026-08-20'),
        rules: 'FIBA regulations. 4 quarters of 12 minutes each.',
        entryFee: 1000,
        prizePool: 200000,
        maxTeams: 8,
        banner: '',
        status: 'Open',
        manager: organizer._id,
        isApproved: true,
        approvedBy: admin._id,
        description: 'Elite basketball tournament with knockout format.',
      },
      {
        name: 'Wimbledon Tennis Open',
        slug: 'wimbledon-tennis-open',
        sport: 'Tennis',
        format: 'Knockout',
        venue: 'All England Club, Wimbledon',
        startDate: new Date('2026-10-01'),
        endDate: new Date('2026-10-14'),
        registrationDeadline: new Date('2026-09-15'),
        rules: 'ATP rules. Best of 3 sets. Tie-break at 6-6.',
        entryFee: 750,
        prizePool: 80000,
        maxTeams: 16,
        banner: '',
        status: 'Draft',
        manager: organizer._id,
        isApproved: false,
        description: 'Grand slam level tennis tournament on grass courts.',
      },
    ];
    const tournaments = await Tournament.insertMany(tournamentData);
    console.log('✅ Tournaments created:', tournaments.length);

    console.log('⚽ Creating teams...');
    const footballTeamNames = [
      'Real Madrid', 'Barcelona', 'Manchester United', 'Liverpool',
      'Bayern Munich', 'Paris Saint-Germain', 'Juventus', 'Ajax',
      'Chelsea', 'Manchester City', 'Inter Milan', 'AC Milan',
      'Arsenal', 'Tottenham', 'Atletico Madrid', 'Dortmund',
    ];
    const cricketTeamNames = ['Mumbai Indians', 'Chennai Super Kings', 'Royal Challengers', 'Kolkata Knights', 'Delhi Capitals', 'Punjab Kings', 'Rajasthan Royals', 'Sunrisers'];
    const esportsTeamNames = ['Team Liquid', 'NAVI', 'FaZe Clan', 'Astralis', 'Vitality', 'G2 Esports', 'NIP', 'Cloud9',
      'ENCE', 'Heroic', 'mousesports', 'BIG', 'OG', 'Complexity', 'EG', 'Virtus.pro',
      'Spirit', 'MOUZ', 'Falcons', 'FURIA', 'paiN', 'MIBR', 'Imperial', 'RED Canids',
      '9z Team', 'Fluxo', 'Aurora', 'Eternal Fire', 'SAW', 'Apeks', 'TheMongolz', 'Lynn Vision'
    ];
    const basketballTeamNames = ['LA Lakers', 'Boston Celtics', 'Golden State', 'Miami Heat', 'Chicago Bulls', 'Dallas Mavericks', 'Milwaukee Bucks', 'Phoenix Suns'];

    const teamsToInsert = [];
    const footballColors = ['#c8102e', '#004d98', '#da291c', '#c8102e', '#dc052d', '#003f8f', '#000000', '#c0392b', '#034694', '#6cabdd', '#010e80', '#ac3529', '#ef0107', '#132257', '#cf2228', '#fde100'];

    // Football teams (tournament 0) — all approved
    for (let i = 0; i < 16; i++) {
      teamsToInsert.push({
        name: footballTeamNames[i],
        tournament: tournaments[0]._id,
        manager: i < 8 ? teamManager._id : coach._id,
        status: 'Approved',
        color: footballColors[i] || '#06b6d4',
        homeCity: 'Various',
      });
    }

    // Cricket teams (tournament 1) — all approved
    for (let i = 0; i < 8; i++) {
      teamsToInsert.push({
        name: cricketTeamNames[i],
        tournament: tournaments[1]._id,
        manager: teamManager._id,
        status: 'Approved',
        color: ['#004ba0', '#f6a821', '#ec1c24', '#3a225d', '#17428b', '#c41230', '#254aa5', '#f7a21b'][i],
        homeCity: 'Various',
      });
    }

    // Esports teams (tournament 2) — 16 approved, 8 pending
    for (let i = 0; i < 32; i++) {
      teamsToInsert.push({
        name: esportsTeamNames[i],
        tournament: tournaments[2]._id,
        manager: coach._id,
        status: i < 24 ? 'Approved' : 'Pending',
        color: ['#21a453', '#f5a524', '#ff4655', '#0098d4', '#009ac7', '#0c3b6e'][i % 6],
        homeCity: 'Online',
      });
    }

    // Basketball teams (tournament 3) — 6 approved, 2 pending
    for (let i = 0; i < 8; i++) {
      teamsToInsert.push({
        name: basketballTeamNames[i],
        tournament: tournaments[3]._id,
        manager: teamManager._id,
        status: i < 6 ? 'Approved' : 'Pending',
        color: ['#552583', '#007a33', '#1d428a', '#98002e', '#ce1141', '#00538c', '#00471b', '#e56020'][i],
        homeCity: 'USA',
      });
    }

    const teams = await Team.insertMany(teamsToInsert);
    console.log('✅ Teams created:', teams.length);

    console.log('🏃 Creating players...');
    const fnames = ['James', 'Alex', 'Carlos', 'David', 'Marco', 'Lucas', 'Ryan', 'Tyler', 'Chris', 'Jordan', 'Kevin', 'Marcus', 'Jake', 'Ethan', 'Noah'];
    const lnames = ['Smith', 'Johnson', 'Garcia', 'Williams', 'Brown', 'Jones', 'Davis', 'Miller', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White'];
    const positions = ['Forward', 'Midfielder', 'Defender', 'Goalkeeper', 'Winger', 'Striker'];

    const playersToInsert = [];
    let pIdx = 0;
    const footballTeams = teams.slice(0, 16);

    for (const team of footballTeams) {
      for (let j = 0; j < 11; j++) {
        const fn = fnames[pIdx % fnames.length];
        const ln = lnames[Math.floor(pIdx / fnames.length) % lnames.length];
        playersToInsert.push({
          name: `${fn} ${ln}`,
          team: team._id,
          age: 18 + Math.floor(Math.random() * 17),
          nationality: ['England', 'Spain', 'Brazil', 'France', 'Germany', 'Argentina'][pIdx % 6],
          position: j === 0 ? 'Goalkeeper' : positions[j % positions.length],
          role: j === 0 ? 'Goalkeeper' : positions[j % positions.length],
          jerseyNumber: j + 1,
          injuryStatus: Math.random() > 0.9 ? 'Injured' : 'Fit',
          isCaptain: j === 0,
          ratingScore: parseFloat((6.5 + Math.random() * 3).toFixed(1)),
          stats: {
            goals: Math.floor(Math.random() * 20),
            assists: Math.floor(Math.random() * 12),
            matchesPlayed: Math.floor(Math.random() * 25) + 5,
            cards: Math.floor(Math.random() * 5),
          },
        });
        pIdx++;
      }
    }

    // Cricket players for cricket teams (teams 16-23)
    const cricketTeams = teams.slice(16, 24);
    const cricketPositions = ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper', 'Opening Batsman'];
    pIdx = 0;
    for (const team of cricketTeams) {
      for (let j = 0; j < 11; j++) {
        const fn = fnames[pIdx % fnames.length];
        const ln = lnames[(pIdx + 5) % lnames.length];
        playersToInsert.push({
          name: `${fn} ${ln}`,
          team: team._id,
          age: 20 + Math.floor(Math.random() * 15),
          nationality: ['India', 'Australia', 'England', 'Pakistan', 'West Indies', 'New Zealand'][pIdx % 6],
          position: cricketPositions[j % cricketPositions.length],
          role: cricketPositions[j % cricketPositions.length],
          jerseyNumber: j + 1,
          isCaptain: j === 0,
          ratingScore: parseFloat((7 + Math.random() * 2.5).toFixed(1)),
          stats: {
            runs: Math.floor(Math.random() * 800) + 100,
            wickets: Math.floor(Math.random() * 30),
            matchesPlayed: Math.floor(Math.random() * 20) + 5,
          },
        });
        pIdx++;
      }
    }

    await Player.insertMany(playersToInsert);
    console.log('✅ Players created:', playersToInsert.length);

    console.log('⚽ Creating match fixtures...');
    const matchesToInsert = [];
    const footTeamApproved = teams.slice(0, 16);
    const completedStatuses = ['Completed', 'Completed', 'Completed', 'Completed', 'Completed', 'Ongoing', 'Scheduled'];

    // Football matches — Round Robin sample (20 matches)
    for (let i = 0; i < 10; i++) {
      const tA = footTeamApproved[i * 2 % 16];
      const tB = footTeamApproved[(i * 2 + 1) % 16];
      const scoreA = Math.floor(Math.random() * 5);
      const scoreB = Math.floor(Math.random() * 5);
      const status = i < 8 ? 'Completed' : (i === 8 ? 'Ongoing' : 'Scheduled');
      matchesToInsert.push({
        tournament: tournaments[0]._id,
        teamA: tA._id,
        teamB: tB._id,
        scoreA: status === 'Scheduled' ? 0 : scoreA,
        scoreB: status === 'Scheduled' ? 0 : scoreB,
        status,
        startTime: new Date(Date.now() + (i - 5) * 24 * 3600000),
        venue: 'Wembley Stadium',
        round: 'Matchday ' + (i + 1),
        matchNumber: i + 1,
        winner: status === 'Completed' ? (scoreA > scoreB ? tA._id : scoreB > scoreA ? tB._id : undefined) : undefined,
        summary: status === 'Completed' ? `A thrilling match. ${tA.name} played well.` : '',
      });
    }

    // Cricket matches
    const crickTeams = teams.slice(16, 24);
    for (let i = 0; i < 6; i++) {
      const tA = crickTeams[i % 8];
      const tB = crickTeams[(i + 1) % 8];
      const runsA = Math.floor(Math.random() * 100) + 120;
      const runsB = Math.floor(Math.random() * 100) + 100;
      matchesToInsert.push({
        tournament: tournaments[1]._id,
        teamA: tA._id,
        teamB: tB._id,
        scoreA: runsA,
        scoreB: runsB,
        status: i < 4 ? 'Completed' : 'Scheduled',
        startTime: new Date(Date.now() + (i + 5) * 24 * 3600000),
        venue: "Lord's Cricket Ground",
        round: 'Group Stage',
        matchNumber: i + 1,
        extendedScores: {
          runsA, wicketsA: Math.floor(Math.random() * 8) + 2, oversA: 20,
          runsB, wicketsB: Math.floor(Math.random() * 10), oversB: 20,
        },
        winner: i < 4 ? (runsA > runsB ? tA._id : tB._id) : undefined,
      });
    }

    // Basketball matches
    const bballTeams = teams.slice(24 + 32, 24 + 32 + 8);
    for (let i = 0; i < 4; i++) {
      const tA = bballTeams[i * 2];
      const tB = bballTeams[i * 2 + 1];
      if (tA && tB) {
        matchesToInsert.push({
          tournament: tournaments[3]._id,
          teamA: tA._id,
          teamB: tB._id,
          scoreA: Math.floor(Math.random() * 40) + 80,
          scoreB: Math.floor(Math.random() * 40) + 80,
          status: 'Scheduled',
          startTime: new Date(Date.now() + (i + 10) * 24 * 3600000),
          venue: 'Madison Square Garden',
          round: 'Quarter Final',
          matchNumber: i + 1,
        });
      }
    }

    const insertedMatches = await Match.insertMany(matchesToInsert);
    console.log('✅ Matches created:', insertedMatches.length);

    console.log('📊 Creating standings...');
    const standingsToInsert = [];
    for (const team of footTeamApproved) {
      const won = Math.floor(Math.random() * 8);
      const drawn = Math.floor(Math.random() * 4);
      const lost = Math.floor(Math.random() * 5);
      const gf = Math.floor(Math.random() * 25) + 5;
      const ga = Math.floor(Math.random() * 20);
      standingsToInsert.push({
        tournament: tournaments[0]._id,
        team: team._id,
        played: won + drawn + lost,
        won, drawn, lost,
        goalsFor: gf,
        goalsAgainst: ga,
        goalDifference: gf - ga,
        points: won * 3 + drawn,
      });
    }
    for (const team of crickTeams) {
      const won = Math.floor(Math.random() * 5);
      const lost = Math.floor(Math.random() * 3);
      standingsToInsert.push({
        tournament: tournaments[1]._id,
        team: team._id,
        played: won + lost,
        won, drawn: 0, lost,
        goalsFor: 0, goalsAgainst: 0,
        goalDifference: 0,
        points: won * 2,
        nrr: parseFloat((Math.random() * 2 - 0.5).toFixed(3)),
      });
    }
    await Standings.insertMany(standingsToInsert);
    console.log('✅ Standings created:', standingsToInsert.length);

    console.log('🔔 Creating notifications...');
    await Notification.insertMany([
      { user: organizer._id, title: 'Tournament Approved', message: 'Premier Football League 2026 has been approved by Admin.', type: 'tournament_approved', isRead: false },
      { user: coach._id, title: 'Team Accepted', message: 'Real Madrid has been approved in Premier Football League 2026.', type: 'team_accepted', isRead: false },
      { user: playerUser._id, title: 'Match Scheduled', message: 'Your next match is in 2 days. Prepare well!', type: 'match_scheduled', isRead: false },
      { user: admin._id, title: 'New Tournament Request', message: 'Wimbledon Tennis Open is pending your approval.', type: 'general', isRead: false },
      { user: organizer._id, title: 'Result Published', message: 'Match results for Matchday 1 have been published.', type: 'result_published', isRead: true },
      { user: refereeUser._id, title: 'Referee Assignment', message: 'You have been assigned to two upcoming matches.', type: 'match_scheduled', isRead: false },
      { user: spectatorUser._id, title: 'Ticket Reminder', message: 'Your spectator pass is active for this weekend.', type: 'general', isRead: false },
    ]);

    console.log('💳 Creating finance records...');
    await Payment.insertMany([
      { user: teamManager._id, team: teams[0]._id, tournament: tournaments[0]._id, amount: 2000, status: 'Completed', paymentMethod: 'Card', transactionId: 'TRX-1001' },
      { user: coach._id, team: teams[1]._id, tournament: tournaments[0]._id, amount: 2000, status: 'Completed', paymentMethod: 'Bank Transfer', transactionId: 'TRX-1002' },
      { user: spectatorUser._id, tournament: tournaments[0]._id, amount: 80, status: 'Pending', paymentMethod: 'Card', transactionId: 'TRX-1003' },
    ]);
    await Sponsorship.insertMany([
      { tournament: tournaments[0]._id, sponsorName: 'Apex Sportswear', amount: 50000, packageType: 'Title' },
      { tournament: tournaments[2]._id, sponsorName: 'ByteCore', amount: 20000, packageType: 'Partner' },
    ]);
    await Expense.insertMany([
      { tournament: tournaments[0]._id, title: 'Venue rental', amount: 12000, category: 'Venue', createdBy: organizer._id },
      { tournament: tournaments[0]._id, title: 'Broadcast setup', amount: 6000, category: 'Operations', createdBy: organizer._id },
    ]);
    await PrizePayout.insertMany([
      { tournament: tournaments[0]._id, team: teams[0]._id, title: 'Champion Prize', amount: 30000, status: 'Pending' },
      { tournament: tournaments[0]._id, team: teams[1]._id, title: 'Runner-up Prize', amount: 15000, status: 'Pending' },
    ]);

    console.log('🎟️ Creating tickets & media...');
    await Ticket.insertMany([
      { tournament: tournaments[0]._id, user: spectatorUser._id, category: 'General', price: 25, qrCode: 'QR-TK-1', passNumber: 'PASS-0001' },
      { tournament: tournaments[0]._id, user: playerUser._id, category: 'VIP', price: 80, qrCode: 'QR-TK-2', passNumber: 'PASS-0002', status: 'CheckedIn', checkedInAt: new Date() },
    ]);
    await MediaAsset.insertMany([
      { tournament: tournaments[0]._id, match: insertedMatches[0]._id, uploadedBy: organizer._id, title: 'Kickoff Moment', mediaType: 'Photo', url: 'https://picsum.photos/800/450?1', featured: true },
      { tournament: tournaments[2]._id, match: insertedMatches[10]?._id, uploadedBy: organizer._id, title: 'Epic Clutch', mediaType: 'Video', url: 'https://example.com/highlight-clip.mp4' },
      { tournament: tournaments[0]._id, uploadedBy: organizer._id, title: 'Grand Final Poster', mediaType: 'Poster', url: 'https://picsum.photos/1080/1080?poster', featured: true },
    ]);
    await Certificate.insertMany([
      { tournament: tournaments[0]._id, user: playerUser._id, type: 'Participation', issuedBy: organizer._id, verificationCode: 'CERT-PART-001' },
      { tournament: tournaments[0]._id, user: coach._id, type: 'Coach', issuedBy: organizer._id, verificationCode: 'CERT-COACH-001' },
      { tournament: tournaments[0]._id, user: refereeUser._id, type: 'Referee', issuedBy: organizer._id, verificationCode: 'CERT-REF-001' },
    ]);
    await ChatMessage.insertMany([
      { sender: organizer._id, recipient: teamManager._id, messageType: 'direct', content: 'Welcome to the league. Please confirm roster by tomorrow.' },
      { sender: teamManager._id, recipient: organizer._id, messageType: 'direct', content: 'Roster upload in progress. Will submit before deadline.' },
      { sender: organizer._id, tournament: tournaments[0]._id, messageType: 'tournament_board', content: 'Opening ceremony starts at 9:00 AM sharp.' },
    ]);

    console.log('\n✨ NEXUS.SPORTS database seeded successfully!\n');
    console.log('🔑 Login credentials (password: password123)');
    console.log('   admin@nexus.sports      → Super Admin');
    console.log('   organizer@nexus.sports  → Organizer');
    console.log('   manager@nexus.sports    → Team Manager');
    console.log('   coach@nexus.sports      → Coach');
    console.log('   player@nexus.sports     → Player');
    console.log('   referee@nexus.sports    → Referee');
    console.log('   spectator@nexus.sports  → Spectator\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeder error:', error.message);
    console.error(error);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Promise.all([
      User.deleteMany(),
      Tournament.deleteMany(),
      Team.deleteMany(),
      Player.deleteMany(),
      Match.deleteMany(),
      Standings.deleteMany(),
      Notification.deleteMany(),
      Ticket.deleteMany(),
      Payment.deleteMany(),
      MediaAsset.deleteMany(),
      Certificate.deleteMany(),
      Expense.deleteMany(),
      Sponsorship.deleteMany(),
      PrizePayout.deleteMany(),
      ChatMessage.deleteMany(),
    ]);
    console.log('💥 All data destroyed!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
