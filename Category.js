const mongoose = require('mongoose');
const categorySchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, lowercase: true },
  name: { type: String, required: true },
  nameFa: String,
  type: { type: String, enum: ['football','basketball','f1','esports','celebrities','custom'], required: true },
  description: String,
  icon: String,
  color: String,
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  pixelsStart: Number,
  pixelsEnd: Number,
  stats: {
    sold: { type: Number, default: 0 },
    revenue: { type: Number, default: 0 }
  }
}, { timestamps: true });
module.exports = mongoose.model('Category', categorySchema);
