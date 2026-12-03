const mongoose = require('../backend/node_modules/mongoose');
require('../backend/node_modules/dotenv').config({ path: './backend/.env' });

const MONGO_URI = process.env.MONGO_URI;

const SKILL_POOL = [
  'React', 'Node.js', 'TypeScript', 'JavaScript', 'Python',
  'MongoDB', 'PostgreSQL', 'Docker', 'AWS', 'GraphQL',
  'React Native', 'Go', 'Rust', 'Redis', 'Kubernetes',
  'TailwindCSS', 'Next.js', 'Express', 'Vue.js', 'Flutter'
];

const ROLES = ['Frontend', 'Backend', 'Full Stack', 'DevOps', 'Mobile', 'Data Engineer'];
const AVAILABILITY = ['Full-time', 'Part-time', 'Weekends', 'Freelance'];

async function runBenchmark() {
  console.log('Connecting to MongoDB Atlas...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB.');

  const db = mongoose.connection.db;
  const usersColl = db.collection('users');
  const projectsColl = db.collection('projects');

  // Check existing counts
  const initialUserCount = await usersColl.countDocuments();
  const initialProjectCount = await projectsColl.countDocuments();
  console.log(`Initial DB state: ${initialUserCount} users, ${initialProjectCount} projects.`);

  console.log('\n--- Step 1: Seeding 1,000 Fake Users ---');
  const fakeUsers = [];
  const now = new Date();

  for (let i = 1; i <= 1000; i++) {
    // Pick 3-6 random skills
    const numSkills = 3 + (i % 4);
    const userSkills = [];
    for (let s = 0; s < numSkills; s++) {
      const skill = SKILL_POOL[(i * 7 + s * 3) % SKILL_POOL.length];
      if (!userSkills.includes(skill)) userSkills.push(skill);
    }

    fakeUsers.push({
      name: `Benchmark Dev ${i}`,
      email: `bench_user_${i}_${Date.now()}@devdate.test`,
      passwordHash: '$2b$10$benchmarkingdummyhashnotrealforlogin1234567890',
      isVerified: true,
      bio: `Benchmark developer ${i} specialized in ${userSkills.join(', ')}.`,
      introduction: `Hello from benchmark dev ${i}`,
      role: ROLES[i % ROLES.length],
      preferredRole: ROLES[(i + 1) % ROLES.length],
      experience: (i % 10) + 1,
      availability: AVAILABILITY[i % AVAILABILITY.length],
      skills: userSkills,
      interests: ['Open Source', 'Microservices', 'Web3'],
      isBenchmark: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  const userInsertResult = await usersColl.insertMany(fakeUsers);
  const insertedUserIds = Object.values(userInsertResult.insertedIds);
  console.log(`Seeded ${insertedUserIds.length} benchmark users.`);

  console.log('\n--- Step 2: Seeding 200 Fake Projects ---');
  const fakeProjects = [];
  for (let p = 1; p <= 200; p++) {
    const ownerId = insertedUserIds[p % insertedUserIds.length];
    const numReqSkills = 2 + (p % 3);
    const reqSkills = [];
    for (let s = 0; s < numReqSkills; s++) {
      const sk = SKILL_POOL[(p * 5 + s * 2) % SKILL_POOL.length];
      if (!reqSkills.includes(sk)) reqSkills.push(sk);
    }

    fakeProjects.push({
      title: `Benchmark Project ${p}`,
      description: `Scalable benchmark test project #${p} utilizing ${reqSkills.join(', ')}.`,
      owner: ownerId,
      requiredSkills: reqSkills,
      requiredRoles: [ROLES[p % ROLES.length]],
      category: p % 2 === 0 ? 'Web Development' : 'Mobile Application',
      status: 'OPEN',
      teamSize: { min: 2, max: 6 },
      members: [ownerId],
      isBenchmark: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  const projectInsertResult = await projectsColl.insertMany(fakeProjects);
  const insertedProjectIds = Object.values(projectInsertResult.insertedIds);
  console.log(`Seeded ${insertedProjectIds.length} benchmark projects.`);

  const seededTotalUsers = await usersColl.countDocuments();
  const seededTotalProjects = await projectsColl.countDocuments();
  console.log(`Current DB state: ${seededTotalUsers} users, ${seededTotalProjects} projects.`);

  console.log('\n--- Step 3: Benchmarking Skill-Based Matching Queries ---');

  // Query 1: Single Skill Match ("React")
  const start1 = process.hrtime.bigint();
  const reactRegex = new RegExp('^React$', 'i');
  const reactMatches = await usersColl.find({
    skills: { $in: [reactRegex] }
  })
  .project({ name: 1, skills: 1, role: 1, preferredRole: 1, availability: 1, experience: 1 })
  .sort({ createdAt: -1 })
  .limit(50)
  .toArray();
  const end1 = process.hrtime.bigint();
  const time1Ms = Number(end1 - start1) / 1e6;
  const count1 = await usersColl.countDocuments({ skills: { $in: [reactRegex] } });

  console.log(`[Query 1: Single Skill 'React']`);
  console.log(`  Execution Time: ${time1Ms.toFixed(2)} ms`);
  console.log(`  Total Matching Candidates: ${count1}`);
  console.log(`  Returned Candidates in page: ${reactMatches.length}`);

  // Query 2: Multi-Skill Match ("React, Node.js, TypeScript")
  const start2 = process.hrtime.bigint();
  const multiRegexes = ['React', 'Node.js', 'TypeScript'].map(s => new RegExp(`^${s}$`, 'i'));
  const multiMatches = await usersColl.find({
    skills: { $in: multiRegexes }
  })
  .project({ name: 1, skills: 1, role: 1, preferredRole: 1, availability: 1, experience: 1 })
  .sort({ createdAt: -1 })
  .limit(50)
  .toArray();
  const end2 = process.hrtime.bigint();
  const time2Ms = Number(end2 - start2) / 1e6;
  const count2 = await usersColl.countDocuments({ skills: { $in: multiRegexes } });

  console.log(`\n[Query 2: Multi-Skill 'React, Node.js, TypeScript']`);
  console.log(`  Execution Time: ${time2Ms.toFixed(2)} ms`);
  console.log(`  Total Matching Candidates: ${count2}`);
  console.log(`  Returned Candidates in page: ${multiMatches.length}`);

  // Query 3: Full Discovery Engine Pipeline (Project Exclusions + Skill Match)
  const sampleProjectId = insertedProjectIds[0];
  const sampleProject = await projectsColl.findOne({ _id: sampleProjectId });
  const start3 = process.hrtime.bigint();

  const excludedIds = [sampleProject.owner, ...(sampleProject.members || [])];
  const reqSkillRegexes = sampleProject.requiredSkills.map(s => new RegExp(`^${s}$`, 'i'));

  const pipelineMatches = await usersColl.find({
    _id: { $nin: excludedIds },
    skills: { $in: reqSkillRegexes }
  })
  .project({ name: 1, skills: 1, role: 1, preferredRole: 1, availability: 1, experience: 1 })
  .sort({ createdAt: -1 })
  .limit(50)
  .toArray();
  const end3 = process.hrtime.bigint();
  const time3Ms = Number(end3 - start3) / 1e6;
  const count3 = await usersColl.countDocuments({
    _id: { $nin: excludedIds },
    skills: { $in: reqSkillRegexes }
  });

  console.log(`\n[Query 3: Project-Context Matching (Project: ${sampleProject.title})]`);
  console.log(`  Required Skills: ${sampleProject.requiredSkills.join(', ')}`);
  console.log(`  Execution Time: ${time3Ms.toFixed(2)} ms`);
  console.log(`  Total Matching Candidates: ${count3}`);
  console.log(`  Returned Candidates in page: ${pipelineMatches.length}`);

  console.log('\n--- Step 4: Cleaning Up Benchmark Data ---');
  const deleteUsers = await usersColl.deleteMany({ isBenchmark: true });
  const deleteProjects = await projectsColl.deleteMany({ isBenchmark: true });
  console.log(`Deleted ${deleteUsers.deletedCount} benchmark users.`);
  console.log(`Deleted ${deleteProjects.deletedCount} benchmark projects.`);

  const finalUserCount = await usersColl.countDocuments();
  const finalProjectCount = await projectsColl.countDocuments();
  console.log(`Final DB state: ${finalUserCount} users, ${finalProjectCount} projects.`);

  await mongoose.disconnect();
  console.log('Benchmark completed successfully.');
}

runBenchmark().catch((err) => {
  console.error('Benchmark failed:', err);
  process.exit(1);
});
