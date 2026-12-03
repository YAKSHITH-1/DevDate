const { io } = require('../app/node_modules/socket.io-client');
const jwt = require('../backend/node_modules/jsonwebtoken');
require('../backend/node_modules/dotenv').config({ path: './backend/.env' });

const SERVER_URL = 'http://localhost:5000';
const JWT_SECRET = process.env.JWT_SECRET;

const USER_A_ID = '6ab047ed00870000f42589b7'; // Victor Doom
const USER_B_ID = '6ab0495500870000f42589ba'; // Shrikar Joshi
const MATCH_ID = '6ab04d7600870000f42589c0';

const TOTAL_MESSAGES = 200;

const tokenA = jwt.sign({ userId: USER_A_ID, type: 'access' }, JWT_SECRET, { expiresIn: '1h' });
const tokenB = jwt.sign({ userId: USER_B_ID, type: 'access' }, JWT_SECRET, { expiresIn: '1h' });

function calculatePercentiles(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  const p50 = sorted[Math.floor(sorted.length * 0.50)];
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const max = sorted[sorted.length - 1];
  const min = sorted[0];
  const avg = sorted.reduce((sum, v) => sum + v, 0) / sorted.length;
  return { min, p50, p95, max, avg };
}

async function runBenchmark() {
  console.log(`[Socket.IO Benchmark] Connecting Client A and Client B to ${SERVER_URL} (Localhost test)...`);

  const clientA = io(SERVER_URL, {
    auth: { token: tokenA },
    transports: ['websocket'],
  });

  const clientB = io(SERVER_URL, {
    auth: { token: tokenB },
    transports: ['websocket'],
  });

  await Promise.all([
    new Promise((resolve, reject) => {
      clientA.on('connect', () => {
        console.log(`[Client A] Connected: ${clientA.id}`);
        resolve();
      });
      clientA.on('connect_error', reject);
    }),
    new Promise((resolve, reject) => {
      clientB.on('connect', () => {
        console.log(`[Client B] Connected: ${clientB.id}`);
        resolve();
      });
      clientB.on('connect_error', reject);
    }),
  ]);

  // Join conversation
  await new Promise((resolve) => {
    clientA.emit('join_conversation', { matchId: MATCH_ID }, (res) => {
      console.log('[Client A] Joined conversation:', res);
      resolve();
    });
  });

  await new Promise((resolve) => {
    clientB.emit('join_conversation', { matchId: MATCH_ID }, (res) => {
      console.log('[Client B] Joined conversation:', res);
      resolve();
    });
  });

  console.log(`\n[Socket.IO Benchmark] Starting transmission of ${TOTAL_MESSAGES} messages...`);

  const oneWayTimes = [];
  const roundTripTimes = [];

  // Map to track send timestamps by message sequence ID
  const pendingSends = new Map();

  // Client B listens for incoming messages
  clientB.on('new_message', (msg) => {
    const receiveHrTime = process.hrtime.bigint();
    try {
      const payload = JSON.parse(msg.message);
      if (payload && payload.seq !== undefined) {
        const sendNs = BigInt(payload.sendNs);
        const oneWayMs = Number(receiveHrTime - sendNs) / 1e6;
        oneWayTimes.push(oneWayMs);

        // Echo back to measure full application round-trip via typing or custom ack
        const tracker = pendingSends.get(payload.seq);
        if (tracker) {
          tracker.receivedAtB = receiveHrTime;
        }
      }
    } catch (e) {
      // Non-json or other messages
    }
  });

  for (let i = 1; i <= TOTAL_MESSAGES; i++) {
    const sendHrTime = process.hrtime.bigint();
    const payload = JSON.stringify({
      seq: i,
      sendNs: sendHrTime.toString(),
      text: `Benchmark test message #${i}`,
    });

    await new Promise((resolve) => {
      pendingSends.set(i, { sendNs: sendHrTime });

      clientA.emit('send_message', { matchId: MATCH_ID, message: payload }, (ack) => {
        const ackHrTime = process.hrtime.bigint();
        const rttMs = Number(ackHrTime - sendHrTime) / 1e6;
        roundTripTimes.push(rttMs);
        resolve();
      });
    });

    // Short pacing between messages to allow real I/O without socket saturation
    await new Promise((r) => setTimeout(r, 20));
  }

  // Allow trailing events to settle
  await new Promise((r) => setTimeout(r, 1000));

  clientA.disconnect();
  clientB.disconnect();

  console.log('\n======================================================');
  console.log('       SOCKET.IO LOCAL LATENCY BENCHMARK RESULTS      ');
  console.log('   (Localhost Test: 2 Clients, 200 Messages Sent)    ');
  console.log('======================================================');

  const oneWayStats = calculatePercentiles(oneWayTimes);
  const rttStats = calculatePercentiles(roundTripTimes);

  console.log(`\nTotal messages sent: ${TOTAL_MESSAGES}`);
  console.log(`One-way messages recorded at Client B: ${oneWayTimes.length}`);
  console.log(`Round-trip messages recorded at Client A: ${roundTripTimes.length}`);

  console.log('\n--- One-Way Latency (Client A -> Server -> Client B):');
  console.log(`  Min: ${oneWayStats.min.toFixed(2)} ms`);
  console.log(`  p50 (Median): ${oneWayStats.p50.toFixed(2)} ms`);
  console.log(`  p95: ${oneWayStats.p95.toFixed(2)} ms`);
  console.log(`  Max: ${oneWayStats.max.toFixed(2)} ms`);
  console.log(`  Avg: ${oneWayStats.avg.toFixed(2)} ms`);

  console.log('\n--- Round-Trip Latency (Client A -> Server Persist -> Client A Ack):');
  console.log(`  Min: ${rttStats.min.toFixed(2)} ms`);
  console.log(`  p50 (Median): ${rttStats.p50.toFixed(2)} ms`);
  console.log(`  p95: ${rttStats.p95.toFixed(2)} ms`);
  console.log(`  Max: ${rttStats.max.toFixed(2)} ms`);
  console.log(`  Avg: ${rttStats.avg.toFixed(2)} ms`);
  console.log('======================================================\n');
}

runBenchmark().catch((err) => {
  console.error('Benchmark failed:', err);
  process.exit(1);
});
