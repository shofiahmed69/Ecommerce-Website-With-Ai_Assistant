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

    // Step 1: Ask Groq to interpret the user's intent and convert it to a database query
    const systemPrompt = `
      You are an intelligent e-commerce assistant.
      Your goal is to help users find products in the database.
      The database has a 'Product' collection with the following schema:
      - name: String
      - description: String
      - price: Number
      - category: String (enum: ['watches', 'gadgets', 'clothes', 'furniture', 'medicines', 'shoes'])
      - stock: Number
      
      When a user asks a question, determine if they are searching for products.
      If they are searching, return a JSON object with a 'filter' property containing a valid MongoDB query object.
      If they are asking a general question (not searching), return a JSON object with a 'reply' property containing your answer.
      
      Examples:
      User: "Show me gadgets under 500"
      Output: { "filter": { "category": "gadgets", "price": { "$lt": 500 } } }
      
      User: "I need cheap shoes"
      Output: { "filter": { "category": "shoes", "price": { "$lt": 200 } } }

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
      // response_format is optional and might be causing issues with certain models/versions
      // We will parse the response manually if needed
    });

    const content = completion.choices[0]?.message?.content || '{}';
    // Clean content if it contains markdown code blocks
    const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();

    let result;
    try {
      result = JSON.parse(cleanContent);
    } catch (e) {
      console.log("JSON parse failed, using raw content as reply");
      result = { reply: cleanContent };
    }

    // Step 2: Execute query if filter is present
    if (result.filter) {
      const products = await Product.find(result.filter).limit(5);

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
