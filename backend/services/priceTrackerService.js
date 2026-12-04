import Groq from 'groq-sdk';

const getGroq = () => {
  if (!process.env.GROQ_API_KEY) throw new Error('GROQ_API_KEY not configured');
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
};

const buildPricePrompt = (productData) => `You are a product price research assistant. Based on the following product details, generate realistic price comparison data across major e-commerce platforms.

Product Name: ${productData.name || 'Unknown'}
Category: ${productData.category || 'General'}
Description: ${productData.description || ''}
Price (if known): ${productData.price || 'Not specified'}

Generate price listings for this product (or very similar products) across these platforms:
1. Amazon India
2. Flipkart
3. Myntra
4. Snapdeal
5. Croma / Reliance Digital

For each platform, provide:
- platform: Platform name
- productTitle: The exact product listing title on that platform
- price: Price in Indian Rupees INR (number only, no symbol). Use realistic Indian market prices.
- originalPrice: Original/MRP price before discount in INR (number only)
- rating: Rating out of 5 (e.g., 4.3)
- reviews: Number of reviews (number only)
- inStock: true/false
- delivery: Estimated delivery time (e.g., "2-3 days", "Free 1-day delivery")
- seller: Seller name
- tags: Array of 2-3 tags like ["Best Seller", "Prime"] or ["Top Rated", "Free Shipping"]
- imageUrl: Leave as empty string
- productUrl: A realistic search URL for the product on that platform

IMPORTANT: Return ONLY valid JSON array. No markdown, no code blocks, no explanation. Just the raw JSON array. All prices MUST be in Indian Rupees (INR).
Example format:
[{"platform":"Amazon India","productTitle":"...","price":2499,"originalPrice":3999,"rating":4.5,"reviews":1234,"inStock":true,"delivery":"Free 2-day delivery","seller":"...","tags":["Best Seller","Prime"],"imageUrl":"","productUrl":"https://amazon.in/s?k=..."}]`;

export const trackPrices = async (productData) => {
  const groq = getGroq();
  const completion = await groq.chat.completions.create({
    messages: [{ role: 'user', content: buildPricePrompt(productData) }],
    model: 'openai/gpt-oss-120b',
    temperature: 0.7,
    max_tokens: 2000,
  });

  const raw = completion.choices[0]?.message?.content?.trim();
  if (!raw) throw new Error('No response from AI');

  // Clean and parse
  let cleaned = raw;
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/```json?\n?/g, '').replace(/```$/g, '').trim();
  }

  try {
    const prices = JSON.parse(cleaned);
    if (!Array.isArray(prices)) throw new Error('Invalid format');

    // Generate placeholder image URLs based on product name
    const productName = encodeURIComponent(productData.name || 'product');
    return prices.map((item, i) => ({
      ...item,
      price: Number(item.price) || 0,
      originalPrice: Number(item.originalPrice) || 0,
      rating: Number(item.rating) || 0,
      reviews: Number(item.reviews) || 0,
      inStock: item.inStock !== false,
      tags: Array.isArray(item.tags) ? item.tags : [],
      imageUrl: `https://ui-avatars.com/api/?name=${productName}&background=random&size=200&bold=true&format=svg`,
    }));
  } catch (e) {
    throw new Error('Failed to parse price data');
  }
};
