const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  reservation: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation', required: true },
  payer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'BRL' },
  method: {
    type: String,
    enum: ['credit_card', 'debit_card', 'pix', 'boleto'],
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending',
  },
  pixKey: { type: String },
  boletoUrl: { type: String },
  transactionId: { type: String, unique: true, sparse: true },
  paidAt: { type: Date },
  refundedAt: { type: Date },
  refundReason: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
