import React from 'react'
import Link from 'next/link';
import { motion } from 'framer-motion';
import { RiArrowRightLine } from 'react-icons/ri';

const CTA = () => {
  return (
    <section className="py-16 bg-blue-600 text-white" id="cta">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl font-bold mb-6"
          >
            Mulai Belajar Sekarang dengan TestPrepAI!
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg sm:text-xl mb-8"
          >
            Hanya Rp2.000/hari, tingkatkan skor TOEFL ITP Anda dengan teknologi AI.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Link href="/testprepai">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-green-500 text-white font-medium rounded-lg shadow-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 transition-colors duration-200 flex items-center justify-center gap-2 mx-auto"
              >
                Coba Gratis Sekarang
                <RiArrowRightLine className="text-xl" />
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </section>
  )
}

export default CTA