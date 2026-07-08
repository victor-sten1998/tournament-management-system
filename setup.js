const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('--- ENTERING AUTOMATED SETUP PHASE ---');

// 1. Handle Environment variable cloning
const backendEnvPath = path.join(__dirname, 'backend', '.env');
const backendEnvExamplePath = path.join(__dirname, 'backend', '.env.example');

if (!fs.existsSync(backendEnvPath)) {
  if (fs.existsSync(backendEnvExamplePath)) {
    fs.copyFileSync(backendEnvExamplePath, backendEnvPath);
    console.log('✅ Created backend/.env from .env.example');
  } else {
    console.warn('⚠️ No backend/.env.example found. Creating default backend/.env');
    fs.writeFileSync(backendEnvPath, `PORT=5000\nMONGO_URI=mongodb://127.0.0.1:27017/sports_tournament\nJWT_SECRET=defaultSecretKeyForDevelopmentOnly\nCLIENT_URL=http://localhost:5173\nNODE_ENV=development\n`);
  }
} else {
  console.log('✅ Base backend/.env already exists');
}

// 2. Install dependencies sequentially
try {
  console.log('\nInstalling root dependencies (concurrently)...');
  execSync('npm install', { stdio: 'inherit' });

  console.log('\nInstalling backend dependencies...');
  execSync('npm run install:backend', { stdio: 'inherit' });

  console.log('\nInstalling frontend dependencies...');
  execSync('npm run install:frontend', { stdio: 'inherit' });

  console.log('\n✅ Setup Complete! You can now start the application with: npm run dev');
} catch (error) {
  console.error('❌ Setup failed during dependency installation:', error.message);
  process.exit(1);
}
