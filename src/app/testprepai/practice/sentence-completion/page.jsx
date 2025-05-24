'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { generate, generatePromptSentenceCompletion, generatePromptCorrectSentenceCompletion, parseDataJson } from '@/lib/gemini';
import BackButton from '@/components/BackButton';

export default function SentenceCompletionPage() {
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
        const prompt = generatePromptSentenceCompletion(questionHistory);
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
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll ke atas di awal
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
          options: question.options,
          correctAnswer: question.correctAnswer,
        },
        userAnswer: selectedAnswer,
      };
      const prompt = generatePromptCorrectSentenceCompletion(input);
      const aiResponse = await generate(prompt);
      const parsedCorrection = parseDataJson(aiResponse);
      setCorrection(parsedCorrection);
    } catch (error) {
      toast.error("Gagal menghasilkan koreksi. Silakan coba lagi.", { position: "top-right" });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = async () => {
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll ke atas di awal
    setIsLoading(true);
    setLoadingMessage("Mempersiapkan soal berikutnya untuk Anda...");
    try {
      if (question) {
        setQuestionHistory(prev => [...prev.slice(-5), question]);
      }

      const prompt = generatePromptSentenceCompletion(questionHistory);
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

  // Render sentence with highlighted blank
  const renderSentence = (sentence, correctAnswer, isSubmitted) => {
    const parts = sentence.split('______');
    if (parts.length !== 2) return sentence;
    return (
      <>
        {parts[0]}
        {isSubmitted && correctAnswer ? (
          <span className="font-bold text-green-600">{question.options.find(opt => opt.label === correctAnswer)?.text}</span>
        ) : (
          <motion.span
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="inline-block border-b-2 border-blue-600 mx-1"
          >
            ______
          </motion.span>
        )}
        {parts[1]}
      </>
    );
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
          Latihan Soal: Sentence Completion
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
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
            >
              {/* Sentence Section */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Lengkapi Kalimat:</h2>
                <p className="text-gray-700 text-lg">
                  {renderSentence(question.sentence, question.correctAnswer, isSubmitted)}
                </p>
              </div>

              {/* Options Section */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Pilih Jawaban:</h3>
                <div className="space-y-3">
                  {question.options.map((option) => (
                    <motion.label
                      key={option.label}
                      whileHover={{ scale: 1.02 }}
                      className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${
                        isSubmitted
                          ? option.label === question.correctAnswer
                            ? 'border-green-500 bg-green-50'
                            : selectedAnswer === option.label
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200'
                          : selectedAnswer === option.label
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="answer"
                        value={option.label}
                        checked={selectedAnswer === option.label}
                        onChange={() => handleAnswerSelect(option.label)}
                        disabled={isSubmitted}
                        className="mr-3 h-5 w-5 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-medium text-gray-900 mr-2">{option.label}.</span>
                      <span className="text-gray-700 flex-1">{option.text}</span>
                      {isSubmitted && (
                        <span className="ml-2">
                          {option.label === question.correctAnswer ? (
                            <FaCheckCircle className="text-green-500" />
                          ) : selectedAnswer === option.label ? (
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
                    {question.options.map((option) => (
                      option.label !== question.correctAnswer && (
                        <li key={option.label}>
                          <strong>{option.label} (Wrong):</strong>{' '}
                          {correction.reason[`wrong${option.label}`] || 'Tidak ada alasan tambahan.'}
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