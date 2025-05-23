'use client';

import { motion } from 'framer-motion';
import DashboardCard from '@/components/DashboardCard.jsx';

export default function DashboardPage() {
  const features = [
    {
      title: 'Latihan Soal',
      description: 'Latihan soal harian untuk meningkatkan kemampuan TOEFL ITP Anda.',
      href: '/testprepai/practice',
      isActive: true,
    },
    {
      title: 'Simulasi Tes',
      description: 'Simulasi tes lengkap mirip TOEFL ITP dengan timer.',
      href: '/testprepai/simulation',
      isActive: false,
    },
    {
      title: 'Analisis Performa',
      description: 'Lihat kelemahan Anda dan tingkatkan skor.',
      href: '/testprepai/analytics',
      isActive: false,
    },
    {
      title: 'Materi Pembelajaran',
      description: 'Materi belajar personal sesuai kelemahan Anda.',
      href: '/testprepai/materials',
      isActive: false,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gray-50 py-12"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6 text-center"
        >
          Selamat Datang di Dashboard TestPrepAI
        </motion.h1>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-lg text-gray-600 mb-12 text-center"
        >
          Mulai belajar TOEFL ITP Anda dengan memilih fitur di bawah ini. Hanya Rp2.000/hari, didukung AI canggih!
        </motion.p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1, duration: 0.5 }}
            >
              <DashboardCard
                title={feature.title}
                description={feature.description}
                href={feature.href}
                isActive={feature.isActive}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}