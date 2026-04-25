/**
 * Run once:  cd backend && node seed.js
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from './models/Product.js';
import dns from 'dns';

dns.setServers(["1.1.1.1", "8.8.8.8"]);
dotenv.config();

const products = [
    { name: 'Pima Cotton Essential Tee', slug: 'pima-cotton-essential-tee', description: 'Our signature tee, woven from long-staple Pima cotton for a hand feel that softens with every wash. Structured enough for a blazer, relaxed enough for the weekend.', price: 3200, originalPrice: 4500, category: 'T-Shirts', images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80'], stock: 45, material: '100% Supima Cotton, 180 GSM', origin: 'Pakistan', isFeatured: true, rating: 4.8, numReviews: 62 },
    { name: 'Mercerised Crew Tee', slug: 'mercerised-crew-tee', description: 'A mercerisation process gives this tee a natural lustre that rivals fine linen. Breathes in Karachi summers, wears beautifully through Lahore winters.', price: 3800, category: 'T-Shirts', images: ['https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&q=80'], stock: 30, material: 'Mercerised Egyptian Cotton, 200 GSM', origin: 'Pakistan', isFeatured: true, rating: 4.6, numReviews: 28 },
    { name: 'Slub Linen-Cotton Tee', slug: 'slub-linen-cotton-tee', description: 'Natural slub texture gives each piece a unique character. Lightweight and breathable.', price: 4200, category: 'T-Shirts', images: ['https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80'], stock: 20, material: '55% Linen · 45% Cotton', origin: 'Pakistan', isFeatured: false, rating: 4.5, numReviews: 19 },
    { name: 'Relaxed Fit Pocket Tee', slug: 'relaxed-fit-pocket-tee', description: 'A slightly oversized silhouette with a single chest pocket. Brushed inside for a fleece-soft touch.', price: 2800, originalPrice: 3500, category: 'T-Shirts', images: ['https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&q=80'], stock: 38, material: 'Brushed Combed Cotton, 220 GSM', origin: 'Pakistan', isFeatured: false, rating: 4.4, numReviews: 34 },
    { name: 'Classic Piqué Polo', slug: 'classic-pique-polo', description: 'The benchmark polo. Piqué weave that breathes in heat and resists wrinkles through a long day — from the office to the dinner table.', price: 4800, originalPrice: 6200, category: 'Polo Shirts', images: ['https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=600&q=80'], stock: 25, material: '100% Pima Cotton Piqué, 220 GSM', origin: 'Pakistan', isFeatured: true, rating: 4.9, numReviews: 87 },
    { name: 'Merino Wool Polo', slug: 'merino-wool-polo', description: 'Superfine 18.5-micron Merino. Naturally temperature-regulating, wrinkle-resistant, refined enough for the finest settings.', price: 7500, category: 'Polo Shirts', images: ['https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&q=80'], stock: 12, material: '100% Superfine Merino Wool, 18.5 micron', origin: 'Pakistan', isFeatured: true, rating: 5.0, numReviews: 14 },
    { name: 'Slim Fit Stretch Polo', slug: 'slim-fit-stretch-polo', description: '4% elastane weave gives a precise fit that moves with you. Slim through the chest without pulling.', price: 5200, category: 'Polo Shirts', images: ['https://images.unsplash.com/photo-1622470953794-aa9c70b0fb9d?w=600&q=80'], stock: 22, material: 'Cotton-Elastane Piqué, 4% stretch', origin: 'Pakistan', isFeatured: false, rating: 4.7, numReviews: 31 },
    { name: 'Linen Blend Polo', slug: 'linen-blend-polo', description: 'The summer polo. Linen-dominant for exceptional breathability. Looks better slightly rumpled.', price: 5800, originalPrice: 7000, category: 'Polo Shirts', images: ['https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&q=80'], stock: 18, material: '60% Linen · 40% Cotton', origin: 'Pakistan', isFeatured: false, rating: 4.6, numReviews: 22 },
];

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅  MongoDB connected');
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log(`✅  Seeded ${products.length} products`);
    await mongoose.disconnect();
    process.exit(0);
}
seed().catch(err => {
    console.error('❌', err.message);
    process.exit(1);
});