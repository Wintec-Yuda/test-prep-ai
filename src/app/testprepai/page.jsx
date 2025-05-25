'use client';

import { motion } from 'framer-motion';
import DashboardCard from '@/components/DashboardCard.jsx';

export default function DashboardPage() {
  const features = [
    {
      title: 'Practice Questions',
      description: 'Daily practice questions to boost your TOEFL ITP skills.',
      href: '/testprepai/practice',
      isActive: true,
    },
    {
      title: 'Test Simulation',
      description: 'Experience a full TOEFL ITP-style test with a timer.',
      href: '/testprepai/simulation',
      isActive: true,
    },
    {
      title: 'Performance Analytics',
      description: 'Identify your weaknesses and improve your score.',
      href: '/testprepai/analytics',
      isActive: false,
    },
    {
      title: 'Learning Materials',
      description: 'Personalized study resources tailored to your needs.',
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
          Welcome to Your TestPrepAI Dashboard
        </motion.h1>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-lg text-gray-600 mb-12 text-center max-w-2xl mx-auto"
        >
          Kickstart your TOEFL ITP preparation with our AI-powered tools. Select a feature below to begin!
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