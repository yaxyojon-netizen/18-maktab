const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB ulanishi
const MONGO_URI = 'mongodb://localhost:27017/school_18_db';
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB muvaffaqiyatli ulandi'))
  .catch(err => console.error('❌ MongoDB xatosi:', err));

// O'quvchi modeli
const StudentSchema = new mongoose.Schema({
  firstName: String, lastName: String, fatherName: String,
  birthDate: String, gender: String, className: String,
  phone: String, address: String, registeredAt: String
}, { timestamps: true });
const Student = mongoose.model('Student', StudentSchema);

// API Route'lar
app.get('/api/students', async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/students', async (req, res) => {
  try {
    const newStudent = new Student(req.body);
    await newStudent.save();
    res.status(201).json(newStudent);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "O'chirildi" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/students/search', async (req, res) => {
  try {
    const q = req.query.q || '';
    const regex = new RegExp(q, 'i');
    const students = await Student.find({
      $or: [
        { firstName: regex }, { lastName: regex }, 
        { className: regex }, { phone: regex }
      ]
    }).sort({ createdAt: -1 });
    res.json(students);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Frontend ni serve qilish
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server ishga tushdi: http://localhost:${PORT}`);
});