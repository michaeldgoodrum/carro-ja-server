const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  make: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  year: { type: Number, required: true, min: 1980 },
  color: { type: String, required: true, trim: true },
  licensePlate: { type: String, required: true, unique: true, uppercase: true, trim: true },
  renavam: { type: String, unique: true, sparse: true, trim: true },
  mileage: { type: Number, default: 0, min: 0 },
  transmission: { type: String, enum: ['manual', 'automatic', 'cvt'], required: true },
  fuel: {
    type: String,
    enum: ['gasoline', 'ethanol', 'flex', 'diesel', 'electric', 'hybrid'],
    required: true,
  },
  seats: { type: Number, required: true, min: 1, max: 12 },
  features: [{ type: String }],
  photos: [{ type: String }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Car', carSchema);
