"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { RiArrowLeftSLine, RiArrowRightSLine } from "react-icons/ri";
import {
  generate,
  parseDataJsonArray,
  parseDataJson,
  generatePromptReadingComprehension,
  generatePromptReadingSimulationResult,
} from "@/lib/gemini";
import BackButton from "@/components/BackButton";
import ReadingSimulationResult from "@/components/ReadingSimulationResult";
import ErrorMessageSimulation from "@/components/ErrorMessageSimulation";

const TIME = 55 * 60; // 55 minutes

export default function ReadingPage() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME);
  const [timerStarted, setTimerStarted] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [allAnswered, setAllAnswered] = useState(false);
  const [readingResult, setReadingResult] = useState(null);

  // Fetch questions
  useEffect(() => {
    const fetchQuestions = async () => {
      setIsLoading(true);
      setLoadingMessage("Loading your questions, this may take about a minute...");
      try {
        // Fetch Reading Comprehension passages
        const prompt = generatePromptReadingComprehension(questions, 2);
        let allNewQuestions = [];
        for (let i = 0; i < 5; i++) {
          const aiResponse = await generate(prompt);
          const parsedResult = parseDataJsonArray(aiResponse);
          allNewQuestions = [...allNewQuestions, ...parsedResult];
        }

        // Validate question counts and structure
        const isValid = allNewQuestions.length === 10; // Exactly 10 passages
        const isValidQuestions =
          Array.isArray(allNewQuestions) &&
          allNewQuestions.length > 0 &&
          allNewQuestions.every((passage) =>
            passage.text &&
            typeof passage.text === "string" &&
            passage.questions &&
            Array.isArray(passage.questions) &&
            passage.questions.length === 5 &&
            passage.questions.every((q) =>
              q.type &&
              ["Main Idea", "Detail", "Vocabulary", "Inference", "Reference"].includes(q.type) &&
              typeof q.question === "string" &&
              q.question.trim() !== "" &&
              q.options &&
              Array.isArray(q.options) &&
              q.options.length === 4 &&
              q.options.every((opt) =>
                opt.label &&
                opt.text &&
                ["A", "B", "C", "D"].includes(opt.label) &&
                typeof opt.text === "string" &&
                opt.text.trim() !== ""
              ) &&
              q.correctAnswer &&
              ["A", "B", "C", "D"].includes(q.correctAnswer)
            )
          ) &&
          allNewQuestions.reduce((total, passage) => total + passage.questions.length, 0) === 50; // Total 50 questions

        if (!isValid || !isValidQuestions) {
          throw new Error("The number of questions does not meet expectations.");
        }

        // Update questions
        setQuestions(allNewQuestions);
      } catch (error) {
        toast.error("Failed to load questions. Please try again.", {
          position: "top-right",
        });
        console.error("Error fetching questions:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  const selectedAnswersRef = useRef(selectedAnswers);

  // Sync selectedAnswers with ref
  useEffect(() => {
    selectedAnswersRef.current = selectedAnswers;
  }, [selectedAnswers]);

  // Timer logic
  useEffect(() => {
    if (!isLoading && questions.length === 10 && !timerStarted) {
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
  }, [isLoading, questions.length, timerStarted, hasSubmitted]);

  // Check if all questions are answered
  useEffect(() => {
    const totalQuestions = questions.reduce((acc, q) => acc + q.questions.length, 0);
    const answeredQuestions = Object.keys(selectedAnswers).length;
    setAllAnswered(answeredQuestions === totalQuestions && totalQuestions > 0);
  }, [selectedAnswers, questions]);

  // Handle answer selection
  const handleAnswerSelect = (subIndex, optionLabel) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [`reading-${currentQuestionIndex}-${subIndex}`]: optionLabel,
    }));
  };

  // Handle navigation
  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleQuestionClick = (index) => {
    setCurrentQuestionIndex(index);
  };

  // Handle submission
  const handleSubmit = async (answers) => {
    if (hasSubmitted) return;

    window.scrollTo({ top: 0, behavior: "smooth" });

    setHasSubmitted(true);
    setIsSubmitting(true);
    setLoadingMessage("Analyzing your answers...");

    try {
      const timeTaken = TIME - timeLeft;
      const submittedData = questions.map((passage, parentIndex) => ({
        text: passage.text,
        questions: passage.questions.map((subQ, subIndex) => ({
          type: subQ.type,
          question: subQ.question,
          options: subQ.options,
          userAnswer: answers[`reading-${parentIndex}-${subIndex}`] || null,
          correctAnswer: subQ.correctAnswer,
        })),
      }));

      const prompt = generatePromptReadingSimulationResult(submittedData, timeTaken);
      const aiResponse = await generate(prompt);
      const parsedResult = parseDataJson(aiResponse);

      setReadingResult(parsedResult);
      toast.success("Answers submitted successfully!", { position: "top-right" });
    } catch (error) {
      toast.error("Failed to analyze answers. Please try again.", {
        position: "top-right",
      });
      console.log('Error analyzing answers:', error);
      
      setHasSubmitted(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format time display
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const currentQuestion = questions[currentQuestionIndex];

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
          {hasSubmitted && readingResult ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.5 }}
            >
              <ReadingSimulationResult resultData={readingResult} />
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

              {/* Passage Number Container */}
              <div className="mb-6 flex flex-wrap justify-center gap-2">
                {questions.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionClick(index)}
                    className={`w-10 h-10 rounded-full text-sm font-medium transition-colors duration-200 relative ${
                      currentQuestionIndex === index
                        ? "bg-blue-600 text-white"
                        : questions[index].questions.some((_, subIndex) =>
                            selectedAnswers[`reading-${index}-${subIndex}`]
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
                      key={`reading-${currentQuestionIndex}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      transition={{ duration: 0.4 }}
                      className="bg-white p-6 rounded-xl shadow-md border border-gray-100"
                    >
                      {/* Passage Text */}
                      <div className="mb-6">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">Passage:</h2>
                        <p className="text-gray-700 leading-relaxed">{currentQuestion.text}</p>
                      </div>

                      {/* Questions and Answers */}
                      <div className="mb-6">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">Questions:</h2>
                        {currentQuestion.questions.map((q, subIndex) => (
                          <div key={subIndex} className="mb-8">
                            <h3 className="text-base font-medium text-gray-900 mb-4">
                              {subIndex + 1}. {q.question} ({q.type})
                            </h3>
                            <div className="space-y-3">
                              {q.options.map((option) => (
                                <label
                                  key={option.label}
                                  className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${
                                    selectedAnswers[`reading-${currentQuestionIndex}-${subIndex}`] ===
                                    option.label
                                      ? "border-blue-500 bg-blue-50"
                                      : "border-gray-200 hover:bg-gray-50"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`answer-reading-${currentQuestionIndex}-${subIndex}`}
                                    value={option.label}
                                    checked={
                                      selectedAnswers[`reading-${currentQuestionIndex}-${subIndex}`] ===
                                      option.label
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
                        ))}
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
                            disabled={currentQuestionIndex === questions.length - 1 || hasSubmitted}
                            className={`p-2 rounded-full transition-colors duration-200 ${
                              currentQuestionIndex === questions.length - 1 || hasSubmitted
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