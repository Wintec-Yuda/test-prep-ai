"use client";

import { motion } from "framer-motion";

export default function Stats() {
	const stats = [
		{ value: "100K+", label: "Mahasiswa Butuh TOEFL ITP Setiap Tahun" },
		{ value: "5K+", label: "Soal Tersedia" },
		{ value: "95%", label: "Tingkat Kepuasan Pengguna" },
	];

	return (
		<section className="py-16">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					transition={{ duration: 0.5 }}
					className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center"
				>
					{stats.map((stat, index) => (
						<motion.div
              key={index}
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true }}
							transition={{ duration: 0.5 }}
							className="bg-white p-6 rounded-lg shadow-md border border-gray-100 text-center"
						>
							<p className="text-3xl sm:text-4xl font-bold text-blue-600 mb-2">
								{stat.value}
							</p>
							<p className="text-gray-600 text-sm sm:text-base leading-relaxed">
								{stat.label}
							</p>
						</motion.div>
					))}
				</motion.div>
			</div>
		</section>
	);
}
