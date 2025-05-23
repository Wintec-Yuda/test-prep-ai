"use client";

import { motion } from "framer-motion";

export default function Testimonial() {
	const testimonials = [
		{
			quote: "Analisis kelemahannya sangat membantu fokus belajar grammar!",
			author: "Rina, Mahasiswa",
		},
		{
			quote: "Latihan soalnya mirip tes asli, skor saya naik 50 poin!",
			author: "Adi, Karyawan",
		},
	];

	return (
		<section className="py-16 bg-gray-50" id="testimonials">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<motion.h2
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5 }}
					className="text-3xl sm:text-4xl font-bold text-gray-900 text-center mb-12"
				>
					Apa Kata Pengguna Kami
				</motion.h2>
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
					{testimonials.map((testimonial, index) => (
						<motion.div
							key={index}
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5, delay: index * 0.2 }}
						>
							<motion.div
								initial={{ opacity: 0, y: 20 }}
								whileInView={{ opacity: 1, y: 0 }}
								viewport={{ once: true }}
								transition={{ duration: 0.5 }}
								className="bg-gray-50 p-6 rounded-lg shadow-md border border-gray-100"
							>
								<p className="text-gray-700 italic text-base sm:text-lg mb-4 leading-relaxed">
									"{testimonial.quote}"
								</p>
								<p className="text-gray-900 font-semibold text-right text-sm sm:text-base">
									- {testimonial.author}
								</p>
							</motion.div>
						</motion.div>
					))}
				</div>
			</div>
		</section>
	);
}
