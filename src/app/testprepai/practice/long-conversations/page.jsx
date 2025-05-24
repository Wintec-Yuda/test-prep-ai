'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { RiPlayFill, RiPauseFill, RiEyeLine, RiEyeOffLine } from 'react-icons/ri';
import { generate, generatePromptLongConversations, generatePromptCorrectLongConversations, parseDataJson } from '@/lib/gemini';
import BackButton from '@/components/BackButton';

export default function LongConversationsPage() {
  const [conversation, setConversation] = useState(null);
  const [dialogHistory, setDialogHistory] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [maleVoice, setMaleVoice] = useState(null);
  const [femaleVoice, setFemaleVoice] = useState(null);
  const [showText, setShowText] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [corrections, setCorrections] = useState({});
  const [loadingMessage, setLoadingMessage] = useState('');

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

  // Fetch initial conversation when the page loads
  useEffect(() => {
    const fetchInitialConversation = async () => {
      setIsLoading(true);
      setLoadingMessage("Memuat percakapan pertama untuk Anda...");
      try {
        const prompt = generatePromptLongConversations(dialogHistory);
        const aiResponse = await generate(prompt);
        const parsedResult = parseDataJson(aiResponse);
        setConversation(parsedResult);
      } catch (error) {
        toast.error("Gagal memuat percakapan. Silakan coba lagi.", { position: "top-right" });
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialConversation();
  }, []);

  const playDialogue = (dialog) => {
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
      const utterance = new SpeechSynthesisUtterance(`${line.speaker}: ${line.text}`);
      utterance.voice = line.speaker === "Man" ? maleVoice : femaleVoice;
      utterance.rate = 0.8;
      audioQueue.push({ utterance, delay: 1000 });
    });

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

  const handleAnswerSelect = (questionIndex, label) => {
    if (!isSubmitted) {
      setSelectedAnswers(prev => ({
        ...prev,
        [questionIndex]: label,
      }));
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(selectedAnswers).length !== conversation.questions.length) {
      toast.warn("Pilih jawaban untuk semua pertanyaan terlebih dahulu!", { position: "top-right" });
      return;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsSubmitted(true);
    setIsLoading(true);
    setLoadingMessage("Sedang mengoreksi jawaban Anda...");

    try {
      const newCorrections = {};
      for (let i = 0; i < conversation.questions.length; i++) {
        const input = {
          question: {
            dialog: conversation.dialog,
            question: conversation.questions[i].question,
            options: conversation.questions[i].options,
            correctAnswer: conversation.questions[i].correctAnswer,
          },
          userAnswer: selectedAnswers[i],
        };
        const prompt = generatePromptCorrectLongConversations(input);
        const aiResponse = await generate(prompt);
        const parsedCorrection = parseDataJson(aiResponse);
        newCorrections[i] = parsedCorrection;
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
    setLoadingMessage("Mempersiapkan percakapan berikutnya untuk Anda...");
    try {
      if (conversation) {
        setDialogHistory(prev => [...prev.slice(-5), conversation]);
      }

      const prompt = generatePromptLongConversations(dialogHistory);
      const aiResponse = await generate(prompt);
      const parsedResult = parseDataJson(aiResponse);

      const isDuplicate = dialogHistory.some(item =>
        item.dialog[0].text === parsedResult.dialog[0].text &&
        item.dialog[1].text === parsedResult.dialog[1].text
      );

      if (isDuplicate) {
        return handleNext();
      }

      setConversation(parsedResult);
      setSelectedAnswers({});
      setIsSubmitted(false);
      setShowText(false);
      setCorrections({});
      stopDialogue();
    } catch (error) {
      toast.error("Gagal memuat percakapan baru. Silakan coba lagi.", { position: "top-right" });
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
          Latihan Soal: Long Conversations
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
          ) : conversation ? (
            <motion.div
              key={conversation.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4 }}
              className="bg-white p-6 rounded-xl shadow-md border border-gray-100"
            >
              {/* Control Buttons */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={() => (isPlaying ? stopDialogue() : playDialogue(conversation.dialog))}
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
                  {conversation.dialog.map((line, index) => (
                    <p key={index} className="text-gray-700 mb-2">
                      <span className="font-medium">{line.speaker}:</span> {line.text}
                    </p>
                  ))}
                </div>
              )}

              {/* Questions Section */}
              <div className="mb-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Pertanyaan:</h2>
                {conversation.questions.map((q, index) => (
                  <div key={index} className="mb-8">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">{q.question}</h3>
                    <div className="space-y-3">
                      {q.options.map((option) => (
                        <label
                          key={option.label}
                          className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${
                            isSubmitted
                              ? option.label === q.correctAnswer
                                ? 'border-green-500 bg-green-50'
                                : selectedAnswers[index] === option.label
                                ? 'border-red-500 bg-red-50'
                                : 'border-gray-200'
                              : selectedAnswers[index] === option.label
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:bg-gray-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`answer-${index}`}
                            value={option.label}
                            checked={selectedAnswers[index] === option.label}
                            onChange={() => handleAnswerSelect(index, option.label)}
                            disabled={isSubmitted}
                            className="mr-3 h-5 w-5 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="font-medium text-gray-900 mr-2">{option.label}.</span>
                          <span className="text-gray-700">{option.text}</span>
                        </label>
                      ))}
                    </div>
                    {/* Correction Section */}
                    {isSubmitted && corrections[index] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.3 }}
                        className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200"
                      >
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Penjelasan Koreksi</h3>
                        <p className="text-gray-700 mb-2"><strong>General:</strong> {corrections[index].general}</p>
                        <p className="text-gray-700 mb-2"><strong>How to Solve:</strong></p>
                        <ol className="list-decimal list-inside text-gray-700 mb-2">
                          {corrections[index].howToSolve.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                        <p className="text-gray-700 mb-2"><strong>Reason:</strong></p>
                        <ul className="list-disc list-inside text-gray-700">
                          <li><strong>Correct:</strong> {corrections[index].reason.correct}</li>
                          {q.options.map((option) => (
                            option.label !== q.correctAnswer && (
                              <li key={option.label}>
                                <strong>{option.label} (Wrong):</strong>{' '}
                                {corrections[index].reason[`wrong${option.label}`] || 'Tidak ada alasan tambahan.'}
                              </li>
                            )
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </div>
                ))}
              </div>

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
              Gagal memuat percakapan. Silakan coba lagi.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}