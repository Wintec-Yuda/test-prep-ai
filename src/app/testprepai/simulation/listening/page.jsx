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
import ErrorMessageSimulation from "@/components/ErrorMessageSimulation";

const TIME = 40 * 60; // 40 minutes

export default function ListeningPage() {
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
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      setLoadingMessage("Loading your questions, this may take about a minute...");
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
          const parsedResult = parseDataJson(aiResponse);
          
          allNewQuestionsLong = [...allNewQuestionsLong, parsedResult];
        }

        // Fetch Talks
        const promptTalks = generatePromptTalks(questions.talks, 4);
        let allNewQuestionsTalks = [];
        for (let i = 0; i < 3; i++) {
          const aiResponse = await generate(promptTalks);
          const parsedResult = parseDataJson(aiResponse);
          
          allNewQuestionsTalks = [...allNewQuestionsTalks, parsedResult];
        }

        // Validate Short Conversations (30 questions)
        const isShortValid = 
          Array.isArray(allNewQuestionsShort) && // Ensure array
          allNewQuestionsShort.length === 30 && // Exactly 30 Short Conversations
          allNewQuestionsShort.every(item => 
            item.dialog && // Dialog exists
            Array.isArray(item.dialog) && // Dialog is an array
            item.dialog.length === 2 && // Exactly 2 exchanges (Man/Woman)
            item.dialog.every(d => 
              d.speaker && ['Man', 'Woman'].includes(d.speaker) && // Valid speaker
              typeof d.text === 'string' && d.text.trim() !== '' // Valid text
            ) &&
            typeof item.question === 'string' && item.question.trim() !== '' && // Valid question text
            item.options && // Options exist
            Array.isArray(item.options) && // Options is an array
            item.options.length === 4 && // Exactly 4 options
            item.options.every(opt => 
              opt.label && ['A', 'B', 'C', 'D'].includes(opt.label) && // Valid label
              typeof opt.text === 'string' && opt.text.trim() !== '' // Valid option text
            ) &&
            item.correctAnswer && ['A', 'B', 'C', 'D'].includes(item.correctAnswer) // Valid correct answer
          );

        // Validate Long Conversations (2 conversations, 4 questions each)
        const isLongValid = 
          Array.isArray(allNewQuestionsLong) && // Ensure array
          allNewQuestionsLong.length === 2 && // Exactly 2 Long Conversations
          allNewQuestionsLong.every(item => 
            item.dialog && // Dialog exists
            Array.isArray(item.dialog) && // Dialog is an array
            item.dialog.length >= 4 && // At least 4 exchanges for Long Conversations
            item.dialog.every(d => 
              d.speaker && ['Man', 'Woman'].includes(d.speaker) && // Valid speaker
              typeof d.text === 'string' && d.text.trim() !== '' // Valid text
            ) &&
            item.questions && // Questions exist
            Array.isArray(item.questions) && // Questions is an array
            item.questions.length === 4 && // Exactly 4 questions
            item.questions.every(q => 
              typeof q.question === 'string' && q.question.trim() !== '' && // Valid question text
              q.options && // Options exist
              Array.isArray(q.options) && // Options is an array
              q.options.length === 4 && // Exactly 4 options
              q.options.every(opt => 
                opt.label && ['A', 'B', 'C', 'D'].includes(opt.label) && // Valid label
                typeof opt.text === 'string' && opt.text.trim() !== '' // Valid option text
              ) &&
              q.correctAnswer && ['A', 'B', 'C', 'D'].includes(q.correctAnswer) // Valid correct answer
            )
          );

        // Validate Talks (3 talks, 4 questions each)
        const isTalksValid = 
          Array.isArray(allNewQuestionsTalks) && // Ensure array
          allNewQuestionsTalks.length === 3 && // Exactly 3 Talks
          allNewQuestionsTalks.every(item => 
            item.monologue && // Monologue exists
            Array.isArray(item.monologue) && // Monologue is an array
            item.monologue.length >= 1 && // At least 1 monologue segment
            item.monologue.every(m => 
              typeof m.text === 'string' && m.text.trim() !== '' // Valid text
            ) &&
            item.questions && // Questions exist
            Array.isArray(item.questions) && // Questions is an array
            item.questions.length === 4 && // Exactly 4 questions
            item.questions.every(q => 
              typeof q.question === 'string' && q.question.trim() !== '' && // Valid question text
              q.options && // Options exist
              Array.isArray(q.options) && // Options is an array
              q.options.length === 4 && // Exactly 4 options
              q.options.every(opt => 
                opt.label && ['A', 'B', 'C', 'D'].includes(opt.label) && // Valid label
                typeof opt.text === 'string' && opt.text.trim() !== '' // Valid option text
              ) &&
              q.correctAnswer && ['A', 'B', 'C', 'D'].includes(q.correctAnswer) // Valid correct answer
            )
          );

        if (!isShortValid || !isLongValid || !isTalksValid) {
          throw new Error("The number of questions does not meet expectations.");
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
        toast.error("Failed to load questions. Please try again.", {
          position: "top-right",
        });
        console.log('error', error);
        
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
              toast.info("Time's up! Your answers have been submitted automatically.", {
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

  // Calculate total questions and check if all are answered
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
      toast.error("Audio is not supported. Please try again.", {
        position: "top-right",
      });
      setIsPlaying(false);
      return;
    }

    const currentPlayCount = playCounts[type][questionIndex] || 0;
    if (currentPlayCount >= 2) {
      toast.error("You have reached the audio playback limit (2 times).", {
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
        toast.error("Invalid dialogue for this question type.", {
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
        toast.error("Invalid dialogue for this question type.", {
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
        toast.error("Invalid monologue for this question type.", {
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

    window.scrollTo({ top: 0, behavior: "smooth" });

    setHasSubmitted(true);
    setIsSubmitting(true);
    setLoadingMessage("Analyzing your answers...");

    try {
      const timeTaken = TIME - timeLeft;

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
      toast.success("Answers submitted successfully!", { position: "top-right" });
    } catch (error) {
      toast.error("Failed to analyze answers. Please try again.", {
        position: "top-right",
      });
      setHasSubmitted(false);
    } finally {
      setIsSubmitting(false);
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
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
                  Time Remaining: {formatTime(timeLeft)}
                </span>
              </div>

              {/* Question Type Selector */}
              <div className="mb-6 flex justify-center gap-4">
                {[
                  { type: "short", label: "Short Conversations" },
                  { type: "long", label: "Long Conversations" },
                  { type: "talks", label: "Talks" },
                ].map(({ type, label }) => (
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
                    {label}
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
                          Audio Plays: {playCounts[currentQuestionType][currentQuestionIndex] || 0}/2
                        </span>
                      </div>
                    </div>

                    {/* Questions and Answers */}
                    <div className="mb-6">
                      <h2 className="text-lg font-medium text-gray-900 mb-4">
                        {currentQuestionType === "talks" ? "Questions" : "Select an Answer"}:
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
                            toast.error("Please answer all questions before submitting!", {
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
                        Submit Answers
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <ErrorMessageSimulation />
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}