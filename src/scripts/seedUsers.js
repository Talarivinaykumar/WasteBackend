const mongoose = require('mongoose');
const User = require('../models/User');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wastetowonder');
        console.log('Connected to MongoDB for seeding users...');

        // Clear existing dummy users to avoid duplicates
        await User.deleteMany({ email: { $in: ['admin@wastetowonder.com', 'user@example.com', 'seller@example.com'] } });

        const users = [
            {
                name: 'System Admin',
                email: 'admin@wastetowonder.com',
                password: 'admin123',
                role: 'admin',
                verified: true,
                status: 'active'
            },
            {
                name: 'John Buyer',
                email: 'user@example.com',
                password: 'user123',
                role: 'buyer',
                phone: '9876543210',
                verified: true,
                status: 'active'
            },
            {
                name: 'Jane Seller',
                email: 'seller@example.com',
                password: 'seller123',
                role: 'seller',
                phone: '9000000000',
                verified: true,
                status: 'active'
            }
        ];

        for (const u of users) {
            await User.create(u);
            console.log(`Created user: ${u.email}`);
        }

        console.log('User seeding completed successfully!');
        process.exit();
    } catch (error) {
        console.error('Error seeding users:', error);
        process.exit(1);
    }
};

seedUsers();
