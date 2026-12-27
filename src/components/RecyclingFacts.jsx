import { Droplets, FoldHorizontal, Info, Layers, Lightbulb, Sparkles } from 'lucide-react';
import { ECO_FACTS, SORTING_GUIDE_STEPS } from '../data/ecoData';

const STEP_ICONS = [Droplets, FoldHorizontal, Layers];

export default function RecyclingFacts() {
  return (
    <section id="panduan-daur-ulang" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
            Edukasi Praktis
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Fakta &amp; Panduan Daur Ulang Botol Plastik
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Kebiasaan 15 detik sebelum membuang botol menentukan apakah plastik tersebut benar-benar
            berhasil didaur ulang atau berakhir di TPA.
          </p>
        </div>
      </div>

      {/* 3-Step Sorting Guide */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {SORTING_GUIDE_STEPS.map((item, idx) => {
          const Icon = STEP_ICONS[idx] || Sparkles;
          return (
            <article
              key={item.step}
              className="glass-card group relative flex flex-col justify-between rounded-2xl border border-emerald-900/10 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-colors group-hover:bg-emerald-500 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-2xl font-black text-emerald-200 tabular-nums">
                    {item.step}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-extrabold text-slate-900">{item.title}</h3>
                <p className="text-xs font-bold text-emerald-700">{item.subtitle}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#F0F7F4] px-3 py-2 text-xs font-semibold text-emerald-800">
                <Lightbulb className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{item.tip}</span>
              </div>
            </article>
          );
        })}
      </div>

      {/* 3 Environmental Fact Highlights */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {ECO_FACTS.map((fact) => (
          <div
            key={fact.stat}
            className="rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-white/95 to-[#EEF6F2]/85 p-5"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
              <Info className="h-4 w-4 text-emerald-600" />
              <span>Fakta Lingkungan</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
              {fact.stat}
            </p>
            <p className="mt-0.5 text-xs font-bold text-emerald-800">{fact.label}</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">{fact.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
