require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');

const hubsData = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Sorting Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Rajkot Maintenance Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

async function seedDatabase() {
  try {
    await connectDB();

    // Seed hubs if none exist, or upsert by name
    for (const hubData of hubsData) {
      await Hub.findOneAndUpdate(
        { name: hubData.name },
        { $setOnInsert: hubData },
        { upsert: true, new: true }
      );
    }

    // Create test agent account through seed script (never via public registration)
    const agentEmail = 'agent@swiftparcel.com';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      await Customer.create({
        name: 'Agent Vikram',
        email: agentEmail,
        password: 'password123',
        phone: '9876500001',
        role: 'agent',
      });
    }

    // Create a test customer account for convenience
    const customerEmail = 'shubham@swiftparcel.com';
    const existingCustomer = await Customer.findOne({ email: customerEmail });
    if (!existingCustomer) {
      await Customer.create({
        name: 'Shubham Pansuriya',
        email: customerEmail,
        password: 'password123',
        phone: '9876543210',
        role: 'customer',
      });
    }

    console.log('Seed completed successfully!');
    console.log('Hubs count:', await Hub.countDocuments());
    console.log('Agent login: agent@swiftparcel.com / password123');
    console.log('Customer login: shubham@swiftparcel.com / password123');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase();
