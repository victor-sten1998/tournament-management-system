import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

async function run() {
  try {
    // 1. Login as Spectator
    const specRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@nexus.com', password: 'password123' })
    });
    const specData = await specRes.json();
    if (!specRes.ok) throw new Error('Spectator login failed: ' + specData.message);
    console.log('✅ Spectator Login Successful. Token:', specData.token.substring(0, 10) + '...');

    // 2. Join Tournament
    // First get tournament ID
    const tRes = await fetch(`${BASE_URL}/tournaments?limit=10`);
    const tData = await tRes.json();
    const tournamentId = tData.tournaments[0]._id;

    const joinRes = await fetch(`${BASE_URL}/teams/join`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${specData.token}`
      },
      body: JSON.stringify({ tournamentId, teamName: 'Spectator FC' })
    });
    const joinData = await joinRes.json();
    if (!joinRes.ok) throw new Error('Join tournament failed: ' + joinData.message);
    console.log('✅ Joined Tournament successfully. Team ID:', joinData._id);

    // 3. Login as Organizer
    const orgRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'organizer@nexus.com', password: 'password123' })
    });
    const orgData = await orgRes.json();
    if (!orgRes.ok) throw new Error('Organizer login failed: ' + orgData.message);
    console.log('✅ Organizer Login Successful.');

    // 4. Approve Team
    const approveRes = await fetch(`${BASE_URL}/teams/${joinData._id}/approve`, {
      method: 'PUT',
      headers: { 
        'Authorization': `Bearer ${orgData.token}`
      }
    });
    const approveData = await approveRes.json();
    if (!approveRes.ok) throw new Error('Approve team failed: ' + approveData.message);
    console.log('✅ Manager Approval Successful. Team status:', approveData.team.status);

    console.log('ALL TESTS PASSED SUCCESSFULLY');
    process.exit(0);
  } catch (err) {
    console.error('❌ TEST FAILED:', err.message);
    process.exit(1);
  }
}

run();
