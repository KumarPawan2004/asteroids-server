const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// --- 1. Connect to YOUR Cloud MongoDB ---
// This is your specific connection string
const MONGO_URI = 'mongodb+srv://pawanraj7891234_db_user:lFC7M0bTqD8OZa9M@cluster0.th6f6ly.mongodb.net/?appName=Cluster0';

console.log("Attempting to connect to MongoDB Atlas...");

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ SUCCESS: Connected to MongoDB Atlas!"))
  .catch((err) => {
    console.error("❌ ERROR: Could not connect.");
    console.error("Reason:", err.message);
    console.error("------------------------------------------------");
    console.error("FIX: Go to MongoDB Atlas -> Network Access -> Add IP -> Allow Anywhere (0.0.0.0/0)");
    console.error("------------------------------------------------");
  });

// --- 2. Create Schema ---
const UserSchema = new mongoose.Schema({
  username: String,
  highScore: { type: Number, default: 0 }
});
const User = mongoose.model('User', UserSchema);

// --- 3. Endpoints ---

// Register
app.post('/register', async (req, res) => {
  const { username } = req.body;
  try {
    let user = await User.findOne({ username });
    if (!user) {
      user = new User({ username, highScore: 0 });
      await user.save();
      console.log(`Created new user: ${username}`);
    } else {
      console.log(`User logged in: ${username}`);
    }
    res.json(user);
  } catch (e) {
    console.error("Register Error:", e.message);
    res.status(500).json({ error: "Database Error" });
  }
});

// Update Score
app.post('/score', async (req, res) => {
  const { username, score } = req.body;
  try {
    const user = await User.findOne({ username });
    if (user && score > user.highScore) {
      user.highScore = score;
      await user.save();
      console.log(`New High Score for ${username}: ${score}`);
      res.json({ newHighScore: true, highScore: score });
    } else {
      res.json({ newHighScore: false, highScore: user ? user.highScore : 0 });
    }
  } catch (e) {
    console.error("Score Error:", e.message);
    res.status(500).json({ error: "Database Error" });
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));