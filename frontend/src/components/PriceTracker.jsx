import { useState } from 'react';
import api from '../api';
import { DollarSign, Loader2, Star, ExternalLink, TrendingDown, TrendingUp, Package, Truck, Tag, ShoppingCart, Sparkles, ArrowUpDown } from 'lucide-react';

const formatINR = (num) => '₹' + Number(num).toLocaleString('en-IN', { maximumFractionDigits: 0 });

const platformColors = {
  'Amazon India': { bg: 'from-orange-500 to-yellow-500', light: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-600', border: 'border-orange-200 dark:border-orange-800' },
  Flipkart: { bg: 'from-blue-500 to-blue-600', light: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600', border: 'border-blue-200 dark:border-blue-800' },
  Myntra: { bg: 'from-pink-500 to-rose-500', light: 'bg-pink-50 dark:bg-pink-900/20', text: 'text-pink-600', border: 'border-pink-200 dark:border-pink-800' },
  Snapdeal: { bg: 'from-red-500 to-red-600', light: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-600', border: 'border-red-200 dark:border-red-800' },
  'Croma / Reliance Digital': { bg: 'from-green-600 to-teal-600', light: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-600', border: 'border-green-200 dark:border-green-800' },
};

const defaultColor = { bg: 'from-gray-500 to-gray-600', light: 'bg-gray-50 dark:bg-gray-900/20', text: 'text-gray-600', border: 'border-gray-200 dark:border-gray-800' };

function StarRating({ rating }) {
  const stars = [];
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  for (let i = 0; i < 5; i++) {
    if (i < full) {
      stars.push(<Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />);
    } else if (i === full && half) {
      stars.push(<Star key={i} className="w-3 h-3 fill-yellow-400/50 text-yellow-400" />);
    } else {
      stars.push(<Star key={i} className="w-3 h-3 text-gray-300 dark:text-gray-600" />);
    }
  }
  return <div className="flex items-center gap-0.5">{stars}</div>;
}

function PriceCard({ item, lowestPrice }) {
  const colors = platformColors[item.platform] || defaultColor;
  const discount = item.originalPrice > item.price
    ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
    : 0;
  const isLowest = item.price === lowestPrice && item.price > 0;

  return (
    <div className={`bg-white dark:bg-gray-900 rounded-2xl border ${isLowest ? 'border-green-300 dark:border-green-700 ring-2 ring-green-100 dark:ring-green-900/30' : 'border-gray-100 dark:border-gray-800'} p-5 card-hover relative overflow-hidden`}>
      {isLowest && (
        <div className="absolute top-3 right-3 px-2 py-0.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 text-[10px] font-bold rounded-full flex items-center gap-1">
          <TrendingDown className="w-3 h-3" /> Lowest Price
        </div>
      )}

      {/* Platform Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className={`w-11 h-11 bg-gradient-to-br ${colors.bg} rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm`}>
          <ShoppingCart className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-gray-900 dark:text-white text-sm">{item.platform}</h4>
            {item.inStock ? (
              <span className="px-1.5 py-0.5 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-[10px] font-bold rounded">In Stock</span>
            ) : (
              <span className="px-1.5 py-0.5 bg-red-50 dark:bg-red-900/30 text-red-500 text-[10px] font-bold rounded">Out of Stock</span>
            )}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{item.seller}</p>
        </div>
      </div>

      {/* Product Title */}
      <p className="text-sm text-gray-700 dark:text-gray-300 font-medium leading-snug mb-3 line-clamp-2">{item.productTitle}</p>

      {/* Price Section */}
      <div className="flex items-end gap-2 mb-3">
        <span className="text-2xl font-extrabold text-gray-900 dark:text-white">{formatINR(item.price)}</span>
        {item.originalPrice > item.price && (
          <>
            <span className="text-sm text-gray-400 line-through mb-0.5">{formatINR(item.originalPrice)}</span>
            <span className="px-1.5 py-0.5 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs font-bold rounded mb-0.5">
              -{discount}%
            </span>
          </>
        )}
      </div>

      {/* Rating */}
      <div className="flex items-center gap-2 mb-3">
        <StarRating rating={item.rating} />
        <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">{item.rating}</span>
        <span className="text-xs text-gray-400">({item.reviews.toLocaleString()} reviews)</span>
      </div>

      {/* Delivery */}
      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mb-3">
        <Truck className="w-3.5 h-3.5" />
        <span>{item.delivery}</span>
      </div>

      {/* Tags */}
      {item.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {item.tags.map((tag, i) => (
            <span key={i} className={`px-2 py-0.5 ${colors.light} ${colors.text} text-[10px] font-bold rounded-full border ${colors.border}`}>
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Visit Button */}
      <a
        href={item.productUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
          ${isLowest
            ? 'bg-green-600 hover:bg-green-700 text-white shadow-sm'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
      >
        <ExternalLink className="w-4 h-4" />
        View on {item.platform}
      </a>
    </div>
  );
}

function PriceTracker({ productData }) {
  const [prices, setPrices] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('price');

  const fetchPrices = async () => {
    if (!productData) return;
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await api.post('/api/campaign/prices', { productData }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPrices(res.data.data.prices);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch prices');
    } finally {
      setLoading(false);
    }
  };

  const sortedPrices = prices
    ? [...prices].sort((a, b) => {
        if (sortBy === 'price') return a.price - b.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'reviews') return b.reviews - a.reviews;
        return 0;
      })
    : null;

  const lowestPrice = sortedPrices ? Math.min(...sortedPrices.filter(p => p.price > 0).map(p => p.price)) : 0;
  const highestPrice = sortedPrices ? Math.max(...sortedPrices.map(p => p.price)) : 0;
  const avgPrice = sortedPrices ? (sortedPrices.reduce((s, p) => s + p.price, 0) / sortedPrices.length) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
            <DollarSign className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white text-sm">Price Tracker</h3>
            <p className="text-[11px] text-gray-400">Compare prices across platforms</p>
          </div>
        </div>
        {!prices && (
          <button onClick={fetchPrices} disabled={loading}
            className="btn-primary text-xs px-4 py-2 flex items-center gap-1.5">
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {loading ? 'Searching...' : 'Track Prices'}
          </button>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-500 font-medium bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{error}</p>
      )}

      {loading && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-12 text-center animate-pulse">
          <Loader2 className="w-8 h-8 text-brand-500 mx-auto mb-3 animate-spin" />
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Searching across platforms...</p>
          <p className="text-xs text-gray-400 mt-1">This may take a few seconds</p>
        </div>
      )}

      {sortedPrices && !loading && (
        <div className="space-y-4 animate-fade-in">
          {/* Price Summary */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 border border-green-100 dark:border-green-800">
              <div className="flex items-center gap-1.5 mb-1">
                <TrendingDown className="w-3.5 h-3.5 text-green-600" />
                <span className="text-[10px] font-bold text-green-600 uppercase">Lowest</span>
              </div>
              <p className="text-lg font-extrabold text-green-700 dark:text-green-400">{formatINR(lowestPrice)}</p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 border border-blue-100 dark:border-blue-800">
              <div className="flex items-center gap-1.5 mb-1">
                <DollarSign className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-[10px] font-bold text-blue-600 uppercase">Average</span>
              </div>
              <p className="text-lg font-extrabold text-blue-700 dark:text-blue-400">{formatINR(avgPrice)}</p>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-3 border border-orange-100 dark:border-orange-800">
              <div className="flex items-center gap-1.5 mb-1">
                <TrendingUp className="w-3.5 h-3.5 text-orange-600" />
                <span className="text-[10px] font-bold text-orange-600 uppercase">Highest</span>
              </div>
              <p className="text-lg font-extrabold text-orange-700 dark:text-orange-400">{formatINR(highestPrice)}</p>
            </div>
          </div>

          {/* Sort Options */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs font-medium text-gray-400">Sort by:</span>
            {[
              { key: 'price', label: 'Price' },
              { key: 'rating', label: 'Rating' },
              { key: 'reviews', label: 'Reviews' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setSortBy(key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${sortBy === key
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              onClick={fetchPrices}
              className="ml-auto text-xs font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" /> Refresh
            </button>
          </div>

          {/* Price Cards */}
          <div className="grid gap-4 sm:grid-cols-2">
            {sortedPrices.map((item, i) => (
              <PriceCard key={i} item={item} lowestPrice={lowestPrice} />
            ))}
          </div>
        </div>
      )}

      {!prices && !loading && !error && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-8 text-center">
          <Package className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Track prices across platforms</p>
          <p className="text-xs text-gray-400">Click "Track Prices" to find your product on Amazon India, Flipkart, Myntra, Snapdeal & Croma with prices in ₹ INR.</p>
        </div>
      )}
    </div>
  );
}

export default PriceTracker;
