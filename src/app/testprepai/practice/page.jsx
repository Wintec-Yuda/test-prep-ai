'use client';

import { motion } from 'framer-motion';
import DashboardCard from '@/components/DashboardCard';
import BackButton from '@/components/BackButton';

export default function PracticePage() {
  const questionTypes = [
    {
      title: "Listening Comprehension - Short Conversations",
      description: "Practice brief dialogues between two speakers, each followed by a single question.",
      href: "/testprepai/practice/short-conversations",
      isActive: true,
    },
    {
      title: "Listening Comprehension - Long Conversations",
      description: "Engage with extended dialogues and answer multiple related questions.",
      href: "/testprepai/practice/long-conversations",
      isActive: true,
    },
    {
      title: "Listening Comprehension - Talks",
      description: "Listen to monologues, such as lectures or announcements, and test your understanding.",
      href: "/testprepai/practice/talks",
      isActive: true,
    },
    {
      title: "Structure and Written Expression - Sentence Completion",
      description: "Complete sentences by selecting the correct grammatical option.",
      href: "/testprepai/practice/sentence-completion",
      isActive: true,
    },
    {
      title: "Structure and Written Expression - Error Detection",
      description: "Identify grammatical mistakes in sentences to sharpen your skills.",
      href: "/testprepai/practice/error-identification",
      isActive: true,
    },
    {
      title: "Reading Comprehension - Main Idea",
      description: "Determine the central theme of a reading passage.",
      href: "/testprepai/practice/main-idea",
      isActive: true,
    },
    {
      title: "Reading Comprehension - Details",
      description: "Locate specific information within a reading passage.",
      href: "/testprepai/practice/detail",
      isActive: true,
    },
    {
      title: "Reading Comprehension - Vocabulary in Context",
      description: "Understand the meaning of words based on their context in a passage.",
      href: "/testprepai/practice/vocabulary",
      isActive: true,
    },
    {
      title: "Reading Comprehension - Inference",
      description: "Draw conclusions from implied information in a reading passage.",
      href: "/testprepai/practice/inference",
      isActive: true,
    },
    {
      title: "Reading Comprehension - Reference",
      description: "Identify what pronouns or phrases refer to in a reading passage.",
      href: "/testprepai/practice/reference",
      isActive: true,
    },
    {
      title: "Reading Comprehension - Main Idea | Details | Vocabulary in Context | Inference | Reference",
      description: "Combination of Main Idea, Details, Vocabulary in Context, Inference, and Reference questions.",
      href: "/testprepai/practice/combined",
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
          TOEFL ITP Practice Questions
        </motion.h1>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-lg text-gray-600 mb-12 text-center max-w-2xl mx-auto"
        >
          Choose a question type to practice and boost your TOEFL ITP score with targeted exercises.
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