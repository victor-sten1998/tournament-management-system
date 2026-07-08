const killPort = require('kill-port');
const { spawn } = require('child_process');

async function start() {
    console.log("-----------------------------------------");
    console.log("==> 🧹 Cleaning up stale ports 5000 & 5173...");
    try { await killPort(5000, 'tcp'); } catch(e) {}
    try { await killPort(5173, 'tcp'); } catch(e) {}
    console.log("==> ✔️ Ports 5000 and 5173 safely cleared.");
    console.log("==> 🚀 Starting Full Stack Application...");
    console.log("-----------------------------------------");

    const child = spawn(/^win/.test(process.platform) ? 'npm.cmd' : 'npm', ['run', 'dev'], {
        stdio: 'inherit',
        shell: true
    });

    child.on('close', (code) => {
        console.log(`Process exited with code ${code}`);
    });
}

start();
