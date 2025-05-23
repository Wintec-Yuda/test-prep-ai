"use client";

import { useState } from "react";
import Link from "next/link";
import { FiMenu, FiX } from "react-icons/fi";

const NavbarLandingPage = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <nav className="bg-white shadow-md fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="text-xl font-bold text-blue-600">
            TestPrepAI
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-6 items-center">
            <Link href="#features" className="text-gray-700 hover:text-blue-600">
              Fitur
            </Link>
            <Link href="#services" className="text-gray-700 hover:text-blue-600">
              Layanan
            </Link>
            <Link href="#testimonials" className="text-gray-700 hover:text-blue-600">
              Testimoni
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button onClick={toggleMenu} className="text-2xl text-gray-700">
              {isOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden px-4 pb-4">
          <Link href="#features" className="block py-2 text-gray-700 hover:text-blue-600">
            Fitur
          </Link>
          <Link href="#services" className="block py-2 text-gray-700 hover:text-blue-600">
            Layanan
          </Link>
          <Link href="#testimonials" className="block py-2 text-gray-700 hover:text-blue-600">
            Testimoni
          </Link>
        </div>
      )}
    </nav>
  );
};

export default NavbarLandingPage;
