import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/ecoData';
import { formatRupiah } from '../utils/formatters';

const BONUS_PER_CORRECT = 500;

export default function EduQuiz({ quizClaimed, quizBestScore, onClaimQuizReward }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [justClaimedAmount, setJustClaimedAmount] = useState(0);

  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentQuestion.correctIndex;

  const handleSelectAnswer = (optionIndex) => {
    if (hasAnswered) return;
    setSelectedOption(optionIndex);
    if (optionIndex === currentQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setIsFinished(true);
      const earned = correctCount * BONUS_PER_CORRECT;
      if (!quizClaimed && earned > 0) {
        setJustClaimedAmount(earned);
        onClaimQuizReward({
          score: correctCount,
          totalQuestions: QUIZ_QUESTIONS.length,
          bonusAmount: earned,
        });
      }
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setIsFinished(false);
    setJustClaimedAmount(0);
  };

  return (
    <section id="kuis-edukasi" className="scroll-mt-24">
      <div className="glass-card overflow-hidden rounded-2xl border border-emerald-200/80 p-5 shadow-[0_12px_36px_rgba(16,185,129,0.08)] sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm shadow-emerald-500/25">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Kuis Singkat Edukasi EcoBottle
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
                Jawab 3 pertanyaan seputar pilah botol plastik dan raih bonus saldo hingga{' '}
                <strong className="font-bold text-emerald-700">Rp 1.500</strong>!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            {quizClaimed ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">
                <Award className="h-4 w-4 text-emerald-600" />
                Bonus Sudah Diklaim (Skor Terbaik {quizBestScore}/{QUIZ_QUESTIONS.length})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                +Rp 500 / jawaban benar
              </span>
            )}
          </div>
        </div>

        {isFinished ? (
          <div className="mx-auto max-w-xl py-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <Award className="h-9 w-9" />
            </div>
            <h3 className="mt-4 text-2xl font-extrabold text-slate-900">
              Skor Kamu: {correctCount} dari {QUIZ_QUESTIONS.length} Benar!
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              {justClaimedAmount > 0
                ? `Selamat! Bonus saldo sebesar ${formatRupiah(justClaimedAmount)} telah ditambahkan ke Eco-Wallet kamu.`
                : quizClaimed
                  ? 'Kamu menyelesaikan mode latihan. Pengetahuan daur ulangmu makin tajam!'
                  : 'Belum ada jawaban yang tepat kali ini. Yuk coba lagi untuk mendapatkan bonus saldo!'}
            </p>

            <button
              type="button"
              id="quiz-restart-btn"
              onClick={handleRestart}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-sm shadow-emerald-500/20 hover:bg-emerald-600"
            >
              <RotateCcw className="h-4 w-4" />
              {quizClaimed ? 'Mainkan Mode Latihan' : 'Coba Lagi'}
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {/* Progress bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>
                  Pertanyaan {currentIndex + 1} dari {QUIZ_QUESTIONS.length}
                </span>
                <span className="text-emerald-700 tabular-nums">
                  Benar sementara: {correctCount}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{
                    width: `${((currentIndex + (hasAnswered ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Question */}
            <h3 className="text-base leading-snug font-extrabold text-slate-900 sm:text-lg">
              {currentQuestion.question}
            </h3>

            {/* Options */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {currentQuestion.options.map((optionText, idx) => {
                const isThisSelected = selectedOption === idx;
                const isThisCorrect = idx === currentQuestion.correctIndex;

                let stateClasses =
                  'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50';
                if (hasAnswered) {
                  if (isThisCorrect) {
                    stateClasses =
                      'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20';
                  } else if (isThisSelected) {
                    stateClasses = 'border-rose-400 bg-rose-50 text-rose-900';
                  } else {
                    stateClasses = 'border-slate-200 bg-slate-50/70 text-slate-400';
                  }
                }

                return (
                  <button
                    key={optionText}
                    type="button"
                    id={`quiz-option-${idx}`}
                    onClick={() => handleSelectAnswer(idx)}
                    disabled={hasAnswered}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left text-sm font-semibold transition-all ${stateClasses}`}
                  >
                    <span>{optionText}</span>
                    {hasAnswered && isThisCorrect && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {hasAnswered && isThisSelected && !isThisCorrect && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation & Next Button */}
            {hasAnswered && (
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-[#F0F7F4] p-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p
                    className={`text-xs font-extrabold uppercase ${
                      isCorrect ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {isCorrect ? 'Jawaban Tepat!' : 'Pembahasan Singkat'}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {currentQuestion.explanation}
                  </p>
                </div>

                <button
                  type="button"
                  id="quiz-next-btn"
                  onClick={handleNext}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-600"
                >
                  {currentIndex + 1 < QUIZ_QUESTIONS.length
                    ? 'Lanjut'
                    : quizClaimed
                      ? 'Lihat Skor'
                      : 'Selesai & Klaim Bonus'}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
