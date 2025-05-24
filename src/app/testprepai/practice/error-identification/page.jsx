'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { generate, generatePromptErrorIdentification, generatePromptCorrectErrorIdentification, parseDataJson } from '@/lib/gemini';
import BackButton from '@/components/BackButton';

export default function ErrorIdentificationPage() {
  const [question, setQuestion] = useState(null);
  const [questionHistory, setQuestionHistory] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [correction, setCorrection] = useState(null);
  const [loadingMessage, setLoadingMessage] = useState('');

  // Fetch initial question when the page loads
  useEffect(() => {
    const fetchInitialQuestion = async () => {
      setIsLoading(true);
      setLoadingMessage("Memuat soal pertama untuk Anda...");
      try {
        const prompt = generatePromptErrorIdentification(questionHistory);
        const aiResponse = await generate(prompt);
        const parsedResult = parseDataJson(aiResponse);
        setQuestion(parsedResult);
      } catch (error) {
        toast.error("Gagal memuat soal. Silakan coba lagi.", { position: "top-right" });
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialQuestion();
  }, []);

  const handleAnswerSelect = (label) => {
    if (!isSubmitted) {
      setSelectedAnswer(label);
    }
  };

  const handleSubmit = async () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!selectedAnswer) {
      toast.warn("Pilih jawaban terlebih dahulu!", { position: "top-right" });
      return;
    }

    setIsSubmitted(true);
    setIsLoading(true);
    setLoadingMessage("Sedang mengoreksi jawaban Anda...");

    try {
      const input = {
        question: {
          sentence: question.sentence,
          underlinedParts: question.underlinedParts,
          correctAnswer: question.correctAnswer,
        },
        userAnswer: selectedAnswer,
      };
      const prompt = generatePromptCorrectErrorIdentification(input);
      const aiResponse = await generate(prompt);
      const parsedCorrection = parseDataJson(aiResponse);
      console.log(parsedCorrection);
      
      setCorrection(parsedCorrection);
    } catch (error) {
      toast.error("Gagal menghasilkan koreksi. Silakan coba lagi.", { position: "top-right" });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = async () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsLoading(true);
    setLoadingMessage("Mempersiapkan soal berikutnya untuk Anda...");
    try {
      if (question) {
        setQuestionHistory(prev => [...prev.slice(-5), question]);
      }

      const prompt = generatePromptErrorIdentification(questionHistory);
      const aiResponse = await generate(prompt);
      const parsedResult = parseDataJson(aiResponse);

      const isDuplicate = questionHistory.some(item => item.sentence === parsedResult.sentence);
      if (isDuplicate) {
        return handleNext();
      }

      setQuestion(parsedResult);
      setSelectedAnswer(null);
      setIsSubmitted(false);
      setCorrection(null);
    } catch (error) {
      toast.error("Gagal memuat soal baru. Silakan coba lagi.", { position: "top-right" });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Render sentence with underlined parts and highlight
  const renderSentence = (sentence, underlinedParts, correctAnswer, isSubmitted, selectedAnswer) => {
    const colors = ['text-blue-600', 'text-green-600', 'text-purple-600', 'text-red-600'];
    
    // Initialize highlighted sentence
    let highlightedSentence = sentence;
    
    // Sort underlinedParts by position in descending order to avoid index shifting when replacing
    const sortedParts = [...underlinedParts].sort((a, b) => b.position - a.position);
    
    // Replace each underlined part with styled span
    sortedParts.forEach((part) => {
      let style;
      if (isSubmitted) {
        if (part.label === correctAnswer) {
          // Bagian yang benar (correctAnswer) selalu hijau
          style = 'underline font-bold text-green-600';
        } else if (part.label === selectedAnswer && selectedAnswer !== correctAnswer) {
          // Bagian yang dipilih pengguna tapi salah disorot merah
          style = 'underline font-bold text-red-600';
        } else {
          // Bagian lain netral (hanya digarisbawahi)
          style = 'underline font-bold text-gray-600';
        }
      } else {
        // Sebelum submit, gunakan warna berbeda untuk tiap opsi
        const colorIndex = underlinedParts.findIndex(p => p.label === part.label);
        style = `underline ${colors[colorIndex]}`;
      }
      
      // Escape special characters in part.text for regex
      const escapedText = part.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Create regex to match the exact phrase
      const regex = new RegExp(`\\b${escapedText}\\b`);
      
      // Replace the phrase with styled span
      highlightedSentence = highlightedSentence.replace(regex, `<span class="${style}">${part.text}</span>`);
    });
    
    return <span dangerouslySetInnerHTML={{ __html: highlightedSentence }} />;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gray-50 py-12"
    >
      <BackButton />
      <ToastContainer />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-3xl font-bold text-gray-900 mb-4 text-center"
        >
          Latihan Soal: Error Identification
        </motion.h1>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center justify-center bg-white p-8 rounded-xl shadow-md border border-gray-100"
            >
              <div className="relative w-16 h-16 mb-4">
                <motion.div
                  className="absolute inset-0 border-4 border-t-blue-600 border-gray-200 rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-blue-600 text-xl font-semibold">✨</span>
                </div>
              </div>
              <motion.p
                className="text-gray-600 text-lg text-center"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                {loadingMessage}
              </motion.p>
            </motion.div>
          ) : question ? (
            <motion.div
              key={question.sentence}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4 }}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-200"
            >
              {/* Sentence Section */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Temukan Kesalahan:</h2>
                <p className="text-gray-700 text-lg">
                  {renderSentence(question.sentence, question.underlinedParts, question.correctAnswer, isSubmitted, selectedAnswer)}
                </p>
              </div>

              {/* Options Section */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Pilih Opsi yang Salah:</h3>
                <div className="space-y-3">
                  {question.underlinedParts.map((part) => (
                    <motion.label
                      key={part.label}
                      whileHover={{ scale: 1.02 }}
                      className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${
                        isSubmitted
                          ? part.label === question.correctAnswer
                            ? 'border-green-500 bg-green-50'
                            : part.label === selectedAnswer && selectedAnswer !== question.correctAnswer
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200'
                          : selectedAnswer === part.label
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="answer"
                        value={part.label}
                        checked={selectedAnswer === part.label}
                        onChange={() => handleAnswerSelect(part.label)}
                        disabled={isSubmitted}
                        className="mr-3 h-5 w-5 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-medium text-gray-900 mr-2">{part.label}.</span>
                      <span className="text-gray-700 flex-1">{part.text}</span>
                      {isSubmitted && (
                        <span className="ml-2">
                          {part.label === question.correctAnswer ? (
                            <FaCheckCircle className="text-green-500" />
                          ) : part.label === selectedAnswer && selectedAnswer !== question.correctAnswer ? (
                            <FaTimesCircle className="text-red-500" />
                          ) : null}
                        </span>
                      )}
                    </motion.label>
                  ))}
                </div>
              </div>

              {/* Correction Section */}
              {isSubmitted && correction && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.3 }}
                  className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Penjelasan Koreksi</h3>
                  <p className="text-gray-700 mb-2"><strong>General:</strong> {correction.general}</p>
                  <p className="text-gray-700 mb-2"><strong>How to Solve:</strong></p>
                  <ol className="list-decimal list-inside text-gray-700 mb-2">
                    {correction.howToSolve.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                  <p className="text-gray-700 mb-2"><strong>Reason:</strong></p>
                  <ul className="list-disc list-inside text-gray-700">
                    <li><strong>Correct:</strong> {correction.reason.correct}</li>
                    {question.underlinedParts.map((part) => (
                      part.label !== question.correctAnswer && (
                        <li key={part.label}>
                          <strong>{part.label} (Wrong):</strong>{' '}
                          {correction.reason[`wrong${part.label}`] || 'Tidak ada alasan tambahan.'}
                        </li>
                      )
                    ))}
                  </ul>
                </motion.div>
              )}

              {/* Buttons Section */}
              <div className="flex justify-between mt-4">
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitted}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    isSubmitted
                      ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Koreksi
                </button>
                <button
                  onClick={handleNext}
                  disabled={!isSubmitted}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    isSubmitted
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  }`}
                >
                  Lanjut
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-gray-600"
            >
              Gagal memuat soal. Silakan coba lagi.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}