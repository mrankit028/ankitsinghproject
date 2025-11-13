// backend/server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const dataDir = path.join(__dirname, 'data');

function loadJSON(filename) {
  try {
    const raw = fs.readFileSync(path.join(dataDir, filename), 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed reading JSON', filename, err.message);
    return null;
  }
}

// Root friendly message
app.get('/', (req, res) => {
  res.send('University API running. Use /api/uni1 or /api/university/uni1 or open /uni1.html');
});

// Helper to return full university object
function sendUniversityById(id, res) {
  if (id === 'uni1') {
    const d = loadJSON('uni1.json');
    return d ? res.json(d) : res.status(500).json({ error: 'Missing uni1.json' });
  }
  if (id === 'uni2') {
    const d = loadJSON('uni2.json');
    return d ? res.json(d) : res.status(500).json({ error: 'Missing uni2.json' });
  }
  return res.status(404).json({ error: 'Not found' });
}

// Helper to return courses only
function sendCoursesById(id, res) {
  if (id === 'uni1') {
    const d = loadJSON('uni1.json');
    return d ? res.json(d.courses) : res.status(500).json({ error: 'Missing uni1.json' });
  }
  if (id === 'uni2') {
    const d = loadJSON('uni2.json');
    return d ? res.json(d.courses) : res.status(500).json({ error: 'Missing uni2.json' });
  }
  return res.status(404).json({ error: 'Not found' });
}

// Keep existing routes (backwards compatible)
app.get('/api/universities', (req, res) => {
  const u1 = loadJSON('uni1.json');
  const u2 = loadJSON('uni2.json');
  const out = [];
  if (u1) out.push({ id: u1.id, name: u1.name, overview: u1.overview });
  if (u2) out.push({ id: u2.id, name: u2.name, overview: u2.overview });
  res.json(out);
});

app.get('/api/university/:id', (req, res) => {
  return sendUniversityById(req.params.id, res);
});
app.get('/api/university/:id/courses', (req, res) => {
  return sendCoursesById(req.params.id, res);
});

// New simpler routes: /api/:id and /api/:id/courses
app.get('/api/:id', (req, res) => {
  return sendUniversityById(req.params.id, res);
});
app.get('/api/:id/courses', (req, res) => {
  return sendCoursesById(req.params.id, res);
});

// Local lead endpoint for testing (stores in-memory)
const leads = [];
app.post('/api/lead', (req, res) => {
  const body = req.body || {};
  body.receivedAt = new Date().toISOString();
  leads.push(body);
  console.log('Lead received:', body);
  res.json({ ok: true, saved: true, lead: body });
});

// Serve static frontend files (frontend must be sibling of backend)
const frontendPath = path.join(__dirname, '..', 'frontend');
if (fs.existsSync(frontendPath)) {
  app.use(express.static(frontendPath));
  console.log('✅ Serving static frontend from', frontendPath);
} else {
  console.log('❌ No frontend folder found at', frontendPath);
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
