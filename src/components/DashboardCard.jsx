'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { RiArrowRightLine, RiBookOpenLine, RiTimerLine, RiBarChart2Line, RiFileTextLine } from 'react-icons/ri';

export default function DashboardCard({ title, description, href, isActive }) {
  // Mapping ikon berdasarkan judul fitur
  const getIcon = () => {
    switch (title) {
      case 'Latihan Soal':
        return <RiBookOpenLine />;
      case 'Simulasi Tes':
        return <RiTimerLine />;
      case 'Analisis Performa':
        return <RiBarChart2Line />;
      case 'Materi Pembelajaran':
        return <RiFileTextLine />;
      default:
        return null;
    }
  };

  const cardVariants = {
    hover: { 
      scale: 1.05, 
      boxShadow: '0 10px 20px rgba(26, 115, 232, 0.2)', 
      rotate: '0.5deg',
      transition: { duration: 0.4, ease: 'easeOut' },
    },
    tap: { scale: 0.95 },
  };

  return (
    <motion.div
      variants={cardVariants}
      whileHover={isActive ? "hover" : undefined}
      whileTap={isActive ? "tap" : undefined}
      className={`relative bg-gradient-to-br from-white to-gray-50 p-6 rounded-xl shadow-md overflow-hidden border border-gray-100 ${
        isActive ? 'hover:shadow-xl' : 'opacity-75 cursor-not-allowed'
      }`}
      style={{ minHeight: '200px' }}
    >
      {/* Icon */}
      <div className="absolute top-4 left-4 text-blue-600 bg-white/80 p-2 rounded-full shadow-md">
        {getIcon()}
      </div>

      {/* Coming Soon Label */}
      {!isActive && (
        <span className="absolute top-4 right-4 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white text-xs font-semibold px-3 py-1 rounded-l-full rounded-r-sm transform -rotate-12">
          Coming Soon
        </span>
      )}

      <div className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-3 tracking-tight">{title}</h2>
        <p className="text-gray-600 text-sm leading-relaxed mb-5">{description}</p>
        {isActive ? (
          <Link
            href={href}
            className="inline-flex items-center text-blue-600 font-semibold hover:text-blue-700 transition-colors duration-200"
          >
            Mulai Sekarang <RiArrowRightLine className="ml-1 animate-pulse" />
          </Link>
        ) : (
          <span className="text-gray-400 font-semibold flex items-center">
            Segera Hadir <RiArrowRightLine className="ml-1" />
          </span>
        )}
      </div>
    </motion.div>
  );
}