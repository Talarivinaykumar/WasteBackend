const mongoose = require('mongoose');
const Category = require('../models/Category');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const categoriesData = [
    { name: 'Home appliances', icon: 'home-outline', subCategories: ['Oven', 'RO', 'Induction', 'Press', 'Gas', 'Chimney', 'Mixi', 'Toaster', 'AC', 'Fridge', 'Washing Machine', 'Fan', 'Gyser'] },
    { name: 'Furniture, Home & Garden', icon: 'couch-outline', subCategories: ['Sofa', 'Bed', 'Table', 'Chair'] },
    { name: 'Clothing & Accessories', icon: 'shirt-outline', subCategories: ['Shirt', 'Dress', 'Shoes', 'Bag'] },
    { name: 'Pet', icon: 'paw-outline', subCategories: ['Dog', 'Cat', 'Food', 'Toys'] },
    { name: 'Cars & Vehicles', icon: 'car-outline', subCategories: ['Car', 'Bike', 'Scooter', 'Accessories'] },
    { name: 'Office Electronics', icon: 'headset-outline', subCategories: ['Headphones', 'Speaker', 'Charger', 'Cable'] },
    { name: 'Mobile Phones & Tablets', icon: 'phone-portrait-outline', subCategories: ['iPhone', 'Android', 'iPad', 'Tablet'] },
    { name: 'Lab instruments', icon: 'flask-outline', subCategories: ['Microscope', 'Beaker', 'Test Tube'] }
];

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wastetowonder');
        console.log('Connected to MongoDB for seeding...');
        
        await Category.deleteMany();
        console.log('Cleared existing categories.');

        for (const cat of categoriesData) {
            const mainCat = await Category.create({
                name: cat.name,
                icon: cat.icon,
                type: 'main'
            });
            console.log(`Created Main Category: ${mainCat.name}`);

            for (const sub of cat.subCategories) {
                await Category.create({
                    name: sub,
                    type: 'sub',
                    parentId: mainCat._id
                });
            }
        }

        console.log('Seeded hierarchical categories successfully!');
        process.exit();
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
}

seed();
