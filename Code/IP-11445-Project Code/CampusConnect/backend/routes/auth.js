const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const jwtSecret = process.env.JWT_SECRET || 'change_this_secret';
const crypto = require('crypto')
const { sendMail } = require('../utils/mailer')

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

function generateResetToken() {
  return crypto.randomBytes(32).toString('hex')
}

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    user = new User({ name, email, password: hashed });
    await user.save();

    const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, email: user.email, name: user.name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, email: user.email, name: user.name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Protected route example
const authMiddleware = require('../middleware/auth')

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json({ user })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/me', authMiddleware, async (req, res) => {
  try {
    const updateData = {
      name: req.body.name,
      avatar: req.body.avatar || '',
      coverPhoto: req.body.coverPhoto || '',
      title: req.body.title,
      school: req.body.school,
      location: req.body.location,
      about: req.body.about,
      links: {
        portfolio: req.body.links?.portfolio || '',
        github: req.body.links?.github || '',
        linkedin: req.body.links?.linkedin || '',
        website: req.body.links?.website || '',
      },
      skills: Array.isArray(req.body.skills) ? req.body.skills : [],
      experience: Array.isArray(req.body.experience) ? req.body.experience : [],
      education: Array.isArray(req.body.education) ? req.body.education : [],
      certifications: Array.isArray(req.body.certifications) ? req.body.certifications : [],
    }

    const user = await User.findByIdAndUpdate(req.user.id, updateData, { new: true, runValidators: true }).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json({ user })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Forgot password - request OTP
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body
    if (!email) return res.status(400).json({ message: 'Email required' })
    let user = await User.findOne({ email: email.toLowerCase().trim() })

    if (!user) {
      console.log(`[OTP Request] Account for ${email} not found in database.`);
      return res.status(400).json({ message: 'No account found with this email address. Please sign up first.' })
    }

    const otp = generateOTP()
    const salt = await bcrypt.genSalt(10)
    user.resetOTP = await bcrypt.hash(otp, salt)
    user.resetOTPExpires = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    await user.save()

    console.log(`🔑 [OTP Generated] Email: ${email} | OTP: ${otp}`)

    // send email via SMTP
    try {
      await sendMail({
        to: email,
        subject: 'Your CampusConnect Password Reset OTP',
        text: `Your CampusConnect OTP is ${otp}`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f6f9;">
            <div style="max-width: 500px; margin: auto; background: white; padding: 24px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
              <h2 style="color: #2563eb; margin-top: 0;">CampusConnect Password Reset</h2>
              <p>Hello,</p>
              <p>Your One-Time Password (OTP) to reset your password is:</p>
              <div style="font-size: 32px; font-weight: bold; color: #1e293b; letter-spacing: 4px; padding: 12px 0; text-align: center; background: #eff6ff; border-radius: 8px; margin: 16px 0;">${otp}</div>
              <p style="font-size: 12px; color: #64748b;">This OTP will expire in 10 minutes. If you did not request this, please ignore this message.</p>
            </div>
          </div>
        `,
      })
    } catch (err) {
      console.error('📧 Email send failed:', err)
    }

    res.json({ message: 'An OTP has been sent to your email address.' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP required' })
    const user = await User.findOne({ email })
    if (!user) return res.status(400).json({ message: 'Invalid OTP' })
    if (!user.resetOTP) return res.status(400).json({ message: 'Invalid OTP' })
    if (user.resetOTPExpires < Date.now()) return res.status(400).json({ message: 'OTP expired' })

    const match = await bcrypt.compare(otp, user.resetOTP)
    if (!match) return res.status(400).json({ message: 'Invalid OTP' })

    // generate a one-time resetToken (return plain to client, store hashed)
    const resetTokenPlain = generateResetToken()
    const salt = await bcrypt.genSalt(10)
    user.resetToken = await bcrypt.hash(resetTokenPlain, salt)
    user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000) // 30 minutes
    // clear OTP
    user.resetOTP = undefined
    user.resetOTPExpires = undefined
    await user.save()

    res.json({ resetToken: resetTokenPlain })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Reset password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, password, resetToken } = req.body
    if (!email || !password || !resetToken) return res.status(400).json({ message: 'Email, password and reset token required' })
    const user = await User.findOne({ email })
    if (!user || !user.resetToken) return res.status(400).json({ message: 'Invalid or expired reset token' })
    if (user.resetTokenExpires < Date.now()) return res.status(400).json({ message: 'Reset token expired' })

    const match = await bcrypt.compare(resetToken, user.resetToken)
    if (!match) return res.status(400).json({ message: 'Invalid or expired reset token' })

    const salt = await bcrypt.genSalt(10)
    user.password = await bcrypt.hash(password, salt)
    user.resetToken = undefined
    user.resetTokenExpires = undefined
    await user.save()

    res.json({ message: 'Password updated' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router;
