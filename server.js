import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { openDb, initDb } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, 'public/images'))
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + '-' + file.originalname)
  }
});
const upload = multer({ storage: storage });

initDb().then(() => console.log('Database initialized'));

app.get('/api/projects', async (req, res) => {
  try {
    const db = await openDb();
    const projects = await db.all('SELECT * FROM projects ORDER BY created_at DESC');
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/projects', upload.fields([{ name: 'before_image', maxCount: 1 }, { name: 'after_image', maxCount: 1 }]), async (req, res) => {
  try {
    const { title, category } = req.body;
    let before_image_url = '';
    let after_image_url = '';
    
    if (req.files && req.files['before_image']) {
      before_image_url = '/images/' + req.files['before_image'][0].filename;
    }
    if (req.files && req.files['after_image']) {
      after_image_url = '/images/' + req.files['after_image'][0].filename;
    }

    const db = await openDb();
    const result = await db.run(
      'INSERT INTO projects (title, category, before_image_url, after_image_url) VALUES (?, ?, ?, ?)',
      [title, category, before_image_url, after_image_url]
    );
    res.json({ id: result.lastID, title, category, before_image_url, after_image_url });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, project_type, message } = req.body;
    const db = await openDb();
    await db.run(
      'INSERT INTO messages (name, email, project_type, message) VALUES (?, ?, ?, ?)',
      [name, email, project_type, message]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/messages', async (req, res) => {
  try {
    const db = await openDb();
    const messages = await db.all('SELECT * FROM messages ORDER BY created_at DESC');
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend server running on http://localhost:${port}`);
});
