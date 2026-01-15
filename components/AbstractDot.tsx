
import React from 'react';
import { motion } from 'framer-motion';

interface AbstractDotProps {
  color: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  pulse?: boolean;
  className?: string;
  onClick?: () => void;
}

const AbstractDot: React.FC<AbstractDotProps> = ({ 
  color, 
  size = 'md', 
  pulse = false, 
  className = '',
  onClick 
}) => {
  const sizeMap = {
    sm: 4,
    md: 8,
    lg: 16,
    xl: 32,
  };

  const actualSize = sizeMap[size];

  return (
    <motion.div 
      onClick={onClick}
      initial={false}
      animate={{
        scale: pulse ? [1, 1.2, 1] : 1,
        opacity: 1,
        boxShadow: pulse ? `0 0 15px ${color}` : `0 0 5px ${color}44`
      }}
      transition={{
        scale: {
          repeat: pulse ? Infinity : 0,
          duration: 2,
          ease: "easeInOut"
        },
        duration: 0.4
      }}
      whileHover={{ scale: 1.4, boxShadow: `0 0 20px ${color}` }}
      className={`rounded-full flex-shrink-0 cursor-pointer ${className}`}
      style={{ 
        width: actualSize,
        height: actualSize,
        backgroundColor: color,
      }}
    />
  );
};

export default AbstractDot;
