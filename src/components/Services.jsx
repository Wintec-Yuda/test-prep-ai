'use client';

import { motion } from 'framer-motion';
import {
  RiCheckLine,
  RiStarLine,
  RiRocketLine,
  RiGeminiLine,
} from 'react-icons/ri';

const services = [
  {
    icon: <RiCheckLine className="text-blue-500" size={24} />,
    title: 'Basic',
    price: 'Rp2.000/hari',
    description: 'Paket entry-level untuk pemula yang ingin memulai perjalanan TOEFL ITP dengan dukungan AI dasar.',
    features: [], // Fitur dihapus
    buttonText: 'Segera Hadir',
    buttonVariant: 'bg-blue-600 hover:bg-blue-700 text-white',
    isActive: false, // True berarti tersedia, false berarti Coming Soon
  },
  {
    icon: <RiStarLine className="text-purple-500" size={24} />,
    title: 'Medium',
    price: 'Rp5.000/hari',
    description: 'Paket menengah untuk pengguna yang ingin analisis lebih mendalam dan fleksibilitas tambahan.',
    features: [], // Fitur dihapus
    buttonText: 'Segera Hadir',
    buttonVariant: 'bg-purple-600 hover:bg-purple-700 text-white',
    isActive: false, // False berarti Coming Soon
  },
  {
    icon: <RiRocketLine className="text-orange-500" size={24} />,
    title: 'Premium',
    price: 'Rp7.000/hari',
    description: 'Paket premium untuk profesional dengan fitur canggih dan akses eksklusif ke teknologi terbaru.',
    features: [], // Fitur dihapus
    buttonText: 'Segera Hadir',
    buttonVariant: 'bg-orange-600 hover:bg-orange-700 text-white',
    isActive: false, // False berarti Coming Soon
  },
];

export default function Services() {
  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50" id="services">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-4xl sm:text-5xl font-extrabold text-gray-900 text-center mb-6"
        >
          Paket Layanan Kami
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
          className="text-lg sm:text-xl text-gray-600 text-center mb-12 max-w-3xl mx-auto"
        >
          Pilih paket yang sesuai dengan kebutuhan Anda untuk meningkatkan skor TOEFL ITP. Upgrade kapan saja untuk fitur lebih canggih!
        </motion.p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: index * 0.2, ease: 'easeOut' }}
              className="relative group"
            >
              {!service.isActive && (
                <div className="absolute z-10 -top-4 left-1/2 transform -translate-x-1/2 bg-yellow-100 text-yellow-800 text-sm font-semibold px-4 py-1 rounded-full shadow-md">
                  Coming Soon
                </div>
              )}
              <div className={`bg-white p-6 rounded-xl border border-gray-200 shadow-md hover:shadow-2xl transition-all duration-300 flex flex-col h-full transform group-hover:-translate-y-2 ${!service.isActive ? 'opacity-70' : ''}`}>
                <div className="flex items-center mb-6">
                  <div className="p-3 rounded-full bg-opacity-10 bg-current">
                    {service.icon}
                  </div>
                  <h3 className="ml-4 text-2xl font-bold text-gray-900">{service.title}</h3>
                </div>
                <div className="mb-6">
                  <span className="text-3xl font-extrabold text-gray-900">{service.price}</span>
                </div>
                <p className="text-gray-600 mb-6 text-sm sm:text-base leading-relaxed flex-grow">
                  {service.description}
                </p>
                <button
                  className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors duration-300 ${service.buttonVariant} ${!service.isActive ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}`}
                  disabled={!service.isActive}
                >
                  {service.buttonText}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}