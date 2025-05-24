'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { RiPlayFill, RiPauseFill, RiEyeLine, RiEyeOffLine } from 'react-icons/ri';
import { generate, generatePromptShortConversations, generatePromptCorrectShortConversations, parseDataJson } from '@/lib/gemini';
import BackButton from '@/components/BackButton';

export default function ShortConversationsPage() {
  const [Question, setQuestion] = useState(null);
  const [dialogHistory, setDialogHistory] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [maleVoice, setMaleVoice] = useState(null);
  const [femaleVoice, setFemaleVoice] = useState(null);
  const [showText, setShowText] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [correction, setCorrection] = useState(null);
  const [loadingMessage, setLoadingMessage] = useState(''); // State baru untuk pesan loading

  // Load voices for speech synthesis
  useEffect(() => {
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      const voices = synth.getVoices();
      if (voices.length > 0) {
        setVoicesLoaded(true);
        const female = voices.find(voice => voice.name.toLowerCase().includes("female")) || voices[0];
        const male = voices.find(voice => voice.name.toLowerCase().includes("male")) || voices[1] || voices[0];
        setMaleVoice(male);
        setFemaleVoice(female);
      }
    };

    loadVoices();
    synth.onvoiceschanged = loadVoices;

    return () => {
      synth.cancel();
      synth.onvoiceschanged = null;
    };
  }, []);

  // Fetch initial question when the page loads
  useEffect(() => {
    const fetchInitialQuestion = async () => {
      setIsLoading(true);
      setLoadingMessage("Memuat soal pertama untuk Anda..."); // Pesan khusus untuk soal awal
      try {
        const prompt = generatePromptShortConversations(dialogHistory);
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

  const playDialogue = (dialog, question, options) => {
    if (!voicesLoaded || !maleVoice || !femaleVoice) {
      toast.error("Audio tidak didukung. Silakan aktifkan teks.", { position: "top-right" });
      setShowText(true);
      setIsPlaying(false);
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();
    setIsPlaying(true);

    let currentIndex = 0;
    const audioQueue = [];

    dialog.forEach(line => {
      const utterance = new SpeechSynthesisUtterance(`${line.speaker === "Man" ? "Man:" : "Woman:"} ${line.text}`);
      utterance.voice = line.speaker === "Man" ? maleVoice : femaleVoice;
      utterance.rate = 0.8;
      audioQueue.push({ utterance, delay: 1000 });
    });

    const questionUtterance = new SpeechSynthesisUtterance(`Question: ${question}`);
    questionUtterance.voice = femaleVoice;
    questionUtterance.rate = 0.8;
    audioQueue.push({ utterance: questionUtterance, delay: 1000 });

    const optionsText = options.map(opt => `${opt.label}: ${opt.text}`).join(", ");
    const optionsUtterance = new SpeechSynthesisUtterance(optionsText);
    optionsUtterance.voice = maleVoice;
    optionsUtterance.rate = 0.8;
    audioQueue.push({ utterance: optionsUtterance, delay: 500 });

    const speakNext = () => {
      if (currentIndex >= audioQueue.length) {
        setIsPlaying(false);
        return;
      }

      const { utterance, delay } = audioQueue[currentIndex];
      utterance.onend = () => {
        setTimeout(() => {
          currentIndex++;
          speakNext();
        }, delay);
      };
      synth.speak(utterance);
    };

    speakNext();
  };

  const stopDialogue = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  };

  const handleAnswerSelect = (label) => {
    if (!isSubmitted) {
      setSelectedAnswer(label);
    }
  };

  const handleSubmit = async () => {
    if (!selectedAnswer) {
      toast.warn("Pilih jawaban terlebih dahulu!", { position: "top-right" });
      return;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsSubmitted(true);
    setIsLoading(true);
    setLoadingMessage("Sedang mengoreksi jawaban Anda..."); // Pesan khusus untuk koreksi

    try {
      const input = {
        question: Question,
        userAnswer: selectedAnswer,
      };
      const prompt = generatePromptCorrectShortConversations(input);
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsLoading(true);
    setLoadingMessage("Mempersiapkan soal berikutnya untuk Anda..."); // Pesan khusus untuk soal berikutnya
    try {
      if (Question) {
        setDialogHistory(prev => [...prev.slice(-5), Question]);
      }

      const prompt = generatePromptShortConversations(dialogHistory);
      const aiResponse = await generate(prompt);
      const parsedResult = parseDataJson(aiResponse);
      
      const isDuplicate = dialogHistory.some(item => 
        item.dialog[0].text === parsedResult.dialog[0].text &&
        item.dialog[1].text === parsedResult.dialog[1].text
      );

      if (isDuplicate) {
        return handleNext();
      }

      setQuestion(parsedResult);
      setSelectedAnswer(null);
      setIsSubmitted(false);
      setShowText(false);
      setCorrection(null);
      stopDialogue();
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
          Latihan Soal: Short Conversations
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
          ) : Question ? (
            <motion.div
              key={Question.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4 }}
              className="bg-white p-6 rounded-xl shadow-md border border-gray-100"
            >
              {/* Control Buttons */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={() =>
                    isPlaying
                      ? stopDialogue()
                      : playDialogue(Question.dialog, Question.question, Question.options)
                  }
                  className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors duration-200"
                >
                  {isPlaying ? <RiPauseFill size={20} /> : <RiPlayFill size={20} />}
                </button>
                <button
                  onClick={() => setShowText(!showText)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                >
                  {showText ? <RiEyeOffLine size={20} /> : <RiEyeLine size={20} />}
                  {showText ? "Sembunyikan Teks" : "Tampilkan Teks"}
                </button>
              </div>

              {/* Dialog Section */}
              {showText && (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Dialog</h2>
                  {Question.dialog.map((line, index) => (
                    <p key={index} className="text-gray-700 mb-2">
                      <span className="font-medium">{line.speaker}:</span> {line.text}
                    </p>
                  ))}
                </div>
              )}

              {/* Question Section (With Text) */}
              {showText && (
                <div className="mb-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">{Question.question}</h2>
                  <div className="space-y-3">
                    {Question.options.map((option) => (
                      <label
                        key={option.label}
                        className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${
                          isSubmitted
                            ? option.label === Question.correctAnswer
                              ? 'border-green-500 bg-green-50'
                              : option.label === selectedAnswer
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
                        <span className="text-gray-700">{option.text}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Answer Selection Without Text */}
              {!showText && (
                <div className="mb-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Pilih Jawaban:</h2>
                  <div className="grid grid-cols-2 gap-4">
                    {Question.options.map((option) => (
                      <button
                        key={option.label}
                        onClick={() => handleAnswerSelect(option.label)}
                        disabled={isSubmitted}
                        className={`p-3 rounded-lg border text-lg font-medium transition-colors duration-200 ${
                          isSubmitted
                            ? option.label === Question.correctAnswer
                              ? 'border-green-500 bg-green-50 text-green-700'
                              : option.label === selectedAnswer
                              ? 'border-red-500 bg-red-50 text-red-700'
                              : 'border-gray-200 text-gray-700'
                            : selectedAnswer === option.label
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                        } ${isSubmitted ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Correction Section */}
              {isSubmitted && correction && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.3 }}
                  className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Penjelasan Koreksi</h3>
                  <p className="text-gray-700 mb-2"><strong>General:</strong> {correction.general}</p>
                  <p className="text-gray-700 mb-2"><strong>How to Solve:</strong></p>
                  <ol className="list-decimal list-inside text-gray-700 mb-2">
                    {correction.howToSolve.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ol>
                  <p className="text-gray-700 mb-2"><strong>Reason:</strong></p>
                  <ul className="list-disc list-inside text-gray-700">
                    <li><strong>Correct:</strong> {correction.reason.correct}</li>
                    {Question.options.map((option) => (
                      option.label !== Question.correctAnswer && (
                        <li key={option.label}>
                          <strong>{option.label} (Wrong):</strong> {correction.reason[`wrong${option.label}`] || 'Tidak ada alasan tambahan.'}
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