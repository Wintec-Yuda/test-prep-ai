"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { RiArrowLeftSLine, RiArrowRightSLine } from "react-icons/ri";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import {
  generate,
  parseDataJsonArray,
  parseDataJson,
  generatePromptSentenceCompletion,
  generatePromptErrorIdentification,
  generatePromptStructureWrittenSimulationResult,
} from "@/lib/gemini";
import BackButton from "@/components/BackButton";
import StructureWrittenSimulationResult from "@/components/StructureWrittenSimulationResult";
import ErrorMessageSimulation from "@/components/ErrorMessageSimulation";

const TIME = 25 * 60; // 25 minutes

export default function StructureWrittenPage() {
  const [currentQuestionType, setCurrentQuestionType] = useState("structure");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState({
    structure: [],
    written: [],
  });
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME);
  const [timerStarted, setTimerStarted] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [allAnswered, setAllAnswered] = useState(false);
  const [result, setResult] = useState(null);

  // Fetch questions for all types
  useEffect(() => {
    const fetchQuestions = async () => {
      setIsLoading(true);
      setLoadingMessage("Loading your questions, this may take about a minute...");
      try {
        // Fetch Sentence Completion (Structure)
        let allNewQuestionsStructure = [];
        for (let i = 10; i >= 5; i -= 5) {
          const promptStructure = generatePromptSentenceCompletion(questions.structure, i);
          const aiResponse = await generate(promptStructure);
          const parsedResult = parseDataJsonArray(aiResponse);
          allNewQuestionsStructure = [...allNewQuestionsStructure, ...parsedResult];
        }

        // Fetch Error Identification (Written)
        let allNewQuestionsWritten = [];
        const promptWritten1 = generatePromptErrorIdentification(questions.written, 10);
        for (let i = 0; i < 2; i++) {
          const aiResponse = await generate(promptWritten1);
          const parsedResult = parseDataJsonArray(aiResponse);
          allNewQuestionsWritten = [...allNewQuestionsWritten, ...parsedResult];
        }
        const promptWritten2 = generatePromptErrorIdentification(questions.written, 5);
        for (let i = 0; i < 1; i++) {
          const aiResponse = await generate(promptWritten2);
          const parsedResult = parseDataJsonArray(aiResponse);
          allNewQuestionsWritten = [...allNewQuestionsWritten, ...parsedResult];
        }

        // Validate question counts
        const isStructureValid = allNewQuestionsStructure.length === 15;
        const isWrittenValid = allNewQuestionsWritten.length === 25;

        if (!isStructureValid || !isWrittenValid) {
          throw new Error("The number of questions does not meet expectations.");
        }

        // Update questions
        setQuestions((prev) => ({
          structure: [...prev.structure, ...allNewQuestionsStructure],
          written: [...prev.written, ...allNewQuestionsWritten],
        }));
      } catch (error) {
        toast.error("Failed to load questions. Please try again.", {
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
      (questions.structure.length > 0 || questions.written.length > 0) &&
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
  }, [isLoading, questions.structure.length, questions.written.length, timerStarted, hasSubmitted]);

  // Check if all questions are answered
  useEffect(() => {
    const totalStructureQuestions = questions.structure.length;
    const totalWrittenQuestions = questions.written.length;
    const totalQuestions = totalStructureQuestions + totalWrittenQuestions;

    const answeredQuestions = Object.keys(selectedAnswers).length;
    setAllAnswered(answeredQuestions === totalQuestions && totalQuestions > 0);
  }, [selectedAnswers, questions.structure, questions.written]);

  const handleSubmit = async (answers) => {
    if (hasSubmitted) return;

    window.scrollTo({ top: 0, behavior: "smooth" });

    setHasSubmitted(true);
    setIsSubmitting(true);
    setLoadingMessage("Analyzing your answers...");

    try {
      const timeTaken = TIME - timeLeft;

      const submittedData = {
        structure: questions.structure.map((q, index) => ({
          sentence: q.sentence,
          options: q.options,
          userAnswer: answers[`structure-${index}-${index}`] || null,
          correctAnswer: q.correctAnswer,
        })),
        written: questions.written.map((q, index) => ({
          sentence: q.sentence,
          underlinedParts: q.underlinedParts,
          userAnswer: answers[`written-${index}-${index}`] || null,
          correctAnswer: q.correctAnswer,
        })),
        timeTaken: timeTaken,
      };

      const prompt = generatePromptStructureWrittenSimulationResult(submittedData);
      const aiResponse = await generate(prompt);
      const parsedResult = parseDataJson(aiResponse);

      setResult(parsedResult);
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
      [`${currentQuestionType}-${currentQuestionIndex}-${questionIndex}`]: optionLabel,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions[currentQuestionType].length - 1) {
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

  const handleTypeChange = (type) => {
    setCurrentQuestionType(type);
    setCurrentQuestionIndex(0);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Render sentence with underlined parts and highlight
  const renderSentence = (sentence, underlinedParts, correctAnswer, isSubmitted, selectedAnswer) => {
    const colors = ['text-blue-600', 'text-green-600', 'text-purple-600', 'text-red-600'];

    let highlightedSentence = sentence;

    const sortedParts = [...underlinedParts].sort((a, b) => b.position - a.position);

    sortedParts.forEach((part) => {
      let style;
      if (isSubmitted) {
        if (part.label === correctAnswer) {
          style = 'underline font-bold text-green-600';
        } else if (part.label === selectedAnswer && selectedAnswer !== correctAnswer) {
          style = 'underline font-bold text-red-600';
        } else {
          style = 'underline font-bold text-gray-600';
        }
      } else {
        const colorIndex = underlinedParts.findIndex((p) => p.label === part.label);
        style = `underline ${colors[colorIndex % colors.length]}`;
      }

      const escapedText = part.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escapedText}\\b`);
      highlightedSentence = highlightedSentence.replace(regex, `<span class="${style}">${part.text}</span>`);
    });

    return <span dangerouslySetInnerHTML={{ __html: highlightedSentence }} />;
  };

  const currentQuestions = questions[currentQuestionType];
  const currentQuestion = currentQuestions[currentQuestionIndex];
  const selectedAnswer = selectedAnswers[`${currentQuestionType}-${currentQuestionIndex}-${currentQuestionIndex}`];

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
          {hasSubmitted && result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.5 }}
            >
              <StructureWrittenSimulationResult resultData={result} />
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
                  { type: "structure", label: "Sentence Completion" },
                  { type: "written", label: "Error Detection" },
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
                        : selectedAnswers[`${currentQuestionType}-${index}-${index}`]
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
                    {/* Question Display */}
                    <div className="mb-6">
                      <h2 className="text-xl font-semibold text-gray-900 mb-4">
                        {currentQuestionType === "structure"
                          ? "Complete the Sentence"
                          : "Identify the Error"}
                      </h2>
                      {currentQuestionType === "structure" ? (
                        <p className="text-gray-700 text-lg mb-4">{currentQuestion.sentence}</p>
                      ) : (
                        <p className="text-gray-700 text-lg mb-4">
                          {renderSentence(
                            currentQuestion.sentence,
                            currentQuestion.underlinedParts,
                            currentQuestion.correctAnswer,
                            hasSubmitted,
                            selectedAnswer
                          )}
                        </p>
                      )}
                    </div>

                    {/* Options Section */}
                    <div className="mb-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">
                        {currentQuestionType === "structure"
                          ? "Select the Correct Answer"
                          : "Select the Incorrect Option"}
                      </h3>
                      {currentQuestionType === "structure" ? (
                        <div className="grid grid-cols-2 gap-4">
                          {currentQuestion.options.map((option) => (
                            <button
                              key={option.label}
                              onClick={() =>
                                !hasSubmitted && handleAnswerSelect(currentQuestionIndex, option.label)
                              }
                              className={`p-3 rounded-lg border text-lg font-medium transition-colors duration-200 ${
                                selectedAnswer === option.label
                                  ? "border-blue-500 bg-blue-50 text-blue-700"
                                  : "border-gray-200 text-gray-700 hover:bg-gray-50"
                              } ${hasSubmitted ? "cursor-not-allowed" : "cursor-pointer"}`}
                              disabled={hasSubmitted}
                            >
                              {`${option.label}. ${option.text}`}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {currentQuestion.underlinedParts.map((part) => (
                            <motion.label
                              key={part.label}
                              whileHover={{ scale: 1.02 }}
                              className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${
                                hasSubmitted
                                  ? part.label === currentQuestion.correctAnswer
                                    ? "border-green-500 bg-green-50"
                                    : part.label === selectedAnswer &&
                                      selectedAnswer !== currentQuestion.correctAnswer
                                    ? "border-red-500 bg-red-50"
                                    : "border-gray-200"
                                  : selectedAnswer === part.label
                                  ? "border-blue-500 bg-blue-50"
                                  : "border-gray-200 hover:bg-gray-50"
                              }`}
                            >
                              <input
                                type="radio"
                                name="answer"
                                value={part.label}
                                checked={selectedAnswer === part.label}
                                onChange={() => !hasSubmitted && handleAnswerSelect(currentQuestionIndex, part.label)}
                                disabled={hasSubmitted}
                                className="mr-3 h-5 w-5 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="font-medium text-gray-900 mr-2">{part.label}.</span>
                              <span className="text-gray-700 flex-1">{part.text}</span>
                              {hasSubmitted && (
                                <span className="ml-2">
                                  {part.label === currentQuestion.correctAnswer ? (
                                    <FaCheckCircle className="text-green-500" />
                                  ) : part.label === selectedAnswer &&
                                    selectedAnswer !== currentQuestion.correctAnswer ? (
                                    <FaTimesCircle className="text-red-500" />
                                  ) : null}
                                </span>
                              )}
                            </motion.label>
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
                            currentQuestionIndex === currentQuestions.length - 1 || hasSubmitted
                          }
                          className={`p-2 rounded-full transition-colors duration-200 ${
                            currentQuestionIndex === currentQuestions.length - 1 || hasSubmitted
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