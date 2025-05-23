'use client';

import { motion } from 'framer-motion';
import DashboardCard from '@/components/DashboardCard';
import BackButton from '@/components/BackButton';

export default function PracticePage() {
  const questionTypes = [
    {
      title: "Listening Comprehension - Short Conversations",
      description: "Latihan dialog singkat antara dua orang dengan satu pertanyaan.",
      href: "/testprepai/practice/short-conversations",
      isActive: true,
    },
    {
      title: "Listening Comprehension - Long Conversations",
      description: "Latihan dialog panjang dengan beberapa pertanyaan terkait.",
      href: "/testprepai/practice/long-conversations",
      isActive: false,
    },
    {
      title: "Listening Comprehension - Talks",
      description: "Latihan monolog seperti kuliah atau pengumuman.",
      href: "/testprepai/practice/talks",
      isActive: false,
    },
    {
      title: "Structure and Written Expression - Sentence Completion",
      description: "Lengkapi kalimat dengan pilihan tata bahasa yang tepat.",
      href: "/testprepai/practice/sentence-completion",
      isActive: false,
    },
    {
      title: "Structure and Written Expression - Error Identification",
      description: "Temukan kesalahan tata bahasa dalam kalimat.",
      href: "/testprepai/practice/error-identification",
      isActive: false,
    },
    {
      title: "Reading Comprehension - Main Idea",
      description: "Identifikasi ide utama dari sebuah teks bacaan.",
      href: "/testprepai/practice/main-idea",
      isActive: false,
    },
    {
      title: "Reading Comprehension - Detail",
      description: "Cari informasi spesifik dari teks bacaan.",
      href: "/testprepai/practice/detail",
      isActive: false,
    },
    {
      title: "Reading Comprehension - Vocabulary in Context",
      description: "Tentukan arti kata berdasarkan konteks dalam teks.",
      href: "/testprepai/practice/vocabulary",
      isActive: false,
    },
    {
      title: "Reading Comprehension - Inference",
      description: "Buat kesimpulan berdasarkan informasi tersirat.",
      href: "/testprepai/practice/inference",
      isActive: false,
    },
    {
      title: "Reading Comprehension - Reference",
      description: "Identifikasi apa yang dirujuk oleh kata ganti dalam teks.",
      href: "/testprepai/practice/reference",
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
      <BackButton />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6 text-center"
        >
          Latihan Soal TOEFL ITP
        </motion.h1>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-lg text-gray-600 mb-12 text-center"
        >
          Pilih jenis soal yang ingin Anda latih untuk meningkatkan skor TOEFL ITP Anda.
        </motion.p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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