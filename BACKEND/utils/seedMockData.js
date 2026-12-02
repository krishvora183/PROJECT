const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const ServiceRequest = require('../models/ServiceRequest');
const Complaint = require('../models/Complaint');
const mockProducts = require('../data/products');

/**
 * Seeds realistic Shiv Electricals mock data for both Customer and Admin views.
 * When reset=false (default for API endpoint), preserves existing accounts and avoids duplicates.
 */
const seedMockData = async ({ reset = false } = {}) => {
  if (reset) {
    await Order.deleteMany({});
    await ServiceRequest.deleteMany({});
    await Complaint.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});
  }

  // 1. Ensure default admin and demo customer exist
  const defaultUsers = [
    {
      name: 'Store Admin',
      email: 'admin@electricalstore.com',
      password: 'Admin@1234',
      role: 'admin',
    },
    {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'customer',
    },
    {
      name: 'Priya Sharma',
      email: 'priya@example.com',
      password: 'password123',
      role: 'customer',
    },
  ];

  let usersCreated = 0;
  for (const u of defaultUsers) {
    const existing = await User.findOne({ email: u.email });
    if (!existing) {
      await User.create(u);
      usersCreated++;
    }
  }

  // 2. Ensure mock products exist (deduplicated by name)
  let productsCreated = 0;
  for (const p of mockProducts) {
    const existing = await Product.findOne({ name: p.name });
    if (!existing) {
      await Product.create(p);
      productsCreated++;
    }
  }

  const allProducts = await Product.find({});
  const customers = await User.find({ role: 'customer' });

  let ordersCreated = 0;
  let servicesCreated = 0;
  let complaintsCreated = 0;

  if (allProducts.length >= 3 && customers.length > 0) {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    // Seed sample orders, service requests, and complaints for any customer with no orders yet
    for (const customer of customers) {
      const existingOrderCount = await Order.countDocuments({ user: customer._id });
      if (existingOrderCount === 0) {
        const p1 = allProducts[0];
        const p2 = allProducts[2] || allProducts[0];
        const p3 = allProducts[6] || allProducts[0];

        const order1 = await Order.create({
          user: customer._id,
          orderItems: [
            { name: p1.name, qty: 2, image: p1.image, price: p1.price, product: p1._id },
            { name: p2.name, qty: 1, image: p2.image, price: p2.price, product: p2._id },
          ],
          shippingAddress: {
            address: '42 MG Road, Navrangpura',
            city: 'Ahmedabad',
            postalCode: '380009',
          },
          paymentMethod: 'Razorpay Online',
          totalPrice: Number(((p1.price * 2 + p2.price) * 1.1).toFixed(2)),
          isPaid: true,
          paidAt: new Date(now - 10 * dayMs),
          isDelivered: true,
          deliveredAt: new Date(now - 6 * dayMs),
        });

        const order2 = await Order.create({
          user: customer._id,
          orderItems: [
            { name: p3.name, qty: 1, image: p3.image, price: p3.price, product: p3._id },
          ],
          shippingAddress: {
            address: '15 Ring Road, Satellite',
            city: 'Ahmedabad',
            postalCode: '380015',
          },
          paymentMethod: 'Cash on Delivery',
          totalPrice: Number((p3.price * 1.1).toFixed(2)),
          isPaid: false,
          isDelivered: false,
        });

        ordersCreated += 2;

        const existingServiceCount = await ServiceRequest.countDocuments({ user: customer._id });
        if (existingServiceCount === 0) {
          await ServiceRequest.create([
            {
              user: customer._id,
              serviceType: 'installation',
              description: `Product/Order ID: ${order2._id}\nPreferred Date: 2026-12-08\nNeed technician for BLDC ceiling fan installation and wiring check.`,
              status: 'Pending',
            },
            {
              user: customer._id,
              serviceType: 'maintenance',
              description: `Product/Order ID: ${order1._id}\nPreferred Date: 2026-12-01\nAnnual MCB panel inspection and smart bulb pairing.`,
              status: 'In Progress',
            },
          ]);
          servicesCreated += 2;
        }

        const existingComplaintCount = await Complaint.countDocuments({ user: customer._id });
        if (existingComplaintCount === 0) {
          await Complaint.create([
            {
              user: customer._id,
              relatedId: order1._id.toString(),
              description: 'Subject: Packaging slightly dented on arrival\nCategory: delivery\n\nOuter carton had a dent, though product works fine. Requesting better padding.',
              status: 'Open',
            },
          ]);
          complaintsCreated += 1;
        }
      }
    }
  }

  return {
    usersCreated,
    productsCreated,
    ordersCreated,
    servicesCreated,
    complaintsCreated,
    totals: {
      users: await User.countDocuments(),
      products: await Product.countDocuments(),
      orders: await Order.countDocuments(),
      services: await ServiceRequest.countDocuments(),
      complaints: await Complaint.countDocuments(),
    },
  };
};

module.exports = seedMockData;
