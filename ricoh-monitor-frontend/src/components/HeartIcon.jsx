import { useState } from 'react';
import { Heart } from 'lucide-react';

export default function HeartIcon() {
  const [isLiked, setIsLiked] = useState(false);
  const [heartType, setHeartType] = useState('navy'); // 'navy', 'sky', 'mixed'

  const toggleHeart = () => {
    setIsLiked(!isLiked);
    // Cycle through different heart types
    const types = ['navy', 'sky', 'mixed'];
    const currentIndex = types.indexOf(heartType);
    const nextIndex = (currentIndex + 1) % types.length;
    setHeartType(types[nextIndex]);
  };

  const getHeartClasses = () => {
    let baseClasses = 'heart-icon transition-all duration-300 transform';
    
    if (isLiked) {
      baseClasses += ' fill-current';
    }
    
    switch (heartType) {
      case 'navy':
        baseClasses += ' heart-navy';
        break;
      case 'sky':
        baseClasses += ' heart-sky';
        break;
      case 'mixed':
        baseClasses += ' heart-mixed';
        break;
      default:
        baseClasses += ' heart-navy';
    }
    
    return baseClasses;
  };

  return (
    <div className="heart-container">
      <button
        onClick={toggleHeart}
        className={`p-2 rounded-full transition-all duration-300 hover:scale-110 ${
          isLiked 
            ? 'bg-gradient-to-r from-blue-50 to-blue-100 shadow-lg' 
            : 'hover:bg-blue-50'
        }`}
        title="Changer la couleur du cœur"
      >
        <Heart 
          className={`w-6 h-6 ${getHeartClasses()}`}
          fill={isLiked ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={2}
        />
      </button>
      {isLiked && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
      )}
    </div>
  );
}
