import { useState } from 'react';
import { Share2, Facebook, Linkedin, Twitter, MessageCircle, Link2, Check, X } from 'lucide-react';

function ShareButtons({ text, platform }) {
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareText = typeof text === 'string' ? text : (text || []).join(', ');
  const encodedText = encodeURIComponent(shareText.slice(0, 500));

  const shareLinks = [
    {
      name: 'Twitter / X',
      icon: Twitter,
      color: 'hover:bg-sky-50 dark:hover:bg-sky-900/20 hover:text-sky-600',
      url: `https://twitter.com/intent/tweet?text=${encodedText}`,
    },
    {
      name: 'LinkedIn',
      icon: Linkedin,
      color: 'hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent('https://marketai.app')}&summary=${encodedText}`,
    },
    {
      name: 'Facebook',
      icon: Facebook,
      color: 'hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600',
      url: `https://www.facebook.com/sharer/sharer.php?quote=${encodedText}`,
    },
    {
      name: 'WhatsApp',
      icon: MessageCircle,
      color: 'hover:bg-green-50 dark:hover:bg-green-900/20 hover:text-green-600',
      url: `https://wa.me/?text=${encodedText}`,
    },
  ];

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = (url) => {
    window.open(url, '_blank', 'width=600,height=400,noopener,noreferrer');
    setShowMenu(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200
          ${showMenu
            ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-600 border border-brand-200 dark:border-brand-800'
            : 'bg-gray-50 dark:bg-gray-800 text-gray-500 hover:bg-brand-50 dark:hover:bg-brand-900/30 hover:text-brand-600 border border-gray-200 dark:border-gray-700 hover:border-brand-200'
          }`}
      >
        <Share2 className="w-3.5 h-3.5" />
        Share
      </button>

      {showMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
          <div className="absolute right-0 top-full mt-2 z-50 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xl p-2 min-w-[200px] animate-scale-in">
            <div className="flex items-center justify-between px-3 py-1.5 mb-1">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Share to</span>
              <button onClick={() => setShowMenu(false)} className="p-0.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
                <X className="w-3 h-3 text-gray-400" />
              </button>
            </div>

            {shareLinks.map(({ name, icon: Icon, color, url }) => (
              <button
                key={name}
                onClick={() => handleShare(url)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 transition-all duration-150 ${color}`}
              >
                <Icon className="w-4 h-4" />
                {name}
              </button>
            ))}

            <div className="border-t border-gray-100 dark:border-gray-800 mt-1 pt-1">
              <button
                onClick={handleCopyLink}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-150"
              >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Link2 className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Text'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default ShareButtons;
