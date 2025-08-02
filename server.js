require('dotenv').config(); // Load .env
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectToDatabase = require('./database/Connection'); // ✅ Import the function

const app = express();

connectToDatabase(); // ✅ Now this will work

// Middleware
app.use(cors)

app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Use secret from .env
app.set('secretKey', process.env.JWT_SECRET);

// Routes
const userRoute = require('./Routes/userRoutes');
app.use('/Users', userRoute);


// Health check route
app.get('/', (req, res) => {
  res.send('✅ API server is running!');
});

// Start the server
const PORT = process.env.PORT || 3456;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
