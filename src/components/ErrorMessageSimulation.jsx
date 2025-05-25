'use client';

import { motion } from 'framer-motion';

// ErrorMessageSimulation component to display an error message with a reload button
const ErrorMessageSimulation = () => {
  const handleReload = () => {
    window.location.reload();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex justify-center items-center min-h-[200px]"
    >
      <div className="max-w-md w-full bg-white rounded-xl shadow-md border border-gray-100 p-6 text-center">
        <p className="text-gray-600 text-base mb-4">
          We encountered an issue loading the questions. Please try reloading the page.
        </p>
        <button
          onClick={handleReload}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Reload Page
        </button>
      </div>
    </motion.div>
  );
};

export default ErrorMessageSimulation;