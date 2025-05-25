"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  RiPlayFill,
  RiPauseFill,
  RiArrowLeftSLine,
  RiArrowRightSLine,
} from "react-icons/ri";
import {
  generate,
  generatePromptShortConversations,
  parseDataJsonArray,
} from "@/lib/gemini";
import BackButton from "@/components/BackButton";

export default function ShortConversationsPage() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [shortQuestions, setShortQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [maleVoice, setMaleVoice] = useState(null);
  const [femaleVoice, setFemaleVoice] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [playCounts, setPlayCounts] = useState({});
  const [timeLeft, setTimeLeft] = useState(20 * 60); // 20 minutes in seconds
  const [timerStarted, setTimerStarted] = useState(false);

  // Load voices for speech synthesis
  useEffect(() => {
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      const voices = synth.getVoices();
      if (voices.length > 0) {
        setVoicesLoaded(true);
        const female =
          voices.find((voice) => voice.name.toLowerCase().includes("female")) ||
          voices[0];
        const male =
          voices.find((voice) => voice.name.toLowerCase().includes("male")) ||
          voices[1] ||
          voices[0];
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

  // Initialize with fetched questions
  useEffect(() => {
    const fetchInitialQuestion = async () => {
      setIsLoading(true);
      setLoadingMessage("Memuat soal Short Conversations...");
      try {
        const prompt = generatePromptShortConversations(shortQuestions, 10);
        let allNewQuestions = [];

        // Fetch questions 3 times
        for (let i = 0; i < 3; i++) {
          const aiResponse = await generate(prompt);
          const parsedResult = parseDataJsonArray(aiResponse);
          allNewQuestions = [...allNewQuestions, ...parsedResult];
        }

        // Update shortQuestions with all fetched questions
        setShortQuestions((prev) => [...prev, ...allNewQuestions]);

        // Initialize play count for the new questions
        setPlayCounts((prev) => {
          const newCounts = { ...prev };
          allNewQuestions.forEach((_, index) => {
            newCounts[shortQuestions.length + index] = 0;
          });
          return newCounts;
        });
      } catch (error) {
        toast.error("Gagal memuat soal. Silakan coba lagi.", {
          position: "top-right",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialQuestion();
  }, []);

  // Timer logic
  useEffect(() => {
    if (!isLoading && shortQuestions.length > 0 && !timerStarted) {
      setTimerStarted(true); // Start timer once questions are loaded
    }

    if (timerStarted) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            console.log("Waktu habis! Berpindah ke section berikutnya.");
            // Add section-switching logic here in the future
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isLoading, shortQuestions, timerStarted]);

  const playDialogue = (dialog, question, options, questionIndex) => {
    if (!voicesLoaded || !maleVoice || !femaleVoice) {
      toast.error("Audio tidak didukung. Silakan aktifkan teks.", {
        position: "top-right",
      });
      setIsPlaying(false);
      return;
    }

    const currentPlayCount = playCounts[questionIndex] || 0;
    if (currentPlayCount >= 2) {
      toast.error("Anda telah mencapai batas pemutaran audio (2 kali).", {
        position: "top-right",
      });
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();
    setIsPlaying(true);

    setPlayCounts((prev) => ({
      ...prev,
      [questionIndex]: currentPlayCount + 1,
    }));

    let currentIndex = 0;
    const audioQueue = [];

    dialog.forEach((line) => {
      const utterance = new SpeechSynthesisUtterance(
        `${line.speaker === "Man" ? "Man:" : "Woman:"} ${line.text}`
      );
      utterance.voice = line.speaker === "Man" ? maleVoice : femaleVoice;
      utterance.rate = 0.8;
      audioQueue.push({ utterance, delay: 1000 });
    });

    const questionUtterance = new SpeechSynthesisUtterance(
      `Question: ${question}`
    );
    questionUtterance.voice = femaleVoice;
    questionUtterance.rate = 0.8;
    audioQueue.push({ utterance: questionUtterance, delay: 1000 });

    const optionsText = options
      .map((opt) => `${opt.label}: ${opt.text}`)
      .join(", ");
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
    const currentQuestion = shortQuestions[currentQuestionIndex];
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: label,
    }));
    if (label === currentQuestion.correctAnswer) {
      toast.success("Jawaban benar!", { position: "top-right" });
    } else {
      toast.error(
        `Jawaban salah. Jawaban yang benar adalah ${currentQuestion.correctAnswer}.`,
        { position: "top-right" }
      );
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < shortQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setIsPlaying(false);
      window.speechSynthesis.cancel();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
      setIsPlaying(false);
      window.speechSynthesis.cancel();
    }
  };

  const handleQuestionClick = (index) => {
    setCurrentQuestionIndex(index);
    setIsPlaying(false);
    window.speechSynthesis.cancel();
  };

  // Format timeLeft into MM:SS
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const currentQuestion = shortQuestions[currentQuestionIndex];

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
        {/* Timer Display */}
        <div className="mb-4 text-center">
          <span className="text-lg font-medium text-gray-900">
            Sisa Waktu: {formatTime(timeLeft)}
          </span>
        </div>

        {/* Question Number Container */}
        <div className="mb-6 flex flex-wrap justify-center gap-2">
          {shortQuestions.map((_, index) => (
            <button
              key={index}
              onClick={() => handleQuestionClick(index)}
              className={`w-10 h-10 rounded-full text-sm font-medium transition-colors duration-200 relative ${
                currentQuestionIndex === index
                  ? "bg-blue-600 text-white"
                  : selectedAnswers[index]
                  ? "bg-green-100 text-green-700 border border-green-500"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {index + 1}
              {selectedAnswers[index] && (
                <span className="absolute -top-1 -right-1 text-green-500">✓</span>
              )}
            </button>
          ))}
        </div>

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
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                {loadingMessage}
              </motion.p>
            </motion.div>
          ) : currentQuestion ? (
            <motion.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4 }}
              className="bg-white p-6 rounded-xl shadow-md border border-gray-100"
            >
              {/* Play/Stop Button */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      isPlaying
                        ? stopDialogue()
                        : playDialogue(
                            currentQuestion.dialog,
                            currentQuestion.question,
                            currentQuestion.options,
                            currentQuestionIndex
                          )
                    }
                    className={`p-2 ${
                      playCounts[currentQuestionIndex] >= 2
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700"
                    } text-white rounded-full transition-colors duration-200`}
                    disabled={playCounts[currentQuestionIndex] >= 2}
                  >
                    {isPlaying ? (
                      <RiPauseFill size={20} />
                    ) : (
                      <RiPlayFill size={20} />
                    )}
                  </button>
                  <span className="text-sm text-gray-500">
                    Pemutaran audio: {playCounts[currentQuestionIndex] || 0}/2
                  </span>
                </div>
              </div>

              {/* Answer Selection */}
              <div className="mb-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  Pilih Jawaban:
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {currentQuestion.options.map((option) => (
                    <button
                      key={option.label}
                      onClick={() => handleAnswerSelect(option.label)}
                      className={`p-3 rounded-lg border text-lg font-medium transition-colors duration-200 ${
                        selectedAnswers[currentQuestionIndex] === option.label
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-200 text-gray-700 hover:bg-gray-50"
                      } cursor-pointer`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Next/Previous Buttons */}
              <div className="flex items-center justify-between mt-6">
                <button
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0}
                  className={`p-2 rounded-full transition-colors duration-200 ${
                    currentQuestionIndex === 0
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  <RiArrowLeftSLine size={20} />
                </button>
                <button
                  onClick={handleNext}
                  disabled={currentQuestionIndex === shortQuestions.length - 1}
                  className={`p-2 rounded-full transition-colors duration-200 ${
                    currentQuestionIndex === shortQuestions.length - 1
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  <RiArrowRightSLine size={20} />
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