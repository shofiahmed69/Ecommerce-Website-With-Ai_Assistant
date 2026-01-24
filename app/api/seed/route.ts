import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Product from '@/models/Product';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    await dbConnect();

    // 1. Create/Update Admin
    const adminEmail = 'shofi12@gmail.com';
    const adminExists = await User.findOne({ email: adminEmail });
    
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('shofi12', salt);
      
      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
      });
    } else {
      // Update existing admin password if needed
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('shofi12', salt);
      await User.findOneAndUpdate({ email: adminEmail }, { password: hashedPassword });
    }

    // 2. Create 100 Products
    // First, clear existing products to ensure clean slate with new categories
    await Product.deleteMany({});

    const products = [];
    const categories = ['watches', 'gadgets', 'clothes', 'furniture', 'medicines', 'shoes'];
    const images = {
      watches: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=300&h=300',
      gadgets: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=300&h=300',
      clothes: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&q=80&w=300&h=300',
      furniture: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=300&h=300',
      medicines: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=300&h=300',
      shoes: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=300&h=300'
    };

    const adjectives = ['Premium', 'High-Quality', 'Durable', 'Stylish', 'Modern', 'Classic', 'Essential', 'Luxury', 'Affordable', 'Exclusive'];

    for (let i = 1; i <= 100; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
      
      products.push({
        name: `${adjective} ${category.charAt(0).toUpperCase() + category.slice(1)} Item ${i}`,
        description: `This is a high-quality ${category} product. ${adjective} design and built to last. Perfect for your needs.`,
        price: Math.floor(Math.random() * 900) + 100, // Price between 100 and 1000
        category: category,
        image: images[category as keyof typeof images],
        stock: Math.floor(Math.random() * 50) + 1,
      });
    }

    await Product.insertMany(products);

    return NextResponse.json({ message: 'Database seeded successfully with 100 products' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to seed database', details: String(error) }, { status: 500 });
  }
}
