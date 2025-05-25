'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { RiArrowRightLine, RiBookOpenLine, RiTimerLine, RiBarChart2Line, RiFileTextLine } from 'react-icons/ri';

export default function DashboardCard({ title, description, href, isActive }) {
  // Map icons based on feature title
  const getIcon = () => {
    switch (title) {
      case 'Practice Questions':
        return <RiBookOpenLine className="w-6 h-6" />;
      case 'Test Simulation':
        return <RiTimerLine className="w-6 h-6" />;
      case 'Performance Analytics':
        return <RiBarChart2Line className="w-6 h-6" />;
      case 'Learning Materials':
        return <RiFileTextLine className="w-6 h-6" />;
      default:
        return null;
    }
  };

  const cardVariants = {
    hover: { 
      scale: 1.03, 
      boxShadow: '0 12px 24px rgba(26, 115, 232, 0.3)', 
      y: -5,
      transition: { duration: 0.3, ease: 'easeOut' },
    },
    tap: { 
      scale: 0.98,
      transition: { duration: 0.2 },
    },
  };

  // Content of the card
  const cardContent = (
    <motion.div
      variants={cardVariants}
      whileHover={isActive ? "hover" : undefined}
      whileTap={isActive ? "tap" : undefined}
      className={`relative bg-gradient-to-br from-white to-blue-50 p-6 rounded-2xl shadow-lg overflow-hidden border border-blue-100 transition-all duration-300 ${
        isActive ? 'hover:shadow-2xl cursor-pointer' : 'opacity-80 cursor-not-allowed'
      }`}
      style={{ minHeight: '220px' }}
    >
      {/* Icon */}
      <div className="absolute top-5 left-5 text-blue-600 bg-white/90 p-3 rounded-full shadow-md transition-transform duration-300 group-hover:scale-110">
        {getIcon()}
      </div>

      {/* Coming Soon Label */}
      {!isActive && (
        <span className="absolute top-5 right-5 bg-gradient-to-r from-orange-400 to-orange-600 text-white text-xs font-semibold px-4 py-1.5 rounded-full transform -rotate-6 shadow-sm">
          Coming Soon
        </span>
      )}

      <div className="mt-14">
        <h2 className="text-2xl font-bold text-gray-900 mb-3 tracking-tight">{title}</h2>
        <p className="text-gray-600 text-sm leading-relaxed mb-5 line-clamp-3">{description}</p>
        <span className={`inline-flex items-center font-semibold transition-colors duration-200 ${
          isActive ? 'text-blue-600 group-hover:text-blue-800' : 'text-gray-400'
        }`}>
          {isActive ? 'Start Now' : 'Coming Soon'} 
          <RiArrowRightLine className={`ml-2 ${isActive ? 'group-hover:translate-x-1 transition-transform duration-200' : ''}`} />
        </span>
      </div>
    </motion.div>
  );

  // Wrap with Link if active, otherwise render plain div
  return isActive ? (
    <Link href={href} className="group block">
      {cardContent}
    </Link>
  ) : (
    <div className="group">
      {cardContent}
    </div>
  );
}