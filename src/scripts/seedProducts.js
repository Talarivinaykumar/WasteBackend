const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

// Fix dotenv path
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Explicit requires
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');

const seedProducts = async () => {
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wastetowonder';
        console.log(`Connecting to ${mongoUri}...`);
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB for product seeding...');

        // 1. Get a seller
        const seller = await User.findOne({ role: 'seller' }) || await User.findOne({ role: 'admin' });
        
        // 2. Get categories and subcategories
        const mainCategories = await Category.find({ type: 'main' });
        
        if (!seller || mainCategories.length === 0) {
            console.log('Seller or categories not found. Seed them first.');
            process.exit(1);
        }

        // 3. Clear existing products
        await Product.deleteMany({});

        // 4. Create sample products with subcategories
        const productsToInsert = [];
        
        for (const mainCat of mainCategories) {
            const subCat = await Category.findOne({ type: 'sub', parentId: mainCat._id });
            if (subCat) {
                productsToInsert.push({
                    title: `Excellent ${subCat.name} for Sale`,
                    description: `This is a high-quality ${subCat.name} from the ${mainCat.name} category.`,
                    price: Math.floor(Math.random() * 5000) + 500,
                    location: 'Bhuj, Gujarat',
                    category: mainCat._id,
                    subCategory: subCat._id,
                    sellerId: seller._id,
                    condition: 'Used',
                    images: [`https://picsum.photos/seed/${subCat.name}/800/600`],
                    featured: true,
                    status: 'approved'
                });
            }
        }

        if (productsToInsert.length === 0) {
            console.log('No subcategories found to associate products with.');
            process.exit(1);
        }

        const createdProducts = await Product.insertMany(productsToInsert);
        console.log(`Successfully seeded ${createdProducts.length} products!`);

        process.exit(0);
    } catch (err) {
        console.error('Seeding products failed:', err);
        process.exit(1);
    }
};

seedProducts();
