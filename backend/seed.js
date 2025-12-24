// Direct database seeding script
const mongoose = require('mongoose');
const User = require('./models/User');
const Account = require('./models/Account');
const Transaction = require('./models/Transaction');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/banking_system');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Account.deleteMany({});
    await Transaction.deleteMany({});
    console.log('Cleared existing data');

    // Create sample users
    const users = [
      {
        fullName: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        phone: '+1234567890',
        dateOfBirth: new Date('1990-01-01'),
        address: {
          street: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        }
      },
      {
        fullName: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        phone: '+1987654321',
        dateOfBirth: new Date('1992-05-15'),
        address: {
          street: '456 Oak Ave',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90001',
          country: 'USA'
        }
      }
    ];

    // Hash passwords and create users
    for (let userData of users) {
      const salt = await bcrypt.genSalt(10);
      userData.password = await bcrypt.hash(userData.password, salt);
    }

    const createdUsers = await User.insertMany(users);
    console.log('Created sample users');

    // Create sample accounts
    const accounts = [
      {
        userId: createdUsers[0]._id,
        accountType: 'checking',
        balance: 5000.00,
        accountNumber: 'AC' + Date.now() + '001'
      },
      {
        userId: createdUsers[0]._id,
        accountType: 'savings',
        balance: 15000.00,
        accountNumber: 'AC' + Date.now() + '002'
      },
      {
        userId: createdUsers[1]._id,
        accountType: 'checking',
        balance: 8000.00,
        accountNumber: 'AC' + Date.now() + '003'
      }
    ];

    const createdAccounts = await Account.insertMany(accounts);
    console.log('Created sample accounts');

    // Create sample transactions
    const transactions = [
      {
        fromAccount: createdAccounts[0]._id,
        transactionType: 'deposit',
        amount: 1000.00,
        description: 'Initial deposit',
        status: 'completed'
      },
      {
        fromAccount: createdAccounts[0]._id,
        toAccount: createdAccounts[2]._id,
        transactionType: 'transfer',
        amount: 500.00,
        description: 'Transfer to Jane',
        status: 'completed'
      },
      {
        fromAccount: createdAccounts[1]._id,
        transactionType: 'withdrawal',
        amount: 200.00,
        description: 'ATM withdrawal',
        status: 'completed'
      },
      {
        fromAccount: createdAccounts[2]._id,
        transactionType: 'deposit',
        amount: 1500.00,
        description: 'Salary deposit',
        status: 'completed'
      }
    ];

    await Transaction.insertMany(transactions);
    console.log('Created sample transactions');

    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();