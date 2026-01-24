import ProductCard from '@/components/ProductCard';
import Link from 'next/link';

async function getProducts(category?: string) {
  const url = category 
    ? `${process.env.NEXT_PUBLIC_APP_URL}/api/products?category=${category}`
    : `${process.env.NEXT_PUBLIC_APP_URL}/api/products`;
  
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return data.products || [];
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return [];
  }
}

export default async function Home({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const products = await getProducts(category);

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4 md:mb-0">
          {category ? `${category.charAt(0).toUpperCase() + category.slice(1)}` : 'All Products'}
        </h1>
        
        <div className="flex space-x-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
          <Link 
            href="/"
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${!category ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border'}`}
          >
            All
          </Link>
          <Link 
            href="/?category=watches"
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${category === 'watches' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border'}`}
          >
            Watches
          </Link>
          <Link 
            href="/?category=gadgets"
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${category === 'gadgets' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border'}`}
          >
            Gadgets
          </Link>
          <Link 
            href="/?category=clothes"
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${category === 'clothes' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border'}`}
          >
            Clothes
          </Link>
          <Link 
            href="/?category=furniture"
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${category === 'furniture' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border'}`}
          >
            Furniture
          </Link>
          <Link 
            href="/?category=medicines"
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${category === 'medicines' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border'}`}
          >
            Medicines
          </Link>
          <Link 
            href="/?category=shoes"
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${category === 'shoes' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border'}`}
          >
            Shoes
          </Link>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-lg shadow-sm">
          <p className="text-gray-500 text-lg">No products found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product: any) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
