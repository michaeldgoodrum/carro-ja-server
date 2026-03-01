const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  street: { type: String },
  city: { type: String, required: true },
  state: { type: String, required: true },
  cep: { type: String },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number },
  },
}, { _id: false });

const listingSchema = new mongoose.Schema({
  car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  pricePerDay: { type: Number, required: true, min: 0 },
  location: { type: locationSchema, required: true },
  availableFrom: { type: Date },
  availableTo: { type: Date },
  minRentalDays: { type: Number, default: 1, min: 1 },
  maxRentalDays: { type: Number, default: 30 },
  rules: [{ type: String }],
  isActive: { type: Boolean, default: true },
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
  },
}, { timestamps: true });

module.exports = mongoose.model('Listing', listingSchema);
