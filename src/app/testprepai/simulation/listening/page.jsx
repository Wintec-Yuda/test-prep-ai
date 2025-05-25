"use client";

import { useState, useEffect, useRef } from "react";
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
  generatePromptLongConversations,
  generatePromptShortConversations,
  generatePromptTalks,
  parseDataJsonArray,
  parseDataJson,
  generatePromptListeningSimulationResult,
} from "@/lib/gemini";
import BackButton from "@/components/BackButton";
import ListeningSimulationResult from "@/components/ListeningSimulationResult";

const TIME = 40 * 60; // 40 menit

export default function ConversationsPage() {
  const [currentQuestionType, setCurrentQuestionType] = useState("short");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState({
    short: [],
    long: [],
    talks: [],
  });
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [maleVoice, setMaleVoice] = useState(null);
  const [femaleVoice, setFemaleVoice] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false); // New state for submit loading
  const [playCounts, setPlayCounts] = useState({
    short: {},
    long: {},
    talks: {},
  });
  const [timeLeft, setTimeLeft] = useState(TIME);
  const [timerStarted, setTimerStarted] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [allAnswered, setAllAnswered] = useState(false);
  const [listeningResult, setListeningResult] = useState(null);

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

  // Fetch questions for all types
	useEffect(() => {
		const fetchQuestions = async () => {
			setIsLoading(true);
			setLoadingMessage("Memuat soal untuk Anda, ini mungkin memakan waktu sekitar 1 menit...");
			try {
				// Fetch Short Conversations
				const promptShort = generatePromptShortConversations(questions.short, 10);
				let allNewQuestionsShort = [];
				for (let i = 0; i < 3; i++) {
					const aiResponse = await generate(promptShort);
					const parsedResult = parseDataJsonArray(aiResponse);
					allNewQuestionsShort = [...allNewQuestionsShort, ...parsedResult];
				}

				// Fetch Long Conversations
				const promptLong = generatePromptLongConversations(questions.long, 4);
				let allNewQuestionsLong = [];
				for (let i = 0; i < 2; i++) {
					const aiResponse = await generate(promptLong);
					const parsedResult = parseDataJsonArray(aiResponse);
					allNewQuestionsLong = [...allNewQuestionsLong, ...parsedResult];
				}

				// Fetch Talks
				const promptTalks = generatePromptTalks(questions.talks, 4);
				let allNewQuestionsTalks = [];
				for (let i = 0; i < 3; i++) {
					const aiResponse = await generate(promptTalks);
					const parsedResult = parseDataJsonArray(aiResponse);
					allNewQuestionsTalks = [...allNewQuestionsTalks, ...parsedResult];
				}

				// Validate question counts
				const isShortValid = allNewQuestionsShort.length === 30;
				const isLongValid =
					allNewQuestionsLong.length === 2 &&
					allNewQuestionsLong.every((q) => q.questions?.length === 4);
				const isTalksValid =
					allNewQuestionsTalks.length === 3 &&
					allNewQuestionsTalks.every((q) => q.questions?.length === 4);

				if (!isShortValid || !isLongValid || !isTalksValid) {
					throw new Error("Jumlah soal tidak sesuai dengan yang diharapkan.");
				}

				// Update questions and play counts
				setQuestions((prev) => ({
					short: [...prev.short, ...allNewQuestionsShort],
					long: [...prev.long, ...allNewQuestionsLong],
					talks: [...prev.talks, ...allNewQuestionsTalks],
				}));

				setPlayCounts((prev) => ({
					short: {
						...prev.short,
						...allNewQuestionsShort.reduce(
							(acc, _, index) => ({
								...acc,
								[questions.short.length + index]: 0,
							}),
							{}
						),
					},
					long: {
						...prev.long,
						...allNewQuestionsLong.reduce(
							(acc, _, index) => ({
								...acc,
								[questions.long.length + index]: 0,
							}),
							{}
						),
					},
					talks: {
						...prev.talks,
						...allNewQuestionsTalks.reduce(
							(acc, _, index) => ({
								...acc,
								[questions.talks.length + index]: 0,
							}),
							{}
						),
					},
				}));
			} catch (error) {
				toast.error("Gagal memuat soal. Silakan coba lagi.", {
					position: "top-right",
				});
			} finally {
				setIsLoading(false);
			}
		};

		fetchQuestions();
	}, []);

  const selectedAnswersRef = useRef(selectedAnswers);

  useEffect(() => {
    selectedAnswersRef.current = selectedAnswers;
  }, [selectedAnswers]);

  // Timer logic
  useEffect(() => {
    if (
      !isLoading &&
      (questions.short.length > 0 ||
        questions.long.length > 0 ||
        questions.talks.length > 0) &&
      !timerStarted
    ) {
      setTimerStarted(true);
    }

    if (timerStarted && !hasSubmitted) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setTimeout(() => {
              handleSubmit(selectedAnswersRef.current);
              toast.info("Waktu habis! Jawaban telah disubmit secara otomatis.", {
                position: "top-right",
              });
            }, 0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [
    isLoading,
    questions.short.length,
    questions.long.length,
    questions.talks.length,
    timerStarted,
    hasSubmitted,
  ]);

  // Hitung total pertanyaan dan periksa apakah semua dijawab
  useEffect(() => {
    const totalShortQuestions = questions.short.length;
    const totalLongQuestions = questions.long.reduce(
      (acc, q) => acc + q.questions.length,
      0
    );
    const totalTalksQuestions = questions.talks.reduce(
      (acc, q) => acc + q.questions.length,
      0
    );
    const totalQuestions =
      totalShortQuestions + totalLongQuestions + totalTalksQuestions;

    const answeredQuestions = Object.keys(selectedAnswers).length;
    setAllAnswered(answeredQuestions === totalQuestions && totalQuestions > 0);
  }, [selectedAnswers, questions.short, questions.long, questions.talks]);

  // Play dialogue audio
  const playContent = (content, question, options, questionIndex, type) => {
    if (!voicesLoaded || !maleVoice || !femaleVoice) {
      toast.error("Audio tidak didukung. Silakan aktifkan teks.", {
        position: "top-right",
      });
      setIsPlaying(false);
      return;
    }

    const currentPlayCount = playCounts[type][questionIndex] || 0;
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
      [type]: {
        ...prev[type],
        [questionIndex]: currentPlayCount + 1,
      },
    }));

    let audioQueue = [];

    if (type === "short") {
      if (!Array.isArray(content)) {
        toast.error("Dialog tidak valid untuk tipe soal ini.", {
          position: "top-right",
        });
        setIsPlaying(false);
        return;
      }

      audioQueue = content.map((line) => {
        const utterance = new SpeechSynthesisUtterance(
          `${line.speaker}: ${line.text}`
        );
        utterance.voice = line.speaker === "Man" ? maleVoice : femaleVoice;
        utterance.rate = 0.8;
        return { utterance, delay: 1000 };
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
    } else if (type === "long") {
      if (!Array.isArray(content)) {
        toast.error("Dialog tidak valid untuk tipe soal ini.", {
          position: "top-right",
        });
        setIsPlaying(false);
        return;
      }

      audioQueue = content.map((line) => {
        const utterance = new SpeechSynthesisUtterance(
          `${line.speaker}: ${line.text}`
        );
        utterance.voice = line.speaker === "Man" ? maleVoice : femaleVoice;
        utterance.rate = 0.8;
        return { utterance, delay: 1000 };
      });
    } else {
      if (!Array.isArray(content)) {
        toast.error("Monolog tidak valid untuk tipe soal ini.", {
          position: "top-right",
        });
        setIsPlaying(false);
        return;
      }

      audioQueue = content.map((line) => {
        const utterance = new SpeechSynthesisUtterance(line.text);
        utterance.voice = femaleVoice;
        utterance.rate = 0.8;
        return { utterance, delay: 500 };
      });
    }

    let currentIndex = 0;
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

  const stopContent = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  };

  const handleSubmit = async (answers) => {
    if (hasSubmitted) return;

		// Scroll to top
		window.scrollTo({ top: 0, behavior: "smooth" });

    setHasSubmitted(true);
    setIsSubmitting(true); // Start submitting loading
    setLoadingMessage("Menganalisis jawaban Anda...");

    try {
      const timeTaken = TIME - timeLeft; // Waktu yang digunakan

      const submittedData = {
        short: questions.short.map((q, index) => ({
          question: q.question,
          options: q.options,
          dialog: q.dialog,
          userAnswer: answers[`short-${index}-${index}`] || null,
          correctAnswer: q.correctAnswer,
        })),
        long: questions.long.map((q, parentIndex) => ({
          dialog: q.dialog,
          questions: q.questions.map((subQ, subIndex) => ({
            question: subQ.question,
            options: subQ.options,
            userAnswer: answers[`long-${parentIndex}-${subIndex}`] || null,
            correctAnswer: subQ.correctAnswer,
          })),
        })),
        talks: questions.talks.map((q, parentIndex) => ({
          monologue: q.monologue,
          questions: q.questions.map((subQ, subIndex) => ({
            question: subQ.question,
            options: subQ.options,
            userAnswer: answers[`talks-${parentIndex}-${subIndex}`] || null,
            correctAnswer: subQ.correctAnswer,
          })),
        })),
        timeTaken: timeTaken,
        playCounts: playCounts,
      };

      const prompt = generatePromptListeningSimulationResult(submittedData);
      const aiResponse = await generate(prompt);
      const parsedResult = parseDataJson(aiResponse);

      setListeningResult(parsedResult);
      toast.success("Jawaban telah disubmit!", { position: "top-right" });
    } catch (error) {
      toast.error("Gagal menganalisis jawaban. Silakan coba lagi.", {
        position: "top-right",
      });
      setHasSubmitted(false); // Allow retry on error
    } finally {
      setIsSubmitting(false); // End submitting loading
    }
  };

  const handleAnswerSelect = (questionIndex, optionLabel) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [`${currentQuestionType}-${currentQuestionIndex}-${questionIndex}`]:
        optionLabel,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions[currentQuestionType].length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      stopContent();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
      stopContent();
    }
  };

  const handleQuestionClick = (index) => {
    setCurrentQuestionIndex(index);
    stopContent();
  };

  const handleTypeChange = (type) => {
    setCurrentQuestionType(type);
    setCurrentQuestionIndex(0);
    stopContent();
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const currentQuestions = questions[currentQuestionType];
  const currentQuestion = currentQuestions[currentQuestionIndex];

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
        <AnimatePresence mode="wait">
          {hasSubmitted && listeningResult ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.5 }}
            >
              <ListeningSimulationResult resultData={listeningResult} />
            </motion.div>
          ) : isSubmitting ? (
            <motion.div
              key="submitting"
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
          ) : (
            <motion.div
              key="test"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.5 }}
            >
              {/* Timer Display */}
              <div className="mb-4 text-center">
                <span className="text-lg font-medium text-gray-900">
                  Sisa Waktu: {formatTime(timeLeft)}
                </span>
              </div>

              {/* Question Type Selector */}
              <div className="mb-6 flex justify-center gap-4">
                {["short", "long", "talks"].map((type) => (
                  <button
                    key={type}
                    onClick={() => handleTypeChange(type)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                      currentQuestionType === type
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    } ${hasSubmitted ? "cursor-not-allowed" : ""}`}
                    disabled={hasSubmitted}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)} Conversations
                  </button>
                ))}
              </div>

              {/* Question Number Container */}
              <div className="mb-6 flex flex-wrap justify-center gap-2">
                {currentQuestions.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionClick(index)}
                    className={`w-10 h-10 rounded-full text-sm font-medium transition-colors duration-200 relative ${
                      currentQuestionIndex === index
                        ? "bg-blue-600 text-white"
                        : selectedAnswers[`${currentQuestionType}-${index}-${index}`] ||
                          Object.keys(selectedAnswers).some((key) =>
                            key.startsWith(`${currentQuestionType}-${index}-`)
                          )
                        ? "bg-green-100 text-green-700 border border-green-500"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    } ${hasSubmitted ? "cursor-not-allowed" : ""}`}
                    disabled={hasSubmitted}
                  >
                    {index + 1}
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
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    >
                      {loadingMessage}
                    </motion.p>
                  </motion.div>
                ) : currentQuestion ? (
                  <motion.div
                    key={`${currentQuestionType}-${currentQuestionIndex}`}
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
                              ? stopContent()
                              : playContent(
                                  currentQuestionType === "talks"
                                    ? currentQuestion.monologue
                                    : currentQuestion.dialog,
                                  currentQuestionType === "talks"
                                    ? currentQuestion.questions[0].question
                                    : currentQuestion.question,
                                  currentQuestionType === "talks"
                                    ? currentQuestion.questions[0].options
                                    : currentQuestion.options,
                                  currentQuestionIndex,
                                  currentQuestionType
                                )
                          }
                          className={`p-2 ${
                            playCounts[currentQuestionType][currentQuestionIndex] >= 2 ||
                            hasSubmitted
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-blue-600 hover:bg-blue-700"
                          } text-white rounded-full transition-colors duration-200`}
                          disabled={
                            playCounts[currentQuestionType][currentQuestionIndex] >= 2 ||
                            hasSubmitted
                          }
                        >
                          {isPlaying ? <RiPauseFill size={20} /> : <RiPlayFill size={20} />}
                        </button>
                        <span className="text-sm text-gray-500">
                          Pemutaran audio:{" "}
                          {playCounts[currentQuestionType][currentQuestionIndex] || 0}/2
                        </span>
                      </div>
                    </div>

                    {/* Questions and Answers */}
                    <div className="mb-6">
                      <h2 className="text-lg font-medium text-gray-900 mb-4">
                        {currentQuestionType === "talks" ? "Pertanyaan" : "Pilih Jawaban"}:
                      </h2>
                      {currentQuestionType === "talks" || currentQuestionType === "long" ? (
                        currentQuestion.questions.map((q, subIndex) => (
                          <div key={subIndex} className="mb-8">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">
                              {q.question}
                            </h3>
                            <div className="space-y-3">
                              {q.options.map((option) => (
                                <label
                                  key={option.label}
                                  className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${
                                    selectedAnswers[
                                      `${currentQuestionType}-${currentQuestionIndex}-${subIndex}`
                                    ] === option.label
                                      ? "border-blue-500 bg-blue-50"
                                      : "border-gray-200 hover:bg-gray-50"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`answer-${currentQuestionType}-${currentQuestionIndex}-${subIndex}`}
                                    value={option.label}
                                    checked={
                                      selectedAnswers[
                                        `${currentQuestionType}-${currentQuestionIndex}-${subIndex}`
                                      ] === option.label
                                    }
                                    onChange={() =>
                                      !hasSubmitted && handleAnswerSelect(subIndex, option.label)
                                    }
                                    className="mr-3 h-5 w-5 text-blue-600 focus:ring-blue-500"
                                    disabled={hasSubmitted}
                                  />
                                  <span className="font-medium text-gray-900 mr-2">
                                    {option.label}.
                                  </span>
                                  <span className="text-gray-700">{option.text}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="grid grid-cols-2 gap-4">
                          {currentQuestion.options.map((option) => (
                            <button
                              key={option.label}
                              onClick={() =>
                                !hasSubmitted &&
                                handleAnswerSelect(currentQuestionIndex, option.label)
                              }
                              className={`p-3 rounded-lg border text-lg font-medium transition-colors duration-200 ${
                                selectedAnswers[
                                  `short-${currentQuestionIndex}-${currentQuestionIndex}`
                                ] === option.label
                                  ? "border-blue-500 bg-blue-50 text-blue-700"
                                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
                              } ${hasSubmitted ? "cursor-not-allowed" : "cursor-pointer"}`}
                              disabled={hasSubmitted}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Navigation Buttons and Submit Button */}
                    <div className="flex items-center justify-between mt-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handlePrevious}
                          disabled={currentQuestionIndex === 0 || hasSubmitted}
                          className={`p-2 rounded-full transition-colors duration-200 ${
                            currentQuestionIndex === 0 || hasSubmitted
                              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                              : "bg-blue-600 text-white hover:bg-blue-700"
                          }`}
                        >
                          <RiArrowLeftSLine size={20} />
                        </button>
                        <button
                          onClick={handleNext}
                          disabled={
                            currentQuestionIndex === currentQuestions.length - 1 ||
                            hasSubmitted
                          }
                          className={`p-2 rounded-full transition-colors duration-200 ${
                            currentQuestionIndex === currentQuestions.length - 1 ||
                            hasSubmitted
                              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                              : "bg-blue-600 text-white hover:bg-blue-700"
                          }`}
                        >
                          <RiArrowRightSLine size={20} />
                        </button>
                      </div>
                      <button
                        onClick={() => {
                          if (!allAnswered) {
                            toast.error("Harap jawab semua pertanyaan sebelum submit!", {
                              position: "top-right",
                            });
                            return;
                          }
                          handleSubmit(selectedAnswersRef.current);
                        }}
                        disabled={hasSubmitted || !allAnswered}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                          hasSubmitted || !allAnswered
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-green-600 text-white hover:bg-green-700"
                        }`}
                      >
                        Submit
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
                    <p>Maaf, terjadi kesalahan saat memuat soal. 🙏 Silakan coba muat ulang halaman dan coba lagi.</p>
										<button
											onClick={() => window.location.reload()}
											className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
										>
											Muat Ulang
										</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}