import { Link } from 'react-router-dom';
import { BookOpen, Sparkles } from 'lucide-react';
import EduQuiz from '../components/EduQuiz';

export default function QuizPage({
  user,
  wallet,
  onOpenAuth,
  onSubmitQuiz,
}) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
            Uji Pemahaman
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Kuis Edukasi Daur Ulang
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Jawab 3 pertanyaan singkat tentang botol plastik dan pengelolaan sampah. Setiap jawaban
            benar memberi bonus <strong className="text-emerald-700">+500 Poin</strong> langsung ke
            Eco-Wallet (1 kali klaim per akun).
          </p>
        </div>

        <Link
          to="/materi"
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 shadow-sm hover:bg-emerald-50"
        >
          <BookOpen className="h-4 w-4" />
          Baca Materi Dulu
        </Link>
      </div>

      <EduQuiz
        isAuthenticated={Boolean(user)}
        quizClaimed={wallet.quizClaimed}
        quizBestScore={wallet.quizBestScore}
        onOpenAuth={onOpenAuth}
        onSubmitQuiz={onSubmitQuiz}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-[#F0F7F4] p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-slate-900">
              Ingin menambah poin lebih banyak?
            </p>
            <p className="text-xs text-slate-600">
              Kumpulkan botol plastik bersih dari rumah atau kelas dan serahkan ke Pos EcoBottle.
            </p>
          </div>
        </div>
        <Link
          to="/denah"
          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
        >
          Cek Denah Lokasi
        </Link>
      </div>
    </div>
  );
}
