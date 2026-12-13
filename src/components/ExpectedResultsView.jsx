import React, { useState } from 'react';
import {
  FlaskConical,
  Eye,
  Calculator,
  AlertTriangle,
  CheckCircle2,
  X,
  ZoomIn,
} from 'lucide-react';
import { EXPECTED_RESULTS } from '../constants/expectedResults.js';

export function ExpectedResultsView() {
  const [activeCode, setActiveCode] = useState('CT');
  const [zoomImage, setZoomImage] = useState(null);

  const current =
    EXPECTED_RESULTS.find((item) => item.code === activeCode) || EXPECTED_RESULTS[0];

  return (
    <div className="space-y-6">
      <section className="lab-card p-5 sm:p-6 bg-pasteur-50/70 border-pasteur-200">
        <h2 className="text-lg sm:text-xl font-bold text-ink-primary">
          Résultats attendus & guide visuel
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-ink-secondary leading-relaxed">
          Fiche de révision rapide pour reconnaître les colonies caractéristiques, éviter les faux positifs et confirmer vos observations à la sortie de l’étuve.
        </p>

        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {EXPECTED_RESULTS.map((item, idx) => {
            const isSelected = item.code === activeCode;
            const isLabo = idx % 2 === 1;
            const activeClass = isLabo
              ? 'bg-labo-500 text-ink-inverted border-labo-600 shadow-card'
              : 'bg-pasteur-600 text-ink-inverted border-pasteur-700 shadow-card';
            const inactiveClass =
              'bg-surface-card text-ink-secondary border-line-default hover:bg-surface-muted';

            return (
              <button
                key={item.code}
                type="button"
                onClick={() => setActiveCode(item.code)}
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold whitespace-nowrap transition-all min-h-[40px] tap-bounce ${
                  isSelected ? activeClass : inactiveClass
                }`}
              >
                {item.shortLabel} · {item.normReference}
              </button>
            );
          })}
        </div>
      </section>

      {/* En-tête du germe sélectionné */}
      <section className="lab-card p-5 sm:p-6 border-t-4 border-t-pasteur-600 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-lg bg-pasteur-600 text-ink-inverted px-2.5 py-1 text-xs font-bold">
              {current.shortLabel}
            </span>
            <h3 className="mt-2 text-xl font-bold text-ink-primary">{current.title}</h3>
          </div>
          <span className="rounded-full border border-labo-200 bg-labo-50 px-3 py-1 text-xs font-semibold text-labo-700">
            {current.planLabel}
          </span>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2">
          <div className="rounded-xl bg-pasteur-50/70 border border-pasteur-200 p-3.5">
            <dt className="flex items-center gap-1.5 font-bold uppercase tracking-wide text-pasteur-700 text-[10px]">
              <FlaskConical className="w-3.5 h-3.5" />
              Milieu de culture
            </dt>
            <dd className="mt-1.5 text-ink-primary font-medium leading-relaxed">
              {current.medium}
            </dd>
          </div>
          <div className="rounded-xl bg-labo-50/70 border border-labo-200 p-3.5">
            <dt className="font-bold uppercase tracking-wide text-labo-700 text-[10px]">
              Ensemencement
            </dt>
            <dd className="mt-1.5 text-ink-primary font-medium leading-relaxed">
              {current.seeding}
            </dd>
          </div>
          <div className="rounded-xl bg-pasteur-50/70 border border-pasteur-200 p-3.5">
            <dt className="font-bold uppercase tracking-wide text-pasteur-700 text-[10px]">
              Incubation
            </dt>
            <dd className="mt-1.5 text-ink-primary font-medium leading-relaxed">
              {current.incubation}
            </dd>
          </div>
        </dl>
      </section>

      {/* Illustrations réalistes des boîtes de Petri et tubes */}
      <section className="space-y-3">
        <h4 className="text-sm font-bold uppercase tracking-wide text-ink-secondary px-1">
          {current.galleryTitle || 'Aspect attendu sur boîte de Petri'}
        </h4>
        <div
          className={`grid grid-cols-1 ${
            current.images.length > 1 ? 'md:grid-cols-2' : 'max-w-xl'
          } gap-4`}
        >
          {current.images.map((img) => (
            <figure
              key={img.src}
              className="lab-card overflow-hidden border-pasteur-200 bg-surface-card"
            >
              <button
                type="button"
                onClick={() => setZoomImage(img)}
                className="group relative block w-full overflow-hidden bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-pasteur-600 tap-bounce-card"
                aria-label={`Agrandir : ${img.caption}`}
              >
                <img
                  src={img.src}
                  alt={img.caption}
                  loading="eager"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                {img.badge && (
                  <span className="absolute top-3 left-3 rounded-lg bg-pasteur-600/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink-inverted backdrop-blur">
                    {img.badge}
                  </span>
                )}
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-xl bg-pasteur-900/80 px-2.5 py-1.5 text-[11px] font-semibold text-ink-inverted backdrop-blur">
                  <ZoomIn className="w-3.5 h-3.5" />
                  Agrandir
                </span>
              </button>
              <figcaption className="px-4 py-3 text-xs text-ink-secondary leading-relaxed border-t border-line-subtle">
                {img.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Grille des 4 fiches pédagogiques en alternance bicolore */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoBlock
          tone="pasteur"
          icon={Eye}
          title="Colonies typiques attendues"
          items={current.colonyVisuals}
        />
        <InfoBlock
          tone="labo"
          icon={Calculator}
          title="Comment effectuer le dénombrement"
          items={current.countingMethod}
        />
        <InfoBlock
          tone="pasteur"
          icon={AlertTriangle}
          title="Faux positifs & pièges à éviter"
          items={current.falsePositives}
        />
        <InfoBlock
          tone="labo"
          icon={CheckCircle2}
          title="Tests de confirmation"
          items={current.confirmationTests}
        />
      </section>

      {/* Modale d'agrandissement de la boîte de Petri */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-surface-overlay p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Illustration agrandie de boîte de Petri"
          onClick={() => setZoomImage(null)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-surface-card border border-line-subtle shadow-raised overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-pasteur-600 text-ink-inverted px-5 py-3 flex items-center justify-between gap-2">
              <p className="text-sm font-bold truncate">
                {current.title} ({current.shortLabel})
              </p>
              <button
                type="button"
                onClick={() => setZoomImage(null)}
                aria-label="Fermer l’aperçu"
                className="p-1.5 rounded-xl bg-pasteur-700/60 hover:bg-pasteur-800 transition-colors tap-bounce"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={zoomImage.src}
              alt={zoomImage.caption}
              className="w-full max-h-[65vh] object-contain bg-surface-muted"
            />
            <p className="p-4 text-xs sm:text-sm text-ink-secondary leading-relaxed">
              {zoomImage.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoBlock({ tone, icon: Icon, title, items }) {
  const isLabo = tone === 'labo';
  return (
    <article
      className={`lab-card p-5 border-t-4 space-y-3 ${
        isLabo
          ? 'bg-labo-50/70 border-labo-200 border-t-labo-500'
          : 'bg-pasteur-50/70 border-pasteur-200 border-t-pasteur-600'
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
            isLabo ? 'bg-labo-500 text-ink-inverted' : 'bg-pasteur-600 text-ink-inverted'
          }`}
        >
          <Icon className="w-4 h-4" />
        </span>
        <h4 className="text-sm font-bold text-ink-primary">{title}</h4>
      </div>
      <ul className="space-y-2 text-xs text-ink-secondary leading-relaxed list-disc pl-4">
        {items.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </article>
  );
}
