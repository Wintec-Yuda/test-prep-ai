'use client';

import { motion } from 'framer-motion';
import { FaCheckCircle, FaTimesCircle, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { useState } from 'react';

// CorrectionFeedback component to display analytical feedback for a TOEFL question
const CorrectionFeedback = ({ isSubmitted, correction, question }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  // Return null if not submitted or no correction data
  if (!isSubmitted || !correction) return null;

  // Toggle expand/collapse state
  const toggleExpand = () => setIsExpanded(!isExpanded);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="mt-6 bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300"
    >
      {/* Card Header */}
      <div
        className="p-5 bg-gradient-to-r from-blue-50 to-indigo-50 flex justify-between items-center cursor-pointer"
        onClick={toggleExpand}
      >
        <div className="flex items-center">
          <FaCheckCircle className="text-blue-600 mr-3" size={20} />
          <h3 className="text-lg font-semibold text-gray-900">Question Feedback</h3>
        </div>
        <span className="text-gray-600">
          {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
        </span>
      </div>

      {/* Card Content */}
      {isExpanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="p-5"
        >
          {/* Overview Section */}
          <div className="mb-5 border-l-4 border-blue-500 pl-4">
            <h4 className="text-base font-medium text-gray-900 mb-1">Overview</h4>
            <p className="text-gray-600 text-sm">{correction.general}</p>
          </div>

          {/* How to Solve Section */}
          <div className="mb-5 border-l-4 border-indigo-500 pl-4">
            <h4 className="text-base font-medium text-gray-900 mb-2">How to Solve</h4>
            <ol className="list-decimal list-inside text-gray-600 text-sm space-y-1">
              {correction.howToSolve.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          </div>

          {/* Explanation Section */}
          <div className="border-l-4 border-green-500 pl-4">
            <h4 className="text-base font-medium text-gray-900 mb-2">Explanation</h4>
            <ul className="space-y-3">
              {/* Correct Answer */}
              <li className="flex items-start bg-green-50 p-3 rounded-md">
                <FaCheckCircle className="text-green-500 mt-1 mr-3 flex-shrink-0" />
                <div>
                  <span className="font-medium text-gray-900">Correct Answer:</span>
                  <p className="text-gray-600 text-sm">{correction.reason.correct}</p>
                </div>
              </li>
              {/* Incorrect Options */}
              {question.options.map(
                (option) =>
                  option.label !== question.correctAnswer && (
                    <li
                      key={option.label}
                      className="flex items-start bg-red-50 p-3 rounded-md"
                    >
                      <FaTimesCircle className="text-red-500 mt-1 mr-3 flex-shrink-0" />
                      <div>
                        <span className="font-medium text-gray-900">
                          Option {option.label} (Incorrect):
                        </span>
                        <p className="text-gray-600 text-sm">
                          {correction.reason[`wrong${option.label}`] ||
                            'No further explanation provided.'}
                        </p>
                      </div>
                    </li>
                  )
              )}
            </ul>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default CorrectionFeedback;