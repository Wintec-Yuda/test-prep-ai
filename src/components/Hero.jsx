'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { RiArrowRightLine } from 'react-icons/ri';
import Link from 'next/link';

export default function Hero() {
  const textVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } },
  };

  const imageVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.8, delay: 0.2, ease: 'easeOut' } },
  };

  const buttonVariants = {
    hover: { scale: 1.05, transition: { duration: 0.2 } },
    tap: { scale: 0.95 },
  };

  const gradientVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { delay: 0.8, duration: 0.5 } },
  };

  return (
    <section className="relative bg-gray-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 md:pt-24 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <motion.div
            variants={textVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight tracking-tight">
              Latihan TOEFL ITP Mudah, Murah{' '}
              <span className="text-blue-600">Rp2.000/Hari</span>, Didukung AI!
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 leading-relaxed">
              Tingkatkan skor TOEFL ITP Anda dengan latihan berbasis AI, analisis kelemahan personal, dan materi belajar yang disesuaikan.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/testprepai">
                <motion.button
                  variants={buttonVariants}
                  whileHover="hover"
                  whileTap="tap"
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  Coba Gratis
                  <RiArrowRightLine className="text-xl" />
                </motion.button>
              </Link>
              {/* <Link href="/testprepai/payment">
                <motion.button
                  variants={buttonVariants}
                  whileHover="hover"
                  whileTap="tap"
                  className="px-6 py-3 bg-white text-blue-600 font-medium rounded-lg shadow-md border border-blue-600 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200"
                >
                  Beli Akses
                </motion.button>
              </Link> */}
            </div>
          </motion.div>

          {/* Image Content */}
          <motion.div
            variants={imageVariants}
            initial="hidden"
            animate="visible"
            className="relative w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-[3/2] max-h-[600px] overflow-hidden"
          >
            <Image
              src="/images/hero.jpg"
              alt="Student studying with AI interface"
              fill
              className="object-contain rounded-lg"
              priority
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 90vw, (max-width: 1024px) 50vw, 700px"
              placeholder="blur"
              blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
            />
          </motion.div>
        </div>
      </div>

      {/* Gradient Overlay */}
      <motion.div
        variants={gradientVariants}
        initial="hidden"
        animate="visible"
        className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-gray-50 to-transparent"
      />
    </section>
  );
}