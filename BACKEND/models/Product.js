const mongoose = require('mongoose');

const productSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    image: { type: String }, // URL to image
    category: { type: String, required: true },
    countInStock: { type: Number, required: true, default: 0 },
    barcode: { type: String, default: '' },
    features: { type: [String], default: [] },
    specifications: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const Product = mongoose.model('Product', productSchema);
module.exports = Product;
