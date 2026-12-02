const dotenv = require('dotenv');
const connectDB = require('./config/db');
const seedMockData = require('./utils/seedMockData');

dotenv.config();

const importData = async () => {
  try {
    await connectDB();
    const result = await seedMockData({ reset: true });
    console.log('Mock Data Imported!', result);
    process.exit(0);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

importData();
