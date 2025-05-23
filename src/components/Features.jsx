'use client';

import { motion } from 'framer-motion';
import {
  RiBookLine,
  RiCheckLine,
  RiBarChartLine,
} from 'react-icons/ri'; // Impor ikon yang hilang

export default function Features() {
  const features = [
    {
      icon: <RiBookLine />,
      title: 'Soal Otomatis Berbasis AI',
      description: 'Ribuan soal TOEFL ITP dibuat oleh AI, sesuai kebutuhan Anda.',
    },
    {
      icon: <RiCheckLine />,
      title: 'Koreksi dan Penilaian Otomatis',
      description: 'Dapatkan hasil instan dengan analisis mendalam.',
    },
    {
      icon: <RiBarChartLine />,
      title: 'Analisis Kelemahan Personal',
      description: 'Fokus pada area yang perlu diperbaiki, seperti Verb Tenses.',
    },
    {
      icon: <RiBookLine />,
      title: 'Materi Belajar Personal',
      description: 'Materi disesuaikan dengan kelemahan Anda.',
    },
  ];

  return (
    <section className="py-12" id="features">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-3xl sm:text-4xl font-bold text-gray-900 text-center mb-12"
        >
          Fitur Unggulan TestPrepAI
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <FeatureCard
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ icon, title, description }) {
  const cardVariants = {
    hover: { scale: 1.05, transition: { duration: 0.3, ease: 'easeOut' } },
    tap: { scale: 0.95 },
  };

  return (
    <motion.div
      variants={cardVariants}
      whileHover="hover"
      whileTap="tap"
      className="bg-white p-6 rounded-lg shadow-md text-center border border-gray-100 hover:shadow-lg transition-shadow duration-300"
    >
      <div className="text-blue-600 text-3xl mb-4 mx-auto flex justify-center">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}