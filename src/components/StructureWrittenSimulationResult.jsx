"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  RiStarFill,
  RiBarChart2Fill,
  RiCheckLine,
  RiCloseLine,
  RiTimeLine,
  RiArrowRightSLine,
  RiRestartLine,
} from "react-icons/ri";
import Link from "next/link";

const StructureWrittenSimulationResult = ({ resultData }) => {
  const {
    summary,
    performanceByType,
    grammarPatternsMastered,
    grammarPatternsWeak,
    strengths,
    weaknesses,
    recommendations,
    understoodTopics,
    needsImprovement,
    behaviorInsights,
  } = resultData;

  // Variants for animations
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, staggerChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.4 } },
  };

  // Progress bar animation
  const progressVariants = {
    hidden: { width: 0 },
    visible: (percentage) => ({
      width: `${percentage}%`,
      transition: { duration: 1, ease: "easeOut" },
    }),
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <motion.div variants={itemVariants} className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4 flex items-center justify-center gap-2">
            <RiStarFill className="text-yellow-400" /> Your TOEFL ITP Structure & Written Results
          </h1>
          <p className="text-lg text-gray-600">
            Here's a detailed breakdown of your performance
          </p>
        </motion.div>

        {/* Summary Card */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-xl shadow-sm p-6 mb-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <RiBarChart2Fill className="text-gray-400 text-lg" /> Summary
          </h2>
          <div className="flex flex-col items-center">
            <div className="flex flex-col md:flex-row justify-center gap-4 w-full">
              <div className="text-center">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Raw Score</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {summary?.rawScore?.correct ?? 0}/{summary?.rawScore?.total ?? 50}
                </p>
                <p className="text-base text-gray-500">
                  {(summary?.rawScore?.percentage ?? 0).toFixed(2)}%
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500 uppercase tracking-wide">TOEFL Scaled Score</p>
                <p className="text-2xl font-semibold text-blue-500">
                  {summary?.toeflScaledScore ?? "N/A"}
                </p>
                <p className="text-xs text-gray-500">(Scale: 31-68)</p>
              </div>
            </div>
            <div className="mt-4 text-center w-full">
              <p className="text-xs text-gray-500 uppercase tracking-wide">Interpretation</p>
              <p className="text-base font-normal text-gray-600">
                {summary?.interpretation ?? "No interpretation provided"}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Performance by Type */}
        <motion.div variants={itemVariants} className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <RiBarChart2Fill className="text-green-500" /> Performance by Type
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.entries(performanceByType).map(([type, data]) => (
              <motion.div
                key={type}
                className="bg-white rounded-xl shadow-md p-6 border border-gray-100"
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.2 }}
              >
                <h3 className="text-lg font-medium text-gray-800 capitalize mb-4">
                  {type === "structure" ? "Sentence Completion" : "Error Identification"}
                </h3>
                <p className="text-sm text-gray-500">
                  {data.correct}/{data.total} Correct ({data.percentage.toFixed(2)}%)
                </p>
                <motion.div
                  className="h-2 bg-gray-200 rounded-full mt-2"
                  variants={progressVariants}
                  custom={data.percentage}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="h-full bg-green-500 rounded-full" />
                </motion.div>
                <p className="text-sm text-gray-600 mt-4">{data.comment}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Grammar Patterns */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Grammar Patterns Mastered */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <RiCheckLine className="text-green-500" /> Grammar Patterns Mastered
              </h3>
              <ul className="space-y-2">
                <AnimatePresence>
                  {grammarPatternsMastered.map((pattern, index) => (
                    <motion.li
                      key={index}
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      className="text-gray-700 flex items-start gap-2"
                    >
                      <RiArrowRightSLine className="text-green-500 mt-1" />
                      {pattern}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
            {/* Grammar Patterns Weak */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <RiCloseLine className="text-red-500" /> Grammar Patterns to Improve
              </h3>
              <ul className="space-y-2">
                <AnimatePresence>
                  {grammarPatternsWeak.map((pattern, index) => (
                    <motion.li
                      key={index}
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      className="text-gray-700 flex items-start gap-2"
                    >
                      <RiArrowRightSLine className="text-red-500 mt-1" />
                      {pattern}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Strengths and Weaknesses */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <RiCheckLine className="text-green-500" /> Strengths
              </h3>
              <ul className="space-y-2">
                <AnimatePresence>
                  {strengths.map((strength, index) => (
                    <motion.li
                      key={index}
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      className="text-gray-700 flex items-start gap-2"
                    >
                      <RiArrowRightSLine className="text-green-500 mt-1" />
                      {strength}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
            {/* Weaknesses */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <RiCloseLine className="text-red-500" /> Weaknesses
              </h3>
              <ul className="space-y-2">
                <AnimatePresence>
                  {weaknesses.map((weakness, index) => (
                    <motion.li
                      key={index}
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      className="text-gray-700 flex items-start gap-2"
                    >
                      <RiArrowRightSLine className="text-red-500 mt-1" />
                      {weakness}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Recommendations */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <RiStarFill className="text-yellow-500" /> Recommendations
            </h3>
            <ul className="space-y-2">
              <AnimatePresence>
                {recommendations.map((recommendation, index) => (
                  <motion.li
                    key={index}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="text-gray-700 flex items-start gap-2"
                  >
                    <RiArrowRightSLine className="text-yellow-500 mt-1" />
                    {recommendation}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        </motion.div>

        {/* Topics */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Understood Topics */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <RiCheckLine className="text-blue-500" /> Understood Topics
              </h3>
              <ul className="space-y-2">
                <AnimatePresence>
                  {understoodTopics.map((topic, index) => (
                    <motion.li
                      key={index}
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      className="text-gray-700 flex items-start gap-2"
                    >
                      <RiArrowRightSLine className="text-blue-500 mt-1" />
                      {topic}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
            {/* Needs Improvement */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <RiCloseLine className="text-orange-500" /> Needs Improvement
              </h3>
              <ul className="space-y-2">
                <AnimatePresence>
                  {needsImprovement.map((topic, index) => (
                    <motion.li
                      key={index}
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      exit="hidden"
                      className="text-gray-700 flex items-start gap-2"
                    >
                      <RiArrowRightSLine className="text-orange-500 mt-1" />
                      {topic}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Behavior Insights */}
        <motion.div variants={itemVariants} className="mb-12">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <RiTimeLine className="text-purple-500" /> Behavior Insights
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-2">
                <RiTimeLine className="text-purple-500 mt-1" />
                <p className="text-gray-700">{behaviorInsights.timeTaken}</p>
              </div>
              <div className="flex items-start gap-2">
                <RiBarChart2Fill className="text-purple-500 mt-1" />
                <p className="text-gray-700">{behaviorInsights.answerPattern}</p>
              </div>
              <div className="flex items-start gap-2">
                <RiStarFill className="text-purple-500 mt-1" />
                <p className="text-gray-700">{behaviorInsights.guessingBehavior}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Back to Simulation Button */}
        <motion.div
          variants={itemVariants}
          className="text-center"
        >
          <Link href="/testprepai">
            <motion.button
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-full shadow-md hover:bg-blue-700 transition-colors duration-200"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <RiRestartLine className="text-xl" />
              Back to Simulation
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default StructureWrittenSimulationResult;
