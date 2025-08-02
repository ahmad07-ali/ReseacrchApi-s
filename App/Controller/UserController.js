const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const userModel = require('../Model/UserModel');
require('dotenv').config(); // Load .env for JWT_SECRET

module.exports = {
  // -------------------- Register --------------------
  register: async (req, res) => {
    try {
      const { name, email, password } = req.body;
      const secretKey = process.env.JWT_SECRET;

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await userModel.create({ name, email: email.toLowerCase(), password: hashedPassword });

      const token = jwt.sign({ id: user._id }, secretKey, { expiresIn: '1h' });

      res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'Lax',
      });

      res.json({ message: 'Registered successfully' });
    } catch (err) {
      res.status(500).json({ message: "Registration error: " + err.message });
    }
  },

  // -------------------- Login --------------------
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      const secretKey = process.env.JWT_SECRET;

      const user = await userModel.findOne({ email: email.toLowerCase() });
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

      const token = jwt.sign({ id: user._id }, secretKey, { expiresIn: '1h' });

      res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'Lax',
      });

      res.json({ message: 'Login success' });
    } catch (err) {
      res.status(500).json({ message: 'Login error: ' + err.message });
    }
  },
  // getSingle
  getSingle: function(req, res) {
    const userId = req.params.Id; 

    userModel.findById(userId)
        .then(result => {
            if (!result) {
              
                return res.status(404).send("Student not found");
            }
           
            res.status(200).json(result);
        })
        .catch(err => {
            
            console.error(err); 
            res.status(500).send("Something went wrong: " + err);
        });
},

  // -------------------- Request OTP --------------------
  requestReset: async (req, res) => {
    try {
      const email = req.body.email?.trim().toLowerCase();
      if (!email) return res.status(400).json({ message: 'Email is required' });

      const user = await userModel.findOne({ email });
      if (!user) return res.status(404).json({ message: 'User not found' });

      const otp = crypto.randomInt(100000, 999999).toString();

      user.resetOTP = otp;
      user.resetOTPExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
      await user.save();

      await sendEmail(user.email, 'Your OTP Code', `Your OTP is ${otp}`);
      res.json({ message: 'OTP sent to your email' });
    } catch (error) {
      console.error("Error in requestReset:", error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  },

  // -------------------- Verify OTP --------------------
  verifyOTP: async (req, res) => {
    try {
      const { email, otp } = req.body;
      const user = await userModel.findOne({ email: email.toLowerCase() });

      if (!user || user.resetOTP !== otp || user.resetOTPExpire < Date.now()) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
      }

      res.json({ message: 'OTP verified successfully' });
    } catch (err) {
      res.status(500).json({ message: 'Verification failed: ' + err.message });
    }
  },

  // -------------------- Reset Password --------------------
  resetPassword: async (req, res) => {
    try {
      const { email, newPassword } = req.body;
      const user = await userModel.findOne({ email: email.toLowerCase() });
      if (!user) return res.status(404).json({ message: 'User not found' });

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      user.password = hashedPassword;
      user.resetOTP = undefined;
      user.resetOTPExpire = undefined;
      await user.save();

      res.json({ message: 'Password reset successfully' });
    } catch (err) {
      res.status(500).json({ message: 'Reset failed: ' + err.message });
    }
  },
    // -------------------- Get All Users --------------------
  getAllUsers: async (req, res) => {
    try {
      const users = await userModel.find({}, 'email'); // exclude password for security
      res.json(users);
    } catch (err) {
      res.status(500).json({ message: 'Error fetching users: ' + err.message });
    }
  },

  // -------------------- Logout --------------------
  logout: (req, res) => {
    res.clearCookie('token', {
      httpOnly: true,
      sameSite: 'Lax',
    });
    res.json({ message: 'Logout successful' });
  }
  
}
