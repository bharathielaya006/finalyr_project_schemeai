import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'schemeai_super_secret_jwt_key_2025';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/schemeai';

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
let isConnected = false;

const connectDB = async () => {
  try {
    // Try primary URI, with fallback to 127.0.0.1 if localhost resolution has IPv6 issues
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`Connected to MongoDB at ${MONGO_URI}`);
  } catch (err) {
    console.warn(`Primary connection to ${MONGO_URI} failed:`, err.message);
    try {
      const fallbackUri = 'mongodb://127.0.0.1:27017/schemeai';
      console.log(`Attempting fallback to ${fallbackUri}...`);
      await mongoose.connect(fallbackUri, {
        serverSelectionTimeoutMS: 5000,
      });
      isConnected = true;
      console.log(`Connected to MongoDB at ${fallbackUri}`);
    } catch (fallbackErr) {
      console.error('MongoDB connection error:', fallbackErr.message);
      isConnected = false;
    }
  }
};

connectDB();

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  console.log('MongoDB disconnected');
});

mongoose.connection.on('connected', () => {
  isConnected = true;
  console.log('MongoDB connected successfully');
});

// User Schema
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      default: '',
      trim: true,
    },
    profile: {
      state: { type: String, default: '' },
      district: { type: String, default: '' },
      age: { type: Number, default: null },
      gender: { type: String, default: '' },
      annualIncomeLakh: { type: Number, default: null },
      category: { type: String, default: '' },
      occupation: { type: String, default: '' },
      education: { type: String, default: '' },
      disability: { type: Boolean, default: false },
      minority: { type: Boolean, default: false },
      course: { type: String, default: '' },
      college: { type: String, default: '' },
      familyStatus: { type: String, default: '' },
      updatedAt: { type: Date, default: Date.now },
    },
    bookmarks: [{ type: String }],
    applied: [{ type: String }],
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

// Profile Schema & Model (Collection: 'profile')
const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      default: '',
      trim: true,
    },
    state: { type: String, default: '' },
    district: { type: String, default: '' },
    age: { type: Number, default: null },
    gender: { type: String, default: '' },
    annualIncomeLakh: { type: Number, default: null },
    category: { type: String, default: '' },
    occupation: { type: String, default: '' },
    education: { type: String, default: '' },
    disability: { type: Boolean, default: false },
    minority: { type: Boolean, default: false },
    course: { type: String, default: '' },
    college: { type: String, default: '' },
    familyStatus: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    pincode: { type: String, default: '' },
    maritalStatus: { type: String, default: '' },
    employmentType: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    collection: 'profile', // Strictly saves to collection 'profile' in MongoDB
  }
);

const Profile = mongoose.model('Profile', profileSchema, 'profile');

// Auth Token Middleware
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    req.userEmail = decoded.email;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// --- ROUTES ---

// Health & Status Check
app.get('/api/health', async (req, res) => {
  let userCount = 0;
  let profileCount = 0;
  if (isConnected) {
    try {
      userCount = await User.countDocuments();
      profileCount = await Profile.countDocuments();
    } catch (e) {
      // ignore
    }
  }

  res.json({
    status: 'ok',
    mongoConnected: isConnected,
    mongoUri: 'mongodb://localhost:27017/schemeai',
    database: mongoose.connection.name || 'schemeai',
    totalUsers: userCount,
    totalProfiles: profileCount,
    timestamp: new Date().toISOString(),
  });
});

// Register (Create Account)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, profile } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check existing
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Initial profile if provided
    const userProfile = profile
      ? {
          state: profile.state || '',
          district: profile.district || '',
          age: profile.age != null ? Number(profile.age) : null,
          gender: profile.gender || '',
          annualIncomeLakh: profile.annualIncomeLakh != null ? Number(profile.annualIncomeLakh) : null,
          category: profile.category || '',
          occupation: profile.occupation || '',
          education: profile.education || '',
          disability: Boolean(profile.disability),
          minority: Boolean(profile.minority),
          course: profile.course || '',
          college: profile.college || '',
          familyStatus: profile.familyStatus || '',
          phone: profile.phone || '',
          address: profile.address || '',
          pincode: profile.pincode || '',
          maritalStatus: profile.maritalStatus || '',
          employmentType: profile.employmentType || '',
          updatedAt: new Date(),
        }
      : {};

    const user = new User({
      email: normalizedEmail,
      password: hashedPassword,
      name: name?.trim() || normalizedEmail.split('@')[0],
      profile: userProfile,
    });

    await user.save();

    // Seed/Save into MongoDB collection 'profile'
    const profileDoc = await Profile.findOneAndUpdate(
      { email: normalizedEmail },
      {
        $set: {
          userId: user._id,
          email: normalizedEmail,
          name: user.name,
          ...userProfile,
          updatedAt: new Date(),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: '7d',
    });

    res.status(201).json({
      success: true,
      message: 'Account created and profile initialized in MongoDB collection "profile"',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        profile: profileDoc,
        bookmarks: user.bookmarks,
        applied: user.applied,
      },
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Failed to create account: ' + err.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Retrieve full profile from MongoDB collection 'profile'
    let profileDoc = await Profile.findOne({ email: normalizedEmail });
    if (!profileDoc && user.profile) {
      profileDoc = await Profile.findOneAndUpdate(
        { email: normalizedEmail },
        {
          $set: {
            userId: user._id,
            email: normalizedEmail,
            name: user.name,
            ...user.profile,
            updatedAt: new Date(),
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
      expiresIn: '7d',
    });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        profile: profileDoc || user.profile,
        bookmarks: user.bookmarks,
        applied: user.applied,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed: ' + err.message });
  }
});

// Admin Login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const identifier = (username || email || '').trim().toLowerCase();

    const validUsernames = ['admin', 'admin@schemeai.gov.in', 'administrator', 'superadmin'];
    const validPassword = process.env.ADMIN_PASSWORD || 'admin123';

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'Admin username/email and password are required' });
    }

    if (validUsernames.includes(identifier) && password === validPassword) {
      const token = jwt.sign({ id: 'admin-01', role: 'admin', username: identifier }, JWT_SECRET, {
        expiresIn: '1d',
      });

      return res.json({
        success: true,
        message: 'Admin authentication successful',
        token,
        admin: {
          id: 'admin-01',
          username: identifier,
          name: 'System Administrator',
          role: 'admin',
        },
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid admin credentials. Please verify your username and password.',
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ success: false, message: 'Admin login failed: ' + err.message });
  }
});

// Get Current User Profile
app.get('/api/auth/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        profile: user.profile,
        bookmarks: user.bookmarks,
        applied: user.applied,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving user: ' + err.message });
  }
});

// Save or Update User Profile in MongoDB (Collection: 'profile')
app.post('/api/profile', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    let userId = null;
    let userEmail = req.body.email;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
        userId = decoded.id;
        userEmail = decoded.email;
      } catch (e) {
        // Token invalid, fall back to email if provided
      }
    }

    if (!userId && !userEmail) {
      return res.status(400).json({
        message: 'Please login or provide your account email to save profile details',
      });
    }

    const normalizedEmail = (userEmail || '').toLowerCase().trim();

    // Query User if exists
    const userQuery = userId ? { _id: userId } : { email: normalizedEmail };
    let user = await User.findOne(userQuery);

    // If user doesn't exist yet but email & password were provided in body to auto-register
    if (!user && normalizedEmail && req.body.password) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(req.body.password, salt);
      user = new User({
        email: normalizedEmail,
        password: hashedPassword,
        name: req.body.name || normalizedEmail.split('@')[0],
      });
      await user.save();
      userId = user._id;
    }

    const {
      state,
      district,
      age,
      gender,
      annualIncomeLakh,
      category,
      occupation,
      education,
      disability,
      minority,
      course,
      college,
      familyStatus,
      phone,
      address,
      pincode,
      maritalStatus,
      employmentType,
    } = req.body;

    const profileData = {
      userId: user ? user._id : userId,
      email: normalizedEmail,
      name: req.body.name?.trim() || user?.name || normalizedEmail.split('@')[0],
      state: state !== undefined ? state : '',
      district: district !== undefined ? district : '',
      age: age !== undefined && age !== '' && age !== null ? Number(age) : null,
      gender: gender !== undefined ? gender : '',
      annualIncomeLakh:
        annualIncomeLakh !== undefined && annualIncomeLakh !== '' && annualIncomeLakh !== null
          ? Number(annualIncomeLakh)
          : null,
      category: category !== undefined ? category : '',
      occupation: occupation !== undefined ? occupation : '',
      education: education !== undefined ? education : '',
      disability: disability !== undefined ? Boolean(disability) : false,
      minority: minority !== undefined ? Boolean(minority) : false,
      course: course !== undefined ? course : '',
      college: college !== undefined ? college : '',
      familyStatus: familyStatus !== undefined ? familyStatus : '',
      phone: phone !== undefined ? phone : '',
      address: address !== undefined ? address : '',
      pincode: pincode !== undefined ? pincode : '',
      maritalStatus: maritalStatus !== undefined ? maritalStatus : '',
      employmentType: employmentType !== undefined ? employmentType : '',
      updatedAt: new Date(),
    };

    // 1. Upsert directly in MongoDB collection 'profile'
    const savedProfile = await Profile.findOneAndUpdate(
      { email: normalizedEmail },
      { $set: profileData },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // 2. Synchronize user document if user exists
    if (user) {
      user.profile = {
        state: savedProfile.state,
        district: savedProfile.district,
        age: savedProfile.age,
        gender: savedProfile.gender,
        annualIncomeLakh: savedProfile.annualIncomeLakh,
        category: savedProfile.category,
        occupation: savedProfile.occupation,
        education: savedProfile.education,
        disability: savedProfile.disability,
        minority: savedProfile.minority,
        course: savedProfile.course,
        college: savedProfile.college,
        familyStatus: savedProfile.familyStatus,
        phone: savedProfile.phone,
        address: savedProfile.address,
        pincode: savedProfile.pincode,
        maritalStatus: savedProfile.maritalStatus,
        employmentType: savedProfile.employmentType,
        updatedAt: savedProfile.updatedAt,
      };
      if (req.body.name && req.body.name.trim()) {
        user.name = req.body.name.trim();
      }
      await user.save();
    }

    console.log(`[MongoDB] Profile saved into collection 'profile' for ${normalizedEmail}`);

    res.json({
      success: true,
      message: 'All profile details saved in MongoDB collection "profile" successfully!',
      profile: savedProfile,
      user: user
        ? {
            id: user._id,
            email: user.email,
            name: user.name,
            profile: savedProfile,
          }
        : undefined,
    });
  } catch (err) {
    console.error('Profile save error:', err);
    res.status(500).json({ message: 'Failed to save profile: ' + err.message });
  }
});

// Get Profile from MongoDB collection 'profile'
app.get('/api/profile', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    let userEmail = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
        userEmail = decoded.email;
      } catch (e) {
        // ignore
      }
    }

    if (!userEmail && req.query.email) {
      userEmail = String(req.query.email).toLowerCase().trim();
    }

    if (!userEmail) {
      return res.status(400).json({ message: 'Email or authentication token required' });
    }

    const normalizedEmail = userEmail.toLowerCase().trim();

    // Look in collection 'profile' first
    let profileDoc = await Profile.findOne({ email: normalizedEmail });

    // Fallback: Check if user exists in 'users' and migrate to 'profile' collection
    if (!profileDoc) {
      const user = await User.findOne({ email: normalizedEmail });
      if (user && user.profile && Object.keys(user.profile).length > 0) {
        profileDoc = await Profile.findOneAndUpdate(
          { email: user.email },
          {
            $set: {
              userId: user._id,
              email: user.email,
              name: user.name,
              ...user.profile,
              updatedAt: new Date(),
            },
          },
          { upsert: true, new: true }
        );
      }
    }

    if (!profileDoc) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json({
      success: true,
      profile: profileDoc,
      user: {
        email: profileDoc.email,
        name: profileDoc.name,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving profile: ' + err.message });
  }
});

// Update Bookmarks in MongoDB
app.post('/api/user/bookmarks', verifyToken, async (req, res) => {
  try {
    const { bookmarks } = req.body;
    if (!Array.isArray(bookmarks)) {
      return res.status(400).json({ message: 'Bookmarks must be an array' });
    }
    const user = await User.findByIdAndUpdate(
      req.userId,
      { bookmarks },
      { new: true }
    );
    res.json({ success: true, bookmarks: user.bookmarks });
  } catch (err) {
    res.status(500).json({ message: 'Error saving bookmarks: ' + err.message });
  }
});

// Update Applied Schemes in MongoDB
app.post('/api/user/applied', verifyToken, async (req, res) => {
  try {
    const { applied } = req.body;
    if (!Array.isArray(applied)) {
      return res.status(400).json({ message: 'Applied must be an array' });
    }
    const user = await User.findByIdAndUpdate(
      req.userId,
      { applied },
      { new: true }
    );
    res.json({ success: true, applied: user.applied });
  } catch (err) {
    res.status(500).json({ message: 'Error saving applied schemes: ' + err.message });
  }
});

// ─── HuggingFace Chat Endpoint ───────────────────────────────────────────────
const HF_TOKEN = process.env.HF_TOKEN;
const HF_MODEL = 'mistralai/Mistral-7B-Instruct-v0.3';

app.post('/api/chat', async (req, res) => {
  try {
    const { message, lang, history } = req.body;
    if (!message) return res.status(400).json({ error: 'message is required' });

    const systemPrompt = lang === 'ta'
      ? 'நீங்கள் SchemeAI என்ற AI உதவியாளர். இந்திய அரசு திட்டங்கள், விவசாயிகள் திட்டங்கள், கல்வி உதவித்தொகைகள், பெண்கள் நலத் திட்டங்கள், சுகாதார காப்பீடு, வணிகக் கடன்கள் குறித்து தமிழில் பதிலளிக்கவும். சுருக்கமாகவும் தெளிவாகவும் பதிலளிக்கவும்.'
      : lang === 'hi'
      ? 'आप SchemeAI AI सहायक हैं। भारतीय सरकारी योजनाओं, किसान योजनाओं, छात्रवृत्ति, महिला कल्याण, स्वास्थ्य बीमा और व्यापार ऋण के बारे में हिंदी में उत्तर दें। संक्षिप्त और स्पष्ट उत्तर दें।'
      : 'You are SchemeAI, an expert AI assistant for Indian government schemes. Help users with farmer schemes (PM-KISAN, PMFBY etc.), scholarships, women welfare, health insurance (Ayushman Bharat), startup loans, senior citizen pensions, and other central/state government programs. Give clear, concise answers in English.';

    // Build conversation messages
    const messages = [];
    if (history && Array.isArray(history)) {
      history.slice(-6).forEach(m => {
        messages.push({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.text });
      });
    }
    messages.push({ role: 'user', content: message });

    // Build prompt in Mistral instruct format
    let prompt = `<s>[INST] ${systemPrompt}\n\n`;
    for (let i = 0; i < messages.length - 1; i++) {
      const m = messages[i];
      if (m.role === 'user') prompt += `${m.content} [/INST] `;
      else prompt += `${m.content} </s><s>[INST] `;
    }
    prompt += `${messages[messages.length - 1].content} [/INST]`;

    const hfRes = await fetch(
      `https://api-inference.huggingface.co/models/${HF_MODEL}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${HF_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: 400,
            temperature: 0.7,
            top_p: 0.9,
            do_sample: true,
            return_full_text: false,
          },
        }),
      }
    );

    if (!hfRes.ok) {
      const errText = await hfRes.text();
      console.error('HF API error:', hfRes.status, errText);
      return res.status(502).json({ error: `HF API error: ${hfRes.status}`, details: errText });
    }

    const data = await hfRes.json();
    let reply = '';
    if (Array.isArray(data) && data[0]?.generated_text) {
      reply = data[0].generated_text.trim();
    } else if (data.generated_text) {
      reply = data.generated_text.trim();
    } else {
      reply = 'Sorry, I could not generate a response. Please try again.';
    }

    res.json({ reply });
  } catch (err) {
    console.error('Chat endpoint error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`SchemeAI MongoDB Backend running on http://localhost:${PORT}`);
  console.log(`Connecting to MongoDB URI: ${MONGO_URI}`);
});
