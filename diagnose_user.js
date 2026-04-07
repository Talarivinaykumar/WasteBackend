const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./src/models/User');

const checkUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const email = 'tvk22301@gmail.com';
        const phone = '8106865580';

        const userByEmail = await User.findOne({ email });
        const userByPhone = await User.findOne({ phone });

        console.log('--- Diagnosis ---');
        if (userByEmail) {
            console.log(`Found user by email: ${userByEmail.name} (${userByEmail.email})`);
        } else {
            console.log(`No user found with email: ${email}`);
        }

        if (userByPhone) {
            console.log(`Found user by phone: ${userByPhone.name} (${userByPhone.phone})`);
        } else {
            console.log(`No user found with phone: ${phone}`);
        }
        console.log('-----------------');

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkUser();
