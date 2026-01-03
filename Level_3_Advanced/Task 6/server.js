const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5000;
const SECRET_KEY = "cognifyz_secret_key"; 

app.use(cors());
app.use(bodyParser.json());
// Serve the frontend files
app.use(express.static('public'));

// ---------------------------------------------------------------------------
// 🚨 CRITICAL SETUP STEP 🚨
// This is your Connection String. I have restored it for you.
// Ensure 'password123' is the correct password for user 'pradeesh_db_user'.
// ---------------------------------------------------------------------------
const MONGO_URI = "mongodb+srv://pradeesh_db_user:<password>@cluster0.fm3itwr.mongodb.net/?appName=Cluster0";

mongoose.connect(MONGO_URI)
    .then(() => console.log("\n✅ SUCCESS: Connected to MongoDB Atlas!"))
    .catch(err => {
        console.error("\n❌ MongoDB Connection Failed:");
        if (err.message.includes('bad auth')) {
            console.error("👉 REASON: Wrong Username or Password.");
            console.error("   Check line 21: Is 'password123' correct?");
        } else if (err.code === 'ENOTFOUND') {
            console.error("👉 REASON: The URL is wrong or internet is down.");
        } else {
            console.error(err.message);
        }
    });

// --- DATA MODELS ---
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});
const User = mongoose.model('User', UserSchema);

const InternSchema = new mongoose.Schema({
    name: String,
    role: String,
    status: { type: String, default: 'Active' }
});
const Intern = mongoose.model('Intern', InternSchema);

// --- AUTH MIDDLEWARE ---
const authenticate = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).json({ error: "No token provided" });

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) return res.status(401).json({ error: "Unauthorized" });
        req.userId = decoded.id;
        next();
    });
};

// --- ROUTES ---

// Register
app.post('/api/register', async (req, res) => {
    try {
        console.log("📝 Register Request Received:", req.body); // DEBUG LOG

        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ error: "Username and password are required!" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ username, password: hashedPassword });
        await newUser.save();
        
        console.log("✅ User Registered:", username);
        res.json({ message: "Registration successful! Please login." });
    } catch (e) {
        console.error("❌ Registration Error:", e); // PRINT ACTUAL ERROR
        if (e.code === 11000) {
            res.status(400).json({ error: "Username already exists! Try a different one." });
        } else {
            res.status(500).json({ error: e.message || "Database error during registration." });
        }
    }
});

// Login
app.post('/api/login', async (req, res) => {
    try {
        console.log("🔑 Login Request:", req.body.username);
        
        const user = await User.findOne({ username: req.body.username });
        if (!user) return res.status(400).json({ error: "User not found" });

        const isMatch = await bcrypt.compare(req.body.password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid password" });

        const token = jwt.sign({ id: user._id }, SECRET_KEY);
        res.json({ message: "Login success", token });
    } catch (e) {
        console.error("❌ Login Error:", e);
        res.status(500).json({ error: "Server error during login" });
    }
});

// Get Interns
app.get('/api/interns', authenticate, async (req, res) => {
    try {
        const interns = await Intern.find();
        res.json(interns);
    } catch (e) { res.status(500).json({ error: "Error fetching data" }); }
});

// Add Intern
app.post('/api/interns', authenticate, async (req, res) => {
    try {
        const newIntern = new Intern(req.body);
        await newIntern.save();
        res.json(newIntern);
    } catch (e) { res.status(500).json({ error: "Error saving data" }); }
});

// Delete Intern
app.delete('/api/interns/:id', authenticate, async (req, res) => {
    try {
        await Intern.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted" });
    } catch (e) { res.status(500).json({ error: "Error deleting" }); }
});

app.listen(PORT, () => console.log(`\n⏳ Server starting at http://localhost:${PORT}...`));