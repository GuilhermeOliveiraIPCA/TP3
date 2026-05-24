const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema({
  ticker:      { type: String, required: true },
  empresa:     { type: String, required: true },
  dataCompra:  { type: String, required: true },
  quantidade:  { type: Number, required: true },
  precoCompra: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Stock', stockSchema);
