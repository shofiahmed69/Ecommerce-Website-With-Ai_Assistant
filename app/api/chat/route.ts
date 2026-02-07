import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    console.log('Received message:', message);

    // Debug: Check if API key is loaded (don't log the full key)
    if (!process.env.GROQ_API_KEY) {
      console.error('GROQ_API_KEY is missing in environment variables');
      return NextResponse.json({ error: 'Server misconfiguration: Missing API Key' }, { status: 500 });
    }
    console.log('GROQ_API_KEY loaded:', process.env.GROQ_API_KEY.substring(0, 5) + '...');

    await dbConnect();

    // Step 1: Ask Groq to interpret the user's intent and convert it to structured search parameters
    const systemPrompt = `
      You are an intelligent e-commerce assistant.
      Your goal is to help users find products in our store.

      When a user asks about products, determine if they are searching for something specific.
      If they are searching, return a JSON object with a 'search' property containing these optional fields:
      - category: One of ['watches', 'gadgets', 'clothes', 'furniture', 'medicines', 'shoes']
      - maxPrice: Number
      - minPrice: Number
      - query: A string to search in product name or description
      
      If they are asking a general question (not searching), return a JSON object with a 'reply' property containing your answer.
      
      Examples:
      User: "Show me gadgets under 500"
      Output: { "search": { "category": "gadgets", "maxPrice": 500 } }
      
      User: "I need cheap shoes"
      Output: { "search": { "category": "shoes", "maxPrice": 200 } }

      User: "Looking for a luxury watch"
      Output: { "search": { "category": "watches", "query": "luxury" } }

      User: "What is the quality of your medicines?"
      Output: { "reply": "All our medicines are sourced from certified pharmaceutical companies and undergo strict quality checks." }
      
      Only return the JSON object, no other text.
    `;

    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0,
    });

    const content = completion.choices[0]?.message?.content || '{}';
    const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();

    let result;
    try {
      result = JSON.parse(cleanContent);
    } catch (e) {
      console.log("JSON parse failed, using raw content as reply");
      result = { reply: cleanContent };
    }

    // Step 2: Safely build and execute query if search parameters are present
    if (result.search) {
      const { category, maxPrice, minPrice, query } = result.search;
      const mongoFilter: Record<string, unknown> = {};

      if (category && ['watches', 'gadgets', 'clothes', 'furniture', 'medicines', 'shoes'].includes(category)) {
        mongoFilter.category = category;
      }

      if (maxPrice !== undefined || minPrice !== undefined) {
        const priceFilter: Record<string, number> = {};
        if (maxPrice !== undefined) priceFilter.$lte = Number(maxPrice);
        if (minPrice !== undefined) priceFilter.$gte = Number(minPrice);
        mongoFilter.price = priceFilter;
      }

      if (query) {
        mongoFilter.$or = [
          { name: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } }
        ];
      }

      const products = await Product.find(mongoFilter).limit(5);

      if (products.length === 0) {
        return NextResponse.json({ reply: "I couldn't find any products matching your criteria." });
      }

      // Step 3: Format the results back to natural language
      const productSummary = products.map((p: any) => `${p.name} (৳${p.price})`).join(', ');

      const summaryCompletion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: "You are a helpful assistant. Provide a friendly response recommending these products to the user." },
          { role: 'user', content: `User asked: "${message}". Found products: ${productSummary}.` },
        ],
        model: 'llama-3.3-70b-versatile',
      });

      return NextResponse.json({
        reply: summaryCompletion.choices[0]?.message?.content,
        products: products
      });
    }

    // Step 4: Return direct reply if no search needed
    return NextResponse.json({ reply: result.reply || "I'm not sure how to help with that." });

  } catch (error: any) {
    console.error('Chat error full details:', error);
    return NextResponse.json({
      error: 'Failed to process chat request',
      details: error.message
    }, { status: 500 });
  }
}
