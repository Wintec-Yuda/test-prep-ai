'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { FaCheckCircle, FaTimesCircle, FaPlayCircle } from 'react-icons/fa';
import {
  generate,
  generatePromptShortConversations,
  generatePromptLongConversations,
  generatePromptTalks,
  generatePromptSentenceCompletion,
  generatePromptErrorIdentification,
  generatePromptMainIdea,
  generatePromptReadingComprehensionDetail,
  generatePromptReadingComprehensionVocabulary,
  generatePromptReadingComprehensionInference,
  generatePromptReadingComprehensionReference,
  generatePromptCorrectShortConversations,
  generatePromptCorrectLongConversations,
  generatePromptCorrectTalks,
  generatePromptCorrectSentenceCompletion,
  generatePromptCorrectErrorIdentification,
  generatePromptCorrectMainIdea,
  generatePromptCorrectReadingComprehensionDetail,
  generatePromptCorrectReadingComprehensionVocabulary,
  generatePromptCorrectReadingComprehensionInference,
  generatePromptCorrectReadingComprehensionReference,
  generatePromptSubmitSimulation,
  parseDataJson,
} from '@/lib/gemini';
import BackButton from '@/components/BackButton';

export default function SimulasiTesPage() {
  const [section, setSection] = useState('listening'); // listening, structure, reading, result
  const [questions, setQuestions] = useState({
    listening: [],
    structure: [],
    reading: [],
  });
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [corrections, setCorrections] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [result, setResult] = useState(null);
  const [questionHistory, setQuestionHistory] = useState({
    shortConversations: [],
    longConversations: [],
    talks: [],
    sentenceCompletion: [],
    errorIdentification: [],
    mainIdea: [],
    readingDetail: [],
    readingVocabulary: [],
    readingInference: [],
    readingReference: [],
  });
  const [audioPlayed, setAudioPlayed] = useState({}); // Track which questions have had audio played
  const [error, setError] = useState(null);
  const [showTimeoutDialog, setShowTimeoutDialog] = useState(false);

  const sectionConfigs = {
    listening: {
      name: 'Listening Comprehension',
      time: 35 * 60, // 35 minutes
      totalQuestions: 50,
      types: [
        { type: 'shortConversations', count: 30, prompt: generatePromptShortConversations, historyKey: 'shortConversations' },
        { type: 'longConversations', count: 8, prompt: generatePromptLongConversations, historyKey: 'longConversations' },
        { type: 'talks', count: 12, prompt: generatePromptTalks, historyKey: 'talks' },
      ],
    },
    structure: {
      name: 'Structure and Written Expression',
      time: 25 * 60, // 25 minutes
      totalQuestions: 40,
      types: [
        { type: 'sentenceCompletion', count: 15, prompt: generatePromptSentenceCompletion, historyKey: 'sentenceCompletion' },
        { type: 'errorIdentification', count: 25, prompt: generatePromptErrorIdentification, historyKey: 'errorIdentification' },
      ],
    },
    reading: {
      name: 'Reading Comprehension',
      time: 55 * 60, // 55 minutes
      totalQuestions: 50,
      types: [
        { type: 'mainIdea', count: 10, prompt: generatePromptMainIdea, historyKey: 'mainIdea' },
        { type: 'readingDetail', count: 20, prompt: generatePromptReadingComprehensionDetail, historyKey: 'readingDetail' },
        { type: 'readingVocabulary', count: 10, prompt: generatePromptReadingComprehensionVocabulary, historyKey: 'readingVocabulary' },
        { type: 'readingInference', count: 5, prompt: generatePromptReadingComprehensionInference, historyKey: 'readingInference' },
        { type: 'readingReference', count: 5, prompt: generatePromptReadingComprehensionReference, historyKey: 'readingReference' },
      ],
    },
  };

  // TOEFL ITP Score Conversion (Approximate, based on ETS guidelines)
  const convertToTOEFLScore = useCallback((rawScores) => {
    const { listening, structure, reading } = rawScores;
    const listeningTable = {
      50: 68, 45: 64, 40: 60, 35: 56, 30: 52, 25: 48, 20: 44, 15: 40, 10: 36, 5: 32, 0: 28,
    };
    const structureTable = {
      40: 68, 35: 64, 30: 60, 25: 56, 20: 52, 15: 48, 10: 44, 5: 40, 0: 36,
    };
    const readingTable = {
      50: 67, 45: 63, 40: 59, 35: 55, 30: 51, 25: 47, 20: 43, 15: 39, 10: 35, 5: 31, 0: 27,
    };

    const getScaledScore = (raw, table) => {
      const keys = Object.keys(table).map(Number).sort((a, b) => b - a);
      for (const key of keys) {
        if (raw >= key) return table[key];
      }
      return table[0];
    };

    const listeningScaled = getScaledScore(listening, listeningTable);
    const structureScaled = getScaledScore(structure, structureTable);
    const readingScaled = getScaledScore(reading, readingTable);

    const totalScore = Math.round((listeningScaled + structureScaled + readingScaled) * 10 / 3);
    return {
      listening_score: listeningScaled,
      structure_score: structureScaled,
      reading_score: readingScaled,
      total_score: totalScore,
    };
  }, []);

  // Normalize questions for consistent rendering
  const normalizeQuestions = useCallback((rawQuestions) => {
    const normalized = [];
    rawQuestions.forEach((q) => {
      if (q.questions) {
        q.questions.forEach((subQ) => {
          normalized.push({
            ...subQ,
            type: q.type,
            context: q.dialog || q.monologue || q.text,
          });
        });
      } else {
        normalized.push({
          ...q,
          context: q.dialog || q.sentence || q.text,
        });
      }
    });
    return normalized;
  }, []);

  // Initialize section
  useEffect(() => {
    const initializeSection = async () => {
      setIsLoading(true);
      setLoadingMessage(`Memuat soal untuk ${sectionConfigs[section].name}...`);
      setError(null);
      try {
        const config = sectionConfigs[section];
        
        let newQuestions = [];

        for (const typeConfig of config.types) {
          const batchSize = Math.min(typeConfig.count, 5);
          for (let i = 0; i < typeConfig.count; i += batchSize) {
            const remaining = Math.min(batchSize, typeConfig.count - i);
            const promises = Array.from({ length: remaining }, async () => {
              try {
                const prompt = typeConfig.prompt(questionHistory[typeConfig.historyKey]);
                console.log('prompt', prompt);
                
                const aiResponse = await generate(prompt);
                return parseDataJson(aiResponse);
              } catch (err) {
                console.error(`Failed to generate ${typeConfig.type} question:`, err);
                return null;
              }
            });

            const results = await Promise.all(promises);
            results.forEach((result) => {
              if (result) {
                newQuestions.push({ ...result, type: typeConfig.type });
                setQuestionHistory((prev) => ({
                  ...prev,
                  [typeConfig.historyKey]: [...prev[typeConfig.historyKey].slice(-5), result],
                }));
              }
            });
          }
        }

        const normalizedQuestions = normalizeQuestions(newQuestions);
        if (normalizedQuestions.length < config.totalQuestions) {
          throw new Error(`Hanya menghasilkan ${normalizedQuestions.length} dari ${config.totalQuestions} soal.`);
        }

        setQuestions((prev) => ({ ...prev, [section]: normalizedQuestions.slice(0, config.totalQuestions) }));
        setTimeLeft(config.time);
        setAudioPlayed({});
        setSelectedAnswers((prev) => ({ ...prev, [section]: {} }));
      } catch (error) {
        setError('Gagal memuat soal. Silakan coba lagi.');
        toast.error('Gagal memuat soal. Silakan coba lagi.', { position: 'top-right' });
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeSection();
  }, [section, normalizeQuestions]);

  // Timer logic
  useEffect(() => {
    if (timeLeft <= 0 || isSubmitted || isLoading) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 10 * 60 && prev > 5 * 60 && prev % 60 === 0) {
          toast.info('Waktu tersisa 10 menit!', { position: 'top-right' });
        } else if (prev <= 5 * 60 && prev > 60 && prev % 60 === 0) {
          toast.warn('Waktu tersisa 5 menit!', { position: 'top-right' });
        } else if (prev <= 60 && prev > 0 && prev % 30 === 0) {
          toast.error('Waktu tersisa 1 menit!', { position: 'top-right' });
        }
        if (prev <= 0) {
          setShowTimeoutDialog(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted, isLoading]);

  // Handle timeout submission
  useEffect(() => {
    if (showTimeoutDialog) {
      const timeout = setTimeout(() => {
        handleSubmitSection();
        setShowTimeoutDialog(false);
      }, 5000);
      return () => clearTimeout(timeout);
    }
  }, [showTimeoutDialog]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerSelect = useCallback((questionIndex, label) => {
    if (!isSubmitted) {
      setSelectedAnswers((prev) => ({
        ...prev,
        [section]: { ...prev[section], [questionIndex]: label },
      }));
    }
  }, [section, isSubmitted]);

  const handlePlayAudio = useCallback((questionIndex) => {
    if (section === 'listening' && !audioPlayed[questionIndex]) {
      setAudioPlayed((prev) => ({ ...prev, [questionIndex]: true }));
      toast.info('Audio diputar (simulasi).', { position: 'top-right' });
      const duration = questions[section][questionIndex].type === 'shortConversations' ? 5000 : 30000;
      setTimeout(() => {
        toast.info('Audio selesai.', { position: 'top-right' });
      }, duration);
    }
  }, [section, audioPlayed, questions]);

  const handleSubmitSection = useCallback(async () => {
    if (isSubmitted) return;

    const unanswered = questions[section].some((_, idx) => !selectedAnswers[section]?.[idx]);
    if (unanswered) {
      toast.warn('Jawab semua soal terlebih dahulu!', { position: 'top-right' });
      return;
    }

    setIsSubmitted(true);
    setIsLoading(true);
    setLoadingMessage('Mengoreksi semua jawaban Anda...');

    try {
      const newCorrections = {};
      const batchSize = 10;
      for (let i = 0; i < questions[section].length; i += batchSize) {
        const batch = questions[section].slice(i, i + batchSize);
        const promises = batch.map(async (q, idx) => {
          const input = {
            question: q,
            userAnswer: selectedAnswers[section][i + idx],
          };
          let prompt;
          switch (q.type) {
            case 'shortConversations':
              prompt = generatePromptCorrectShortConversations(input);
              break;
            case 'longConversations':
              prompt = generatePromptCorrectLongConversations(input);
              break;
            case 'talks':
              prompt = generatePromptCorrectTalks(input);
              break;
            case 'sentenceCompletion':
              prompt = generatePromptCorrectSentenceCompletion(input);
              break;
            case 'errorIdentification':
              prompt = generatePromptCorrectErrorIdentification(input);
              break;
            case 'mainIdea':
              prompt = generatePromptCorrectMainIdea(input);
              break;
            case 'readingDetail':
              prompt = generatePromptCorrectReadingComprehensionDetail(input);
              break;
            case 'readingVocabulary':
              prompt = generatePromptCorrectReadingComprehensionVocabulary(input);
              break;
            case 'readingInference':
              prompt = generatePromptCorrectReadingComprehensionInference(input);
              break;
            case 'readingReference':
              prompt = generatePromptCorrectReadingComprehensionReference(input);
              break;
            default:
              return { index: i + idx, correction: { error: 'Jenis soal tidak dikenal' } };
          }
          try {
            const aiResponse = await generate(prompt);
            const parsedCorrection = parseDataJson(aiResponse);
            return { index: i + idx, correction: { ...parsedCorrection, isCorrect: input.userAnswer === q.correctAnswer } };
          } catch (err) {
            console.error(`Gagal mengoreksi soal ${i + idx}:`, err);
            return { index: i + idx, correction: { error: 'Gagal mengoreksi', isCorrect: false } };
          }
        });

        const results = await Promise.all(promises);
        results.forEach(({ index, correction }) => {
          newCorrections[index] = correction;
        });
      }

      setCorrections((prev) => ({ ...prev, [section]: newCorrections }));

      if (section === 'reading') {
        const rawScores = {
          listening: Object.values(corrections.listening || {}).filter((c) => c.isCorrect).length,
          structure: Object.values(corrections.structure || {}).filter((c) => c.isCorrect).length,
          reading: Object.values(newCorrections).filter((c) => c.isCorrect).length,
        };

        const scaledScores = convertToTOEFLScore(rawScores);

        const resultInput = {
          listening: {
            questions: questions.listening,
            answers: selectedAnswers.listening,
            corrections: corrections.listening,
            rawScore: rawScores.listening,
            scaledScore: scaledScores.listening_score,
          },
          structure: {
            questions: questions.structure,
            answers: selectedAnswers.structure,
            corrections: corrections.structure,
            rawScore: rawScores.structure,
            scaledScore: scaledScores.structure_score,
          },
          reading: {
            questions: questions.reading,
            answers: selectedAnswers.reading,
            corrections: newCorrections,
            rawScore: rawScores.reading,
            scaledScore: scaledScores.reading_score,
          },
          totalScore: scaledScores.total_score,
        };

        try {
          const resultPrompt = generatePromptSubmitSimulation(resultInput);
          const resultResponse = await generate(resultPrompt);
          let parsedResult = parseDataJson(resultResponse);

          parsedResult = {
            summary: {
              listening_score: scaledScores.listening_score,
              structure_score: scaledScores.structure_score,
              reading_score: scaledScores.reading_score,
              total_score: scaledScores.total_score,
              overall_comment: parsedResult.summary?.overall_comment || 'Penilaian selesai.',
            },
            score_level: parsedResult.score_level || {
              listening: rawScores.listening >= 40 ? 'High' : rawScores.listening >= 25 ? 'Intermediate' : 'Low',
              structure: rawScores.structure >= 30 ? 'High' : rawScores.structure >= 20 ? 'Intermediate' : 'Low',
              reading: rawScores.reading >= 40 ? 'High' : rawScores.reading >= 25 ? 'Intermediate' : 'Low',
              overall:
                scaledScores.total_score >= 600
                  ? 'High'
                  : scaledScores.total_score >= 450
                  ? 'Intermediate'
                  : 'Low',
            },
            strengths: parsedResult.strengths || [],
            weak_areas: parsedResult.weak_areas || [],
            improvement_plan: parsedResult.improvement_plan || [],
            personalized_plan: parsedResult.personalized_plan || { duration_weeks: 2, focus_per_week: [] },
            skill_advice: parsedResult.skill_advice || { listening: '', structure: '', reading: '' },
            tags: parsedResult.tags || [],
          };

          setResult(parsedResult);
          setSection('result');
        } catch (err) {
          console.error('Gagal menghasilkan hasil akhir:', err);
          setResult({
            summary: {
              listening_score: scaledScores.listening_score,
              structure_score: scaledScores.structure_score,
              reading_score: scaledScores.reading_score,
              total_score: scaledScores.total_score,
              overall_comment: 'Hasil parsial karena kegagalan API.',
            },
            score_level: {
              listening: rawScores.listening >= 40 ? 'High' : rawScores.listening >= 25 ? 'Intermediate' : 'Low',
              structure: rawScores.structure >= 30 ? 'High' : rawScores.structure >= 20 ? 'Intermediate' : 'Low',
              reading: rawScores.reading >= 40 ? 'High' : rawScores.reading >= 25 ? 'Intermediate' : 'Low',
              overall:
                scaledScores.total_score >= 600
                  ? 'High'
                  : scaledScores.total_score >= 450
                  ? 'Intermediate'
                  : 'Low',
            },
            strengths: [],
            weak_areas: [],
            improvement_plan: [],
            personalized_plan: { duration_weeks: 2, focus_per_week: [] },
            skill_advice: { listening: '', structure: '', reading: '' },
            tags: [],
          });
          setSection('result');
        }
      } else {
        setSection(section === 'listening' ? 'structure' : 'reading');
        setIsSubmitted(false);
        setCurrentQuestionIndex(0);
        setTimeLeft(sectionConfigs[section === 'listening' ? 'structure' : 'reading'].time);
        setSelectedAnswers((prev) => ({ ...prev, [section === 'listening' ? 'structure' : 'reading']: {} }));
      }
    } catch (error) {
      setError('Gagal menghasilkan koreksi. Silakan coba lagi.');
      toast.error('Gagal menghasilkan koreksi. Silakan coba lagi.', { position: 'top-right' });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [section, questions, selectedAnswers, corrections, convertToTOEFLScore]);

  const renderQuestion = useCallback(
    (question, idx) => {
      const isListening = section === 'listening';
      const canPlayAudio = isListening && !audioPlayed[idx];
      const isMultiQuestion = ['longConversations', 'talks', 'readingDetail', 'readingVocabulary', 'readingInference', 'readingReference'].includes(
        question.type
      );

      return (
        <div className="mb-8">
          {isMultiQuestion && question.context && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                {question.type === 'talks' ? 'Monolog:' : question.type.startsWith('reading') ? 'Bacaan:' : 'Transkrip:'}
              </h2>
              <p className="text-gray-700 text-lg whitespace-pre-wrap">
                {question.context
                  ? Array.isArray(question.context)
                    ? question.context.map((c) => (c.speaker ? `${c.speaker}: ${c.text}` : c.text)).join('\n')
                    : question.context
                  : 'Konteks tidak tersedia.'}
              </p>
            </div>
          )}
          {isListening && (
            <button
              onClick={() => handlePlayAudio(idx)}
              disabled={!canPlayAudio}
              className={`flex items-center mb-4 px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                canPlayAudio ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-300 text-gray-600 cursor-not-allowed'
              }`}
              aria-label="Putar audio"
            >
              <FaPlayCircle className="mr-2" />
              Putar Audio
            </button>
          )}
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
                      : selectedAnswers[section]?.[idx] === option.label
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200'
                    : selectedAnswers[section]?.[idx] === option.label
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name={`answer-${idx}`}
                  value={option.label}
                  checked={selectedAnswers[section]?.[idx] === option.label}
                  onChange={() => handleAnswerSelect(idx, option.label)}
                  disabled={isSubmitted || (isListening && !audioPlayed[idx])}
                  className="mr-3 h-5 w-5 text-blue-600 focus:ring-blue-500"
                  aria-label={`Pilih opsi ${option.label}`}
                />
                <span className="font-medium text-gray-900 mr-2">{option.label}.</span>
                <span className="text-gray-700 flex-1">{option.text}</span>
                {isSubmitted && (
                  <span className="ml-2">
                    {option.label === question.correctAnswer ? (
                      <FaCheckCircle className="text-green-500" />
                    ) : selectedAnswers[section]?.[idx] === option.label ? (
                      <FaTimesCircle className="text-red-500" />
                    ) : null}
                  </span>
                )}
              </motion.label>
            ))}
          </div>
          {isSubmitted && corrections[section]?.[idx] && !corrections[section][idx].error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
              className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200"
            >
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Penjelasan Koreksi</h4>
              <p className="text-gray-700 mb-2"><strong>Umum:</strong> {corrections[section][idx].general}</p>
              <p className="text-gray-700 mb-2"><strong>Cara Menyelesaikan:</strong></p>
              <ol className="list-decimal list-inside text-gray-700 mb-2">
                {corrections[section][idx].howToSolve.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
              <p className="text-gray-700 mb-2"><strong>Alasan:</strong></p>
              <ul className="list-disc list-inside text-gray-700">
                <li><strong>Benar:</strong> {corrections[section][idx].reason.correct}</li>
                {question.options.map((option) => (
                  option.label !== question.correctAnswer && (
                    <li key={option.label}>
                      <strong>{option.label} (Salah):</strong>{' '}
                      {corrections[section][idx].reason[`wrong${option.label}`] || 'Tidak ada alasan tambahan.'}
                    </li>
                  )
                ))}
              </ul>
            </motion.div>
          )}
        </div>
      );
    },
    [section, selectedAnswers, isSubmitted, corrections, audioPlayed, handlePlayAudio, handleAnswerSelect]
  );

  const renderResult = useCallback(() => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
    >
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Hasil Simulasi TOEFL ITP</h2>
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Ringkasan Skor</h3>
        <p><strong>Listening:</strong> {result.summary.listening_score} ({result.score_level.listening})</p>
        <p><strong>Structure:</strong> {result.summary.structure_score} ({result.score_level.structure})</p>
        <p><strong>Reading:</strong> {result.summary.reading_score} ({result.score_level.reading})</p>
        <p><strong>Total:</strong> {result.summary.total_score} ({result.score_level.overall})</p>
        <p className="mt-2"><strong>Komentar:</strong> {result.summary.overall_comment}</p>
      </div>
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Kekuatan</h3>
        <ul className="list-disc list-inside text-gray-700">
          {result.strengths.map((strength, idx) => (
            <li key={idx}>{strength}</li>
          ))}
        </ul>
      </div>
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Area yang Perlu Diperbaiki</h3>
        {result.weak_areas.map((area, idx) => (
          <div key={idx} className="mb-2">
            <p><strong>{area.type} ({area.section}):</strong> {area.comment}</p>
          </div>
        ))}
      </div>
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Rencana Peningkatan</h3>
        {result.improvement_plan.map((plan, idx) => (
          <div key={idx} className="mb-2">
            <p><strong>{plan.focus}:</strong> {plan.action}</p>
            <p><strong>Alat:</strong> {plan.tools}</p>
            <p><strong>Waktu:</strong> {plan.estimated_time}</p>
          </div>
        ))}
      </div>
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Rencana Personal</h3>
        <p><strong>Durasi:</strong> {result.personalized_plan.duration_weeks} minggu</p>
        {result.personalized_plan.focus_per_week.map((week, idx) => (
          <div key={idx} className="mb-2">
            <p><strong>Minggu {week.week} - {week.focus}:</strong></p>
            <ul className="list-disc list-inside text-gray-700">
              {week.activities.map((activity, i) => (
                <li key={i}>{activity}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Saran Keterampilan</h3>
        <p><strong>Listening:</strong> {result.skill_advice.listening}</p>
        <p><strong>Structure:</strong> {result.skill_advice.structure}</p>
        <p><strong>Reading:</strong> {result.skill_advice.reading}</p>
      </div>
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Tag</h3>
        <p>{result.tags.join(', ')}</p>
      </div>
      <button
        onClick={() => window.location.reload()}
        className="mt-6 px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-200"
      >
        Mulai Ulang Simulasi
      </button>
    </motion.div>
  ), [result]);

  const progressPercentage = useMemo(() => {
    if (!questions[section] || questions[section].length === 0) return 0;
    return ((currentQuestionIndex + 1) / questions[section].length) * 100;
  }, [section, questions, currentQuestionIndex]);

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
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-3xl font-bold text-gray-900 mb-4 text-center"
        >
          Simulasi Tes TOEFL ITP - {sectionConfigs[section]?.name || 'Hasil'}
        </motion.h1>
        {section !== 'result' && (
          <div className="mb-6 bg-white p-4 rounded-lg shadow-md">
            <div className="flex justify-between mb-2">
              <p className="text-lg font-medium text-gray-700">Waktu Tersisa: {formatTime(timeLeft)}</p>
              <p className="text-lg font-medium text-gray-700">
                Soal {currentQuestionIndex + 1} dari {questions[section].length}
              </p>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>
        )}
        <AnimatePresence mode="wait">
          {showTimeoutDialog && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            >
              <div className="bg-white p-6 rounded-lg shadow-xl">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Waktu Habis!</h2>
                <p className="text-gray-700 mb-4">Jawaban Anda akan otomatis dikirim dalam 5 detik.</p>
                <button
                  onClick={() => {
                    handleSubmitSection();
                    setShowTimeoutDialog(false);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Kirim Sekarang
                </button>
              </div>
            </motion.div>
          )}
          {error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-red-600"
            >
              <p>{error}</p>
              <button
                onClick={() => setSection(section)}
                className="mt-4 px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Coba Lagi
              </button>
            </motion.div>
          ) : isLoading ? (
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
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-blue-600 text-xl font-semibold">✨</span>
                </div>
              </div>
              <motion.p
                className="text-gray-600 text-lg text-center"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                {loadingMessage}
              </motion.p>
            </motion.div>
          ) : section === 'result' ? (
            renderResult()
          ) : questions[section].length > 0 ? (
            <motion.div
              key={questions[section][currentQuestionIndex].question}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4 }}
              className="bg-white p-6 rounded-xl shadow-lg border border-gray-100"
            >
              {renderQuestion(questions[section][currentQuestionIndex], currentQuestionIndex)}
              <div className="flex justify-between mt-6">
                <button
                  onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentQuestionIndex === 0}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors duration-200 ${
                    currentQuestionIndex === 0
                      ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                  aria-label="Soal sebelumnya"
                >
                  Sebelumnya
                </button>
                {currentQuestionIndex < questions[section].length - 1 ? (
                  <button
                    onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                    className="px-6 py-2 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-200"
                    aria-label="Soal berikutnya"
                  >
                    Berikutnya
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (window.confirm('Apakah Anda yakin ingin mengirim jawaban?')) {
                        handleSubmitSection();
                      }
                    }}
                    disabled={isSubmitted}
                    className={`px-6 py-2 rounded-lg font-medium transition-colors duration-200 ${
                      isSubmitted
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                    aria-label="Kirim jawaban"
                  >
                    Submit
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="no-questions"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-gray-600"
            >
              Tidak ada soal yang tersedia. Silakan coba lagi.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}