'use client';

import { motion } from 'framer-motion';
import DashboardCard from '@/components/DashboardCard';
import BackButton from '@/components/BackButton';

export default function StructurePage() {
  const questionTypes = [
    {
      title: "Listening Comprehension Practice - Short Conversations | Long Conversations | Talks",
      description: "Sharpen your listening skills with short and extended dialogues and academic talks.",
      href: "/testprepai/simulation/listening",
      isActive: false,
    },
    {
      title: "Structure and Written Expression Practice - Sentence Completion | Error Identification",
      description: "Master grammar by completing sentences with the best choice and identifying errors.",
      href: "/testprepai/simulation/structure",
      isActive: false,
    },
    {
      title: "Reading Comprehension Practice - Main Idea | Detail | Vocabulary | Inference | Reference",
      description: "Enhance your ability to identify main ideas, details, vocabulary, inferences, and references in texts.",
      href: "/testprepai/simulation/reading",
      isActive: false,
    },
    {
      title: "Full TOEFL ITP Practice Test",
      description: "Boost your English proficiency with a comprehensive TOEFL ITP simulation and receive a predicted score.",
      href: "/testprepai/simulation/test",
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
          Your Path to TOEFL ITP Success
        </motion.h1>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-lg text-gray-600 mb-12 text-center"
        >
          Build your skills with tailored TOEFL ITP practice tests designed to help you achieve your target score efficiently.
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