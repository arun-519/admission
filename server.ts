
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import multer from 'multer';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, 'images');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + ext);
  }
});
const upload = multer({ storage });

let transporter: any;

if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // Use App Password for Gmail
    },
  });
} else {
  // Mock transporter if credentials aren't provided
  nodemailer.createTestAccount().then((account) => {
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: account.user,
        pass: account.pass,
      },
    });
    console.log("Using Mock Email for Development. Check Ethereal Mail URL below when emails are sent.");
  });
}



async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Serve the images folder statically
  app.use('/images', express.static(path.join(__dirname, 'images')));

  // Initialize SQLite (use provided database.db)
  const db = await open({
    filename: path.join(__dirname, 'database.db'),
    driver: sqlite3.Database
  });

  // Create tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT,
      collegeId TEXT,
      avatar TEXT,
      phone TEXT,
      district TEXT
    );

    CREATE TABLE IF NOT EXISTS colleges (
      id TEXT PRIMARY KEY,
      name TEXT,
      state TEXT,
      district TEXT,
      image TEXT,
      courses TEXT,
      totalSeats INTEGER,
      availableSeats INTEGER
    );

    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      userId TEXT,
      userName TEXT,
      collegeId TEXT,
      collegeName TEXT,
      course TEXT,
      priority TEXT,
      status TEXT,
      paymentStatus TEXT,
      amount REAL,
      date TEXT,
      marks10th TEXT,
      marks12th TEXT
    );
  `);

  // Ensure phone and district columns exist (migration for existing databases)
  try { await db.run('ALTER TABLE users ADD COLUMN phone TEXT'); } catch (e) { }
  try { await db.run('ALTER TABLE users ADD COLUMN district TEXT'); } catch (e) { }
  try { await db.run('ALTER TABLE applications ADD COLUMN priority TEXT'); } catch (e) { }

  // Seed initial data if empty
  const userCount = await db.get('SELECT COUNT(*) as count FROM users');
  if (userCount.count === 0) {
    await db.run('INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
      ['admin_1', 'System Admin', 'admin@campusly.com', 'admin123', 'ADMIN']);
    await db.run('INSERT INTO users (id, name, email, password, role, collegeId) VALUES (?, ?, ?, ?, ?, ?)',
      ['admin_mit', 'MIT Admin', 'mit@admin.com', 'mit123', 'ADMIN', 'COL-1']);
    await db.run('INSERT INTO users (id, name, email, password, role, collegeId) VALUES (?, ?, ?, ?, ?, ?)',
      ['admin_stanford', 'Stanford Admin', 'stanford@admin.com', 'stanford123', 'ADMIN', 'COL-2']);
    await db.run('INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
      ['student_demo', 'Demo Student', 'student@campusly.com', 'student123', 'STUDENT']);
  }

  const collegeCount = await db.get('SELECT COUNT(*) as count FROM colleges');
  if (collegeCount.count === 0) {
    const initialColleges = [
      {
        id: 'COL-1',
        name: 'Madras Institute of Technology (MIT)',
        state: 'Tamil Nadu',
        district: 'Chennai',
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=1986',
        courses: JSON.stringify([
          { name: 'Computer Science Engineering', fee: 45000, image: 'https://picsum.photos/seed/cs/400/300' },
          { name: 'Mechanical Engineering', fee: 40000, image: 'https://picsum.photos/seed/mech/400/300' }
        ]),
        totalSeats: 120,
        availableSeats: 120
      },
      {
        id: 'COL-2',
        name: 'Stanford University (India Campus)',
        state: 'Maharashtra',
        district: 'Mumbai',
        image: 'https://images.unsplash.com/photo-1541339907198-e08756ebafe3?q=80&w=2070',
        courses: JSON.stringify([
          { name: 'Artificial Intelligence', fee: 120000, image: 'https://picsum.photos/seed/ai/400/300' },
          { name: 'Data Science', fee: 95000, image: 'https://picsum.photos/seed/ds/400/300' }
        ]),
        totalSeats: 60,
        availableSeats: 60
      },
      {
        id: 'COL-3',
        name: 'Indian Institute of Science',
        state: 'Karnataka',
        district: 'Bangalore',
        image: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?q=80&w=1974',
        courses: JSON.stringify([
          { name: 'B.Sc. Physics', fee: 35000, image: 'https://picsum.photos/seed/physics/400/300' },
          { name: 'B.Sc. Mathematics', fee: 30000, image: 'https://picsum.photos/seed/math/400/300' }
        ]),
        totalSeats: 180,
        availableSeats: 180
      }
    ];

    for (const c of initialColleges) {
      await db.run('INSERT INTO colleges (id, name, state, district, image, courses, totalSeats, availableSeats) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [c.id, c.name, c.state, c.district, c.image, c.courses, c.totalSeats, c.availableSeats]);
    }
  }

  // API Routes
  app.get('/api/debug/schema', async (req, res) => {
    const users = await db.all("PRAGMA table_info(users)");
    const applications = await db.all("PRAGMA table_info(applications)");
    const colleges = await db.all("PRAGMA table_info(colleges)");
    res.json({ users, applications, colleges });
  });

  app.post('/api/verify-login', async (req, res) => {
    const { email, password } = req.body;
    const user = await db.get('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      res.json({ success: true, user: userWithoutPassword });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  app.post('/api/upload', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const fileUrl = `/images/${req.file.filename}`;
    res.json({ success: true, url: fileUrl });
  });

  app.post('/api/register', async (req, res) => {
    const { name, email, password, role = 'STUDENT', phone = '', district = '' } = req.body;
    try {
      const id = `USR-${Date.now()}`;
      await db.run('INSERT INTO users (id, name, email, password, role, phone, district) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, name, email, password, role, phone, district]);
      res.json({ success: true, user: { id, name, email, role, phone, district } });
    } catch (err) {
      console.error('Register Error:', err);
      res.status(400).json({ success: false, message: "Email already exists or registration failed" });
    }
  });

  app.put('/api/user/:id', async (req, res) => {
    const { id } = req.params;
    const { name, email, phone, district } = req.body;
    console.log(`Updating user ${id}:`, { name, email, phone, district });
    try {
      await db.run('UPDATE users SET name = ?, email = ?, phone = ?, district = ? WHERE id = ?',
        [name, email, phone, district, id]);
      const user = await db.get('SELECT id, name, email, role, collegeId, phone, district FROM users WHERE id = ?', [id]);
      if (!user) {
        console.error(`User ${id} not found after update`);
        return res.status(404).json({ success: false, message: "User not found after update" });
      }
      res.json({ success: true, user });
    } catch (err: any) {
      console.error('Update User Error:', err);
      res.status(400).json({ success: false, message: err.message || "Update failed" });
    }
  });

  app.get('/api/colleges', async (req, res) => {
    const colleges = await db.all('SELECT * FROM colleges');
    res.json(colleges.map(c => ({ ...c, courses: JSON.parse(c.courses) })));
  });

  app.post('/api/colleges', async (req, res) => {
    const { id, name, state, district, image, courses, totalSeats, availableSeats } = req.body;
    await db.run('INSERT INTO colleges (id, name, state, district, image, courses, totalSeats, availableSeats) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, name, state, district, image, JSON.stringify(courses), totalSeats, availableSeats]);

    // Create new admin user
    const adminEmail = `admin@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.campusly.com`;
    const adminPassword = `pass${Math.floor(Math.random() * 9000) + 1000}`;
    const adminId = `admin_${Date.now()}`;
    await db.run('INSERT INTO users (id, name, email, password, role, collegeId) VALUES (?, ?, ?, ?, ?, ?)',
      [adminId, `${name} Admin`, adminEmail, adminPassword, 'ADMIN', id]);

    res.json({ success: true, adminCreds: { email: adminEmail, password: adminPassword } });
  });

  app.put('/api/colleges/:id', async (req, res) => {
    const { id } = req.params;
    const { name, state, district, image, courses, totalSeats, availableSeats } = req.body;
    await db.run('UPDATE colleges SET name = ?, state = ?, district = ?, image = ?, courses = ?, totalSeats = ?, availableSeats = ? WHERE id = ?',
      [name, state, district, image, JSON.stringify(courses), totalSeats, availableSeats, id]);
    res.json({ success: true });
  });

  app.delete('/api/colleges/:id', async (req, res) => {
    const { id } = req.params;
    await db.run('DELETE FROM colleges WHERE id = ?', [id]);
    res.json({ success: true });
  });

  app.post('/api/apply', async (req, res) => {
    const { id, userId, userName, collegeId, collegeName, course, priority, status, paymentStatus, amount, date, marks10th, marks12th } = req.body;
    await db.run('INSERT INTO applications (id, userId, userName, collegeId, collegeName, course, priority, status, paymentStatus, amount, date, marks10th, marks12th) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, userId, userName, collegeId, collegeName, course, priority, status, paymentStatus, amount, date, JSON.stringify(marks10th), JSON.stringify(marks12th)]);
    res.json({ success: true });
  });

  app.get('/api/applications', async (req, res) => {
    const { userId, collegeId } = req.query;
    let query = 'SELECT * FROM applications WHERE 1=1';
    const params = [];
    if (userId) {
      query += ' AND userId = ?';
      params.push(userId);
    }
    if (collegeId) {
      query += ' AND collegeId = ?';
      params.push(collegeId);
    }
    const apps = await db.all(query, params);
    res.json(apps.map(a => ({ ...a, marks10th: JSON.parse(a.marks10th), marks12th: JSON.parse(a.marks12th) })));
  });

  app.get('/api/admin/applications', async (req, res) => {
    const { collegeId } = req.query;
    let query = 'SELECT * FROM applications WHERE 1=1';
    const params = [];
    if (collegeId) {
      query += ' AND collegeId = ?';
      params.push(collegeId);
    }
    const apps = await db.all(query, params);
    res.json(apps.map(a => ({ ...a, marks10th: JSON.parse(a.marks10th), marks12th: JSON.parse(a.marks12th) })));
  });

  app.put('/api/application/:id', async (req, res) => {
    const { id } = req.params;
    const body = req.body;

    const oldApp = await db.get('SELECT * FROM applications WHERE id = ?', [id]);
    if (!oldApp) return res.status(404).json({ success: false, message: "Application not found" });

    // Update application
    const fields = Object.keys(body).map(key => `${key} = ?`).join(', ');
    const values = Object.values(body).map(val => typeof val === 'object' ? JSON.stringify(val) : val);
    await db.run(`UPDATE applications SET ${fields} WHERE id = ?`, [...values, id]);

    // If student pays for one college, cancel other APPROVED applications
    if (body.paymentStatus === 'PAID') {
      await db.run('UPDATE applications SET status = ? WHERE userId = ? AND id != ? AND status = ?',
        ['REJECTED', oldApp.userId, id, 'APPROVED']);
    }

    // Reduce seats on approval
    if (oldApp.status !== 'APPROVED' && body.status === 'APPROVED') {
      const college = await db.get('SELECT * FROM colleges WHERE id = ?', [oldApp.collegeId]);
      if (college && college.availableSeats > 0) {
        await db.run('UPDATE colleges SET availableSeats = availableSeats - 1 WHERE id = ?', [oldApp.collegeId]);
      }
    }

    // Send automatic email on application status update (APPROVED/REJECTED)
    if (oldApp.status !== body.status && (body.status === 'APPROVED' || body.status === 'REJECTED')) {
      const student = await db.get('SELECT * FROM users WHERE id = ?', [oldApp.userId]);
      if (student && student.email && transporter) {
        const mailOptions = {
          from: '"Bright Futures Portal" <noreply@brightfutures.com>',
          to: student.email,
          subject: `Application ${body.status === 'APPROVED' ? 'Approved' : 'Update'}`,
          text: `Hello ${student.name},\n\nYour application for ${oldApp.course} at ${oldApp.collegeName} has been ${body.status.toLowerCase()}.\n\n${body.status === 'APPROVED' ? 'Please log in to the portal to proceed with payment.' : 'Unfortunately, your application was not accepted at this time.'}`,
          html: `<h3>Application ${body.status === 'APPROVED' ? 'Approved' : 'Status Update'}</h3>
                   <p>Hello <b>${student.name}</b>,</p>
                   <p>Your application for <b>${oldApp.course}</b> at <b>${oldApp.collegeName}</b> has been <strong style="color: ${body.status === 'APPROVED' ? 'green' : 'red'};">${body.status}</strong>.</p>
                   <p>${body.status === 'APPROVED' ? 'Please log in to the portal to proceed with payment.' : 'Unfortunately, your application was not accepted at this time.'}</p>`
        };
        transporter.sendMail(mailOptions).then(info => {
          if (!process.env.EMAIL_USER) console.log('Mock Email URL:', nodemailer.getTestMessageUrl(info));
        }).catch(err => console.error('Email sending failed:', err));
      }
    }

    res.json({ success: true });
  });

  // Razorpay Routes
  app.post('/api/create-order', async (req, res) => {
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_SJqInw0mrP7oTx',
      key_secret: process.env.RAZORPAY_KEY_SECRET || 'Fyvg2N8N5l6xux91PMOQsHf2',
    });

    const { amount, currency = 'INR', receipt } = req.body;
    try {
      const order = await razorpay.orders.create({
        amount: amount * 100, // amount in the smallest currency unit
        currency,
        receipt,
      });
      res.json(order);
    } catch (error) {
      console.error('Razorpay Order Error:', error);
      res.status(500).json({ message: 'Error creating order' });
    }
  });

  app.post('/api/verify-payment', async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, applicationId } = req.body;
    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || 'Fyvg2N8N5l6xux91PMOQsHf2')
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Payment verified
      await db.run('UPDATE applications SET paymentStatus = ? WHERE id = ?', ['PAID', applicationId]);
      const app = await db.get('SELECT * FROM applications WHERE id = ?', [applicationId]);
      if (app) {
        await db.run('UPDATE applications SET status = ? WHERE userId = ? AND id != ? AND status = ?',
          ['REJECTED', app.userId, applicationId, 'APPROVED']);

        // Send automatic email to college
        const college = await db.get('SELECT * FROM colleges WHERE id = ?', [app.collegeId]);
        const admin = await db.get('SELECT * FROM users WHERE collegeId = ? AND role = ?', [app.collegeId, 'ADMIN']);

        if (admin && admin.email) {
          const mailOptions = {
            from: '"Bright Futures Portal" <noreply@brightfutures.com>',
            to: admin.email,
            subject: 'New Admission Payment Received',
            text: `Hello ${admin.name},\n\nA new payment of ₹${app.amount} has been received for the course ${app.course} from student ${app.userName}.\n\nApplication ID: ${app.id}\n\nPlease check the portal for details.`,
            html: `<h3>New Admission Payment Received</h3>
                   <p>Hello <b>${admin.name}</b>,</p>
                   <p>A new payment of <b>₹${app.amount}</b> has been received for the course <b>${app.course}</b> from student <b>${app.userName}</b>.</p>
                   <p><b>Application ID:</b> ${app.id}</p>
                   <p>Please check the portal for details.</p>`
          };

          transporter.sendMail(mailOptions).catch(err => console.error('Email sending failed:', err));
        }
      }
      res.json({ success: true, message: "Payment verified successfully" });
    } else {
      res.status(400).json({ success: false, message: "Invalid signature" });
    }
  });

  // API 404 Handler
  app.use('/api', (req, res, next) => {
    if (req.path && req.path !== '/' && req.accepts('json')) {
      res.status(404).json({ success: false, message: `API Route ${req.method} ${req.originalUrl} not found` });
    } else {
      next();
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get(/.*/, (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
