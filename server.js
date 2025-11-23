
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DB_FILE = path.join(__dirname, 'database.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Initialize DB if not exists
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

// Helper to read/write DB
const readDB = () => {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/data', (req, res) => {
  const data = readDB();
  res.json(data);
});

app.post('/api/items', (req, res) => {
  const item = req.body;
  const data = readDB();
  
  // Prevent duplicate IDs
  if (data.some(i => i.id === item.id)) {
    return res.status(400).json({ isOk: false, error: 'ID already exists' });
  }

  data.push(item);
  writeDB(data);
  res.json({ isOk: true });
});

app.put('/api/items/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const data = readDB();
  
  const index = data.findIndex(i => i.id === id);
  if (index !== -1) {
    data[index] = { ...data[index], ...updates };
    writeDB(data);
    res.json({ isOk: true });
  } else {
    res.status(404).json({ isOk: false, error: 'Item not found' });
  }
});

app.delete('/api/items/:id', (req, res) => {
  const { id } = req.params;
  const data = readDB();
  
  const newData = data.filter(i => i.id !== id);
  if (newData.length !== data.length) {
    writeDB(newData);
    res.json({ isOk: true });
  } else {
    res.status(404).json({ isOk: false, error: 'Item not found' });
  }
});

// Bulk Import
app.post('/api/import', (req, res) => {
  const items = req.body;
  if (!Array.isArray(items)) {
    return res.status(400).json({ isOk: false, error: 'Invalid data format' });
  }
  writeDB(items);
  res.json({ isOk: true });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log(`Data will be saved to ${DB_FILE}`);
});
