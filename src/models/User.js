const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const addressSchema = new mongoose.Schema({
  street: { type: String },
  number: { type: String },
  complement: { type: String },
  neighborhood: { type: String },
  city: { type: String, required: true },
  state: { type: String, required: true },
  cep: { type: String },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  cpf: { type: String, unique: true, sparse: true, trim: true },
  phone: { type: String, trim: true },
  profilePicture: { type: String },
  dateOfBirth: { type: Date },
  address: { type: addressSchema },
  driverLicense: {
    number: { type: String },
    expiresAt: { type: Date },
    category: { type: String },
  },
  role: { type: String, enum: ['renter', 'owner', 'admin'], default: 'renter' },
  isVerified: { type: Boolean, default: false },
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
  },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
