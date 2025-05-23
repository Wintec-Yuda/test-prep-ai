import Link from 'next/link';
import { RiWhatsappLine, RiInstagramLine, RiFacebookLine, RiTwitterXLine } from 'react-icons/ri';

export default function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">TestPrepAI</h3>
            <p className="text-gray-400">
              Platform latihan TOEFL ITP berbasis AI untuk membantu Anda mencapai skor impian.
            </p>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Fitur</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/testprepai/practice" className="hover:text-blue-400">Latihan Soal</Link></li>
              <li><Link href="/testprepai/simulation" className="hover:text-blue-400">Simulasi Tes</Link></li>
              <li><Link href="/testprepai/analytics" className="hover:text-blue-400">Analisis Performa</Link></li>
              <li><Link href="/testprepai/materials" className="hover:text-blue-400">Materi Belajar</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Perusahaan</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href="/about" className="hover:text-blue-400">Tentang Kami</Link></li>
              <li><Link href="/contact" className="hover:text-blue-400">Kontak</Link></li>
              <li><Link href="/privacy" className="hover:text-blue-400">Kebijakan Privasi</Link></li>
              <li><Link href="/terms" className="hover:text-blue-400">Syarat & Ketentuan</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Hubungi Kami</h4>
            <div className="flex space-x-4 mb-4">
              <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-green-400">
                <RiWhatsappLine size={24} />
              </a>
              <a href="https://instagram.com/testprepai" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-pink-400">
                <RiInstagramLine size={24} />
              </a>
              <a href="https://facebook.com/testprepai" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400">
                <RiFacebookLine size={24} />
              </a>
              <a href="https://twitter.com/testprepai" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-300">
                <RiTwitterXLine size={24} />
              </a>
            </div>
            <p className="text-gray-400">
              Email: support@testprepai.com
            </p>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} TestPrepAI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}