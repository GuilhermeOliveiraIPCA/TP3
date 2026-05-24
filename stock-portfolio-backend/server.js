require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Stock = require('./models/Stock');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB ligado!'))
  .catch(err => console.error('Erro MongoDB:', err));

app.get('/api/carteira', async (req, res) => {
  try {
    const stocks = await Stock.find().sort({ createdAt: 1 });
    res.json(stocks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/carteira', async (req, res) => {
  try {
    const stock = new Stock(req.body);
    await stock.save();
    res.status(201).json(stock);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/carteira/:id', async (req, res) => {
  try {
    await Stock.findByIdAndDelete(req.params.id);
    res.json({ message: 'Removido com sucesso' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/carteira/importar', async (req, res) => {
  try {
    await Stock.deleteMany({});
    const stocks = await Stock.insertMany(req.body.carteira);
    res.json(stocks);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor a correr em http://localhost:${PORT}`));
