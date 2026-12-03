const { execSync } = require('child_process');
const jwt = require('../backend/node_modules/jsonwebtoken');
require('../backend/node_modules/dotenv').config({ path: './backend/.env' });

const JWT_SECRET = process.env.JWT_SECRET;
const USER_ID = '6ab047ed00870000f42589b7'; // Victor Doom
const token = jwt.sign({ userId: USER_ID, type: 'access' }, JWT_SECRET, { expiresIn: '2h' });

const ENDPOINTS = [
  {
    name: 'Project List (GET /api/projects)',
    url: 'http://localhost:5000/api/projects',
  },
  {
    name: 'Match Fetch (GET /api/matching)',
    url: 'http://localhost:5000/api/matching',
  },
  {
    name: 'Candidate Discovery (GET /api/discovery/developers)',
    url: 'http://localhost:5000/api/discovery/developers',
  },
];

function runAutocannon(endpoint, durationSec = 30, connections = 10) {
  console.log(`\n>>> Running Autocannon on ${endpoint.name} for ${durationSec}s with ${connections} connections...`);
  const cmd = `npx autocannon -c ${connections} -d ${durationSec} -H "Authorization=Bearer ${token}" --json ${endpoint.url}`;
  
  const rawOutput = execSync(cmd, { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
  const jsonStart = rawOutput.indexOf('{');
  if (jsonStart === -1) {
    throw new Error(`No JSON found in autocannon output:\n${rawOutput}`);
  }
  const jsonStr = rawOutput.slice(jsonStart);
  return JSON.parse(jsonStr);
}

async function main() {
  console.log('===============================================================');
  console.log('         REST API PERFORMANCE BENCHMARK (AUTOCANNON)           ');
  console.log('     3 Core Endpoints, 30s Each, 10 Concurrent Connections     ');
  console.log('===============================================================');

  const summary = [];

  for (const ep of ENDPOINTS) {
    try {
      const res = runAutocannon(ep, 30, 10);
      const avgLatency = res.latency.average;
      const p97_5Latency = res.latency.p97_5;
      const p99Latency = res.latency.p99;
      const p50Latency = res.latency.p50;
      const maxLatency = res.latency.max;
      const reqPerSec = res.requests.average;
      const totalRequests = res.requests.total;
      const non2xx = res.non2xx;
      const errors = res.errors;

      summary.push({
        endpoint: ep.name,
        reqPerSec: Number(reqPerSec.toFixed(2)),
        avgLatencyMs: Number(avgLatency.toFixed(2)),
        p50LatencyMs: Number(p50Latency.toFixed(2)),
        p95OrP97_5Ms: Number(p97_5Latency.toFixed(2)),
        p99LatencyMs: Number(p99Latency.toFixed(2)),
        maxLatencyMs: Number(maxLatency.toFixed(2)),
        totalRequests,
        non2xx,
        errors,
      });

      console.log(`[Result] ${ep.name}:`);
      console.log(`  Req/Sec: ${reqPerSec.toFixed(2)}`);
      console.log(`  Avg Latency: ${avgLatency.toFixed(2)} ms`);
      console.log(`  p50 Latency: ${p50Latency.toFixed(2)} ms`);
      console.log(`  p97.5 Latency: ${p97_5Latency.toFixed(2)} ms`);
      console.log(`  p99 Latency: ${p99Latency.toFixed(2)} ms`);
      console.log(`  Max Latency: ${maxLatency.toFixed(2)} ms`);
      console.log(`  Total Requests: ${totalRequests} (2xx: ${totalRequests - non2xx}, non-2xx: ${non2xx}, errors: ${errors})`);
    } catch (err) {
      console.error(`Failed benchmarking ${ep.name}:`, err);
    }
  }

  console.log('\n===============================================================');
  console.log('                     FINAL REST API SUMMARY                    ');
  console.log('===============================================================');
  console.table(summary);
  console.log('===============================================================\n');
}

main().catch(console.error);
