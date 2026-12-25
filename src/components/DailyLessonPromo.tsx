import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import course from '@/content/online-course.json';
import daily from '@/content/daily-sessions.json';

const price = `$${course.price.toLocaleString('es-MX')} ${course.currency}`;

/** The way into the daily lesson from the rest of the site. `compact` is the one-row version. */
const DailyLessonPromo: React.FC<{ compact?: boolean; className?: string }> = ({ compact = false, className = '' }) => (
  <section
    aria-labelledby="leccion-diaria"
    className={`overflow-hidden rounded-[2rem] bg-[#1F2A27] text-[#F1E9DC] ${className}`}
  >
    <div className={`flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between ${compact ? 'md:p-8' : 'md:p-12'}`}>
      <div className="max-w-2xl">
        <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-[#F0906F]">Lecciones en línea</p>
        <h2
          id="leccion-diaria"
          className={`mb-0 mt-3 font-serif leading-tight text-[#F1E9DC] ${compact ? 'text-2xl md:text-3xl' : 'text-3xl md:text-5xl'}`}
        >
          Lección diaria: un episodio de Pilates al día
        </h2>
        <p className="mb-0 mt-3 text-base leading-relaxed text-[#C9C6BC]">
          {compact
            ? 'Ideas para tu próxima clase, des clase o la tomes: abre un episodio y velo en menos de 3 minutos, sin relleno. Es un complemento para practicar, no una certificación ni una constancia.'
            : 'Inspiración para tus días de estudio. ¿Vas a dar clase o a tomarla? Abre la web app, toca un episodio y velo en menos de 3 minutos. Es una forma muy eficiente de aprender: sin relleno, cada ejercicio de Reformer va al grano, con dibujo animado y voz.'}
        </p>
        <p className="mb-0 mt-2 text-sm text-[#C9C6BC]">
          Los primeros {daily.freeDays} días son gratis. El curso completo cuesta {price}, un solo pago.
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-stretch gap-3 md:items-center">
        <Link
          to={daily.path}
          data-rybbit-event="click_daily_lesson"
          className="flex items-center justify-center gap-2 rounded-full bg-[#F0906F] px-7 py-4 text-sm font-bold text-[#1F2A27] transition-transform hover:scale-105 active:scale-95"
        >
          <Play className="h-4 w-4 fill-current" /> Ver la lección de hoy
        </Link>
        <Link
          to="/curso-pilates-online"
          className="flex items-center justify-center gap-1.5 text-sm text-[#F1E9DC] underline underline-offset-4"
        >
          Conocer el curso completo <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  </section>
);

export default DailyLessonPromo;
