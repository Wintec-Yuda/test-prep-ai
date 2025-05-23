'use client';

import { useRouter } from 'next/navigation';
import { BiArrowBack } from 'react-icons/bi';
import { motion } from 'framer-motion';

export default function BackButton() {
  const router = useRouter();

  return (
    <motion.button
      onClick={() => router.back()}
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex items-center text-blue-600 hover:text-blue-800 font-medium mb-6"
    >
      <BiArrowBack className="w-5 h-5 mr-2" />
      Kembali
    </motion.button>
  );
}
