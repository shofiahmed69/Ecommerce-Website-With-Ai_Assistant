'use client';

import { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  products?: any[];
}

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! I can help you find products. Try asking "Show me gadgets under 500" or "I need comfortable shoes".' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToCart } = useCart();

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await res.json();

      if (data.error) {
        throw new Error(data.details || data.error);
      }

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.reply || "Sorry, I couldn't generate a response.",
        products: data.products
      }]);
    } catch (error) {
      console.error("Frontend Chat Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error. Please check the console/logs." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 p-4 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-all z-[9999] ${isOpen ? 'hidden' : 'block'}`}
        style={{ backgroundColor: '#4F46E5', color: '#ffffff' }}
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[500px] bg-white rounded-xl shadow-2xl flex flex-col z-[9999] border-2 border-indigo-100">
          {/* Header */}
          <div className="bg-indigo-600 p-4 rounded-t-xl flex justify-between items-center text-white" style={{ backgroundColor: '#4F46E5' }}>
            <h3 className="font-semibold">AI Assistant</h3>
            <button onClick={() => setIsOpen(false)} className="hover:bg-indigo-700 p-1 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-none'
                    : 'bg-gray-200 text-gray-900 rounded-bl-none'
                    }`}
                  style={{
                    backgroundColor: msg.role === 'user' ? '#4F46E5' : '#E5E7EB',
                    color: msg.role === 'user' ? '#ffffff' : '#111827'
                  }}
                >
                  {msg.content}
                </div>

                {/* Product Recommendations */}
                {msg.products && msg.products.length > 0 && (
                  <div className="mt-2 space-y-2 w-full max-w-[85%]">
                    {msg.products.map((product: any) => (
                      <div key={product._id} className="bg-white border rounded-lg p-2 flex gap-2 shadow-sm">
                        <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate">{product.name}</p>
                          <p className="text-xs text-indigo-600 font-bold">৳{product.price}</p>
                        </div>
                        <button
                          onClick={() => addToCart(product)}
                          className="text-xs bg-gray-900 text-white px-2 py-1 rounded self-center"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center space-x-2 text-gray-400 text-sm pl-2">
                <div className="animate-bounce">●</div>
                <div className="animate-bounce delay-100">●</div>
                <div className="animate-bounce delay-200">●</div>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-4 border-t">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything..."
                className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-gray-900 placeholder-gray-500"
                style={{ color: '#000000', backgroundColor: '#ffffff' }}
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
