'use client';

import { useCart } from '@/context/CartContext';
import { Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function CartPage() {
  const { cart, removeFromCart, clearCart, total } = useCart();

  if (cart.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-lg shadow-sm mt-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
        <p className="text-gray-600 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link 
          href="/"
          className="bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700 transition-colors inline-block"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mt-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Shopping Cart</h1>
      
      <div className="space-y-6">
        {cart.map((item) => (
          <div key={item._id} className="flex flex-col sm:flex-row items-center border-b pb-6 last:border-0 last:pb-0">
            <img src={item.image} alt={item.name} className="w-24 h-24 object-cover rounded-md mb-4 sm:mb-0 sm:mr-6" />
            
            <div className="flex-grow text-center sm:text-left">
              <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
              <p className="text-indigo-600 font-medium">৳{item.price}</p>
            </div>

            <div className="flex items-center mt-4 sm:mt-0">
              <span className="bg-gray-100 px-3 py-1 rounded-md text-gray-700 mr-6">
                Qty: {item.quantity}
              </span>
              <button
                onClick={() => removeFromCart(item._id)}
                className="text-red-500 hover:text-red-700 transition-colors p-2"
                aria-label="Remove item"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 border-t pt-8">
        <div className="flex justify-between items-center mb-6">
          <span className="text-lg font-medium text-gray-700">Total</span>
          <span className="text-3xl font-bold text-gray-900">৳{total.toFixed(2)}</span>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-end">
          <button
            onClick={clearCart}
            className="px-6 py-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Clear Cart
          </button>
          <button
            className="px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors font-medium"
            onClick={() => alert('Checkout functionality coming soon!')}
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
