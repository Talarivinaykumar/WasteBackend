const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./src/models/User');

const deleteUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const email = 'tvk22301@gmail.com';
        
        const result = await User.deleteOne({ email });
        
        if (result.deletedCount > 0) {
            console.log(`Successfully deleted user: ${email}`);
        } else {
            console.log(`No user found with email: ${email}`);
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

deleteUser();
