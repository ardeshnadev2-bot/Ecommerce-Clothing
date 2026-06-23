const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const Product = require('../backend/models/Product');

const checkDb = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/fashionkart';
    console.log('Connecting to:', dbUri);
    await mongoose.connect(dbUri);
    console.log('Connected!');

    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    console.log('Product counts by category in DB:', counts);

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
  }
};

checkDb();
