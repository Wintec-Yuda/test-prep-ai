'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { generate, generatePromptReadingComprehensionVocabulary, generatePromptCorrectReadingComprehensionVocabulary, parseDataJson } from '@/lib/gemini';
import BackButton from '@/components/BackButton';

export default function ReadingComprehensionVocabularyPage() {
  const [questions, setQuestions] = useState([]);
  const [questionHistory, setQuestionHistory] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [corrections, setCorrections] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  // Fetch initial questions when the page loads
  useEffect(() => {
    const fetchInitialQuestions = async () => {
      setIsLoading(true);
      setLoadingMessage("Memuat soal pertama untuk Anda...");
      try {
        const prompt = generatePromptReadingComprehensionVocabulary(questionHistory);
        const aiResponse = await generate(prompt);
        const parsedResult = parseDataJson(aiResponse);
        setQuestions(parsedResult.questions);
      } catch (error) {
        toast.error("Gagal memuat soal. Silakan coba lagi.", { position: "top-right" });
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialQuestions();
  }, []);

  const handleAnswerSelect = (questionIndex, label) => {
    if (!isSubmitted) {
      setSelectedAnswers(prev => ({ ...prev, [questionIndex]: label }));
    }
  };

  const handleSubmitAll = async () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const unanswered = questions.some((_, idx) => !selectedAnswers[idx]);
    if (unanswered) {
      toast.warn("Jawab semua soal terlebih dahulu!", { position: "top-right" });
      return;
    }

    setIsSubmitted(true);
    setIsLoading(true);
    setLoadingMessage("Mengoreksi semua jawaban Anda...");

    try {
      const newCorrections = {};

      for (let idx = 0; idx < questions.length; idx++) {
        const input = {
          question: {
            text: questions[0].text,
            question: questions[idx].question,
            options: questions[idx].options,
            correctAnswer: questions[idx].correctAnswer,
          },
          userAnswer: selectedAnswers[idx],
        };
        const prompt = generatePromptCorrectReadingComprehensionVocabulary(input);
        const aiResponse = await generate(prompt);
        const parsedCorrection = parseDataJson(aiResponse);
        newCorrections[idx] = parsedCorrection;
      }

      setCorrections(newCorrections);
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
      if (questions.length > 0) {
        setQuestionHistory(prev => [...prev.slice(-5), { text: questions[0].text, questions }]);
      }

      const prompt = generatePromptReadingComprehensionVocabulary(questionHistory);
      const aiResponse = await generate(prompt);
      const parsedResult = parseDataJson(aiResponse);

      const isDuplicate = questionHistory.some(item => item.text === parsedResult.questions[0].text);
      if (isDuplicate) {
        return handleNext();
      }

      setQuestions(parsedResult.questions);
      setSelectedAnswers({});
      setIsSubmitted(false);
      setCorrections({});
    } catch (error) {
      toast.error("Gagal memuat soal baru. Silakan coba lagi.", { position: "top-right" });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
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
          Latihan Soal: Reading Comprehension - Vocabulary in Context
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
          ) : questions.length > 0 ? (
            <motion.div
              key={questions[0].text}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4 }}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
            >
              {/* Text Section */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Bacaan:</h2>
                <p className="text-gray-700 text-lg whitespace-pre-wrap">{questions[0].text}</p>
              </div>

              {/* Questions Section */}
              {questions.map((question, idx) => (
                <div key={idx} className="mb-8">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">{`${idx + 1}. ${question.question}`}</h3>
                  <div className="space-y-3">
                    {question.options.map((option) => (
                      <motion.label
                        key={option.label}
                        whileHover={{ scale: 1.02 }}
                        className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${
                          isSubmitted
                            ? option.label === question.correctAnswer
                              ? 'border-green-500 bg-green-50'
                              : selectedAnswers[idx] === option.label
                              ? 'border-red-500 bg-red-50'
                              : 'border-gray-200'
                            : selectedAnswers[idx] === option.label
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`answer-${idx}`}
                          value={option.label}
                          checked={selectedAnswers[idx] === option.label}
                          onChange={() => handleAnswerSelect(idx, option.label)}
                          disabled={isSubmitted}
                          className="mr-3 h-5 w-5 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="font-medium text-gray-900 mr-2">{option.label}.</span>
                        <span className="text-gray-700 flex-1">{option.text}</span>
                        {isSubmitted && (
                          <span className="ml-2">
                            {option.label === question.correctAnswer ? (
                              <FaCheckCircle className="text-green-500" />
                            ) : selectedAnswers[idx] === option.label ? (
                              <FaTimesCircle className="text-red-500" />
                            ) : null}
                          </span>
                        )}
                      </motion.label>
                    ))}
                  </div>

                  {/* Correction Section */}
                  {isSubmitted && corrections[idx] && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ duration: 0.3 }}
                      className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Penjelasan Koreksi</h4>
                      <p className="text-gray-700 mb-2"><strong>Umum:</strong> {corrections[idx].general}</p>
                      <p className="text-gray-700 mb-2"><strong>Cara Menyelesaikan:</strong></p>
                      <ol className="list-decimal list-inside text-gray-700 mb-2">
                        {corrections[idx].howToSolve.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                      <p className="text-gray-700 mb-2"><strong>Alasan:</strong></p>
                      <ul className="list-disc list-inside text-gray-700">
                        <li><strong>Benar:</strong> {corrections[idx].reason.correct}</li>
                        {question.options.map((option) => (
                          option.label !== question.correctAnswer && (
                            <li key={option.label}>
                              <strong>{option.label} (Salah):</strong>{' '}
                              {corrections[idx].reason[`wrong${option.label}`] || 'Tidak ada alasan tambahan.'}
                            </li>
                          )
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </div>
              ))}

              {/* Buttons Section */}
              <div className="flex justify-between mt-6">
                <button
                  onClick={handleSubmitAll}
                  disabled={isSubmitted}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    isSubmitted
                      ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Koreksi Semua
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
