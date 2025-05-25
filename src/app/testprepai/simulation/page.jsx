'use client';

import { motion } from 'framer-motion';
import DashboardCard from '@/components/DashboardCard';
import BackButton from '@/components/BackButton';

export default function PracticePage() {
  const questionTypes = [
    {
      title: "Simulasi Tes Listening Comprehension - Short Conversations | Long Conversations | Talks",
      description: "Latih kemampuan mendengar dengan dialog singkat dan panjang.",
      href: "/testprepai/simulation/listening",
      isActive: false,
    },
    {
      title: "Simulasi Tes Structure and Written Expression - Sentence Completion | Error Identification",
      description: "Kuasai tata bahasa dengan melengkapi kalimat menggunakan pilihan terbaik dan menemukan kesalahan.",
      href: "/testprepai/simulation/structure",
      isActive: false,
    },
    {
      title: "Simulasi Tes Reading Comprehension - Main Idea | Detail | Vocabulary in Context | Inference | Reference",
      description: "Latih kemampuan menemukan ide utama, detail, kata-kata khusus, inferensi, dan referensi dalam teks.",
      href: "/testprepai/simulation/reading",
      isActive: false,
    },
    {
      title: "Simulasi Tes TOEFL ITP",
      description: "Tingkatkan kemampuan bahasa Inggrismu dengan simulasi TOEFL ITP dan raih prediksi skor secara menyeluruh.",
      href: "/testprepai/simulation/test",
      isActive: false,
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gray-50 py-12"
    >
      <BackButton />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6 text-center"
        >
          Persiapan TOEFL ITP Terbaik
        </motion.h1>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-lg text-gray-600 mb-12 text-center"
        >
          Latih keterampilan Anda dengan simulasi tes TOEFL ITP yang dirancang untuk meningkatkan skor Anda dengan cepat dan mudah!
        </motion.p>
        <div className="flex flex-col gap-6">
          {questionTypes.map((type, index) => (
            <motion.div
              key={type.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1, duration: 0.5 }}
            >
              <DashboardCard
                title={type.title}
                description={type.description}
                href={type.href}
                isActive={type.isActive}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}