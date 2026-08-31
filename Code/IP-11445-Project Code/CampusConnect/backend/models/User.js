const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: { type: String },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    avatar: { type: String, default: '' },
    coverPhoto: { type: String, default: '' },
    title: { type: String },
    school: { type: String },
    location: { type: String },
    about: { type: String },
    links: {
      portfolio: { type: String },
      github: { type: String },
      linkedin: { type: String },
      website: { type: String },
    },
    skills: [{ type: String }],
    experience: [
      {
        role: { type: String },
        company: { type: String },
        period: { type: String },
        location: { type: String },
        description: { type: String },
      },
    ],
    education: [
      {
        school: { type: String },
        degree: { type: String },
        period: { type: String },
        description: { type: String },
      },
    ],
    certifications: [
      {
        name: { type: String },
        issuer: { type: String },
        date: { type: String },
      },
    ],
    profileViews: { type: Number, default: 0 },
    connections: { type: Number, default: 0 },
    resetOTP: { type: String },
    resetOTPExpires: { type: Date },
    resetToken: { type: String },
    resetTokenExpires: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
