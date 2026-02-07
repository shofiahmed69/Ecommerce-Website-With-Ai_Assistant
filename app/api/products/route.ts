import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/jwt';

export const dynamic = 'force-dynamic';


export async function GET(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');

    const query = category ? { category } : {};
    const products = await Product.find(query).sort({ createdAt: -1 });

    return NextResponse.json({ products });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token');

    if (!token) {
      console.log('POST /api/products - Unauthorized');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded: any = verifyToken(token.value);
    if (!decoded || decoded.role !== 'admin') {
      console.log('POST /api/products - Forbidden');
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await dbConnect();
    const body = await req.json();

    // Fix: Prevent Mass Assignment by explicitly picking allowed fields
    const { name, description, price, category, image, stock } = body;
    const productData = { name, description, price, category, image, stock };

    console.log('POST /api/products - Payload:', productData);

    const product = await Product.create(productData);
    console.log('POST /api/products - Created:', product);

    return NextResponse.json({ product, message: 'Product created' });
  } catch (error: any) {
    console.error('POST /api/products - Error:', error);
    return NextResponse.json({ error: 'Failed to create product', details: error.message }, { status: 500 });
  }
}
