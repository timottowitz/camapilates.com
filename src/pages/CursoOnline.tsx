import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import LuxuryLayout from '@/components/layout/LuxuryLayout';
import course from '@/content/online-course.json';
import { track } from '@/lib/analytics/track';
import { requireRouteMeta } from '@/lib/routeMeta';
import { generateBreadcrumbSchema, generateOnlineCourseSchema, getOrigin } from '@/lib/seo';

const price = `$${course.price.toLocaleString('es-MX')} ${course.currency}`;

type Lesson = { title: string; seconds: number; summary?: string };

const lessonCount = course.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);

const lessonLength = (seconds: number) => `0:${String(seconds).padStart(2, '0')}`;

const BuyButton = ({ placement }: { placement: string }) => (
  <a
    href={course.checkoutUrl}
    onClick={() => track('course_checkout_click', { placement, price: course.price })}
    className="inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full bg-[#F0906F] px-8 py-4 text-sm font-semibold text-[#1F2A27] transition-colors hover:bg-[#F6A88C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0906F]"
  >
    Comprar el curso
    <ArrowRight className="h-4 w-4" aria-hidden="true" />
  </a>
);

const CursoOnline: React.FC = () => {
  const { title, description } = requireRouteMeta(course.path);
  const url = `${getOrigin()}${course.path}`;

  return (
    <LuxuryLayout headerTheme="dark" noPadding>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={course.image} />
        <script type="application/ld+json">
          {JSON.stringify(generateBreadcrumbSchema([{ name: 'Inicio', url: '/' }, { name: 'Curso de Pilates en línea' }]))}
        </script>
        <script type="application/ld+json">{JSON.stringify(generateOnlineCourseSchema())}</script>
      </Helmet>

      <section className="bg-[#25302D] text-[#F1E9DC]">
        <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-6 pb-20 pt-32 md:px-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-20 lg:pb-28 lg:pt-40">
          <div>
            <h1 className="mb-6 font-serif text-4xl leading-[1.05] text-[#F1E9DC] sm:text-5xl xl:text-6xl">
              Curso de Pilates en línea para empezar con buenas bases
            </h1>
            <p className="mb-8 max-w-xl text-lg leading-relaxed text-[#F1E9DC]/80">{course.summary}</p>
            <p className="mb-8">
              <span translate="no" className="notranslate block font-serif text-4xl text-[#F1E9DC]">{price}</span>
              <span className="mt-1 block text-[#F1E9DC]/75">Un solo pago, acceso de por vida</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <BuyButton placement="hero" />
              <a href="#vista-previa" className="inline-flex min-h-[44px] items-center font-medium text-[#F1E9DC] underline underline-offset-4 hover:text-[#F6A88C]">
                Ver {course.previews.length} lecciones gratis
              </a>
            </div>
            <p className="mt-4 text-sm text-[#F1E9DC]/70">
              Pagas en Whop y ves las lecciones ahí o en{' '}
              <Link to="/hoy" className="underline underline-offset-4">Una sesión al día</Link>, con los primeros 3 días gratis.
            </p>
          </div>
          <img
            src={course.image}
            alt={course.imageAlt}
            width={1500}
            height={840}
            className="w-full rounded-lg border border-[#F1E9DC]/15"
          />
        </div>
      </section>

      <section id="vista-previa" className="scroll-mt-24 bg-[#EAE8E4]">
        <div className="mx-auto max-w-[1400px] px-6 py-20 md:px-12 md:py-24">
          <h2 className="mb-3 font-serif text-3xl text-[#2A2624] md:text-5xl">Mira antes de comprar</h2>
          <p className="mb-10 max-w-2xl text-lg text-[#5D5550]">
            Tres lecciones completas del curso, gratis y sin registro. Así se ven y así suenan las demás.
          </p>
          <ul className="m-0 grid list-none gap-10 p-0 lg:grid-cols-3 lg:gap-8">
            {course.previews.map((preview) => (
              <li key={preview.title}>
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={preview.poster}
                  src={preview.video}
                  aria-label={`Lección de muestra: ${preview.title}`}
                  onPlay={(event) => {
                    for (const other of document.querySelectorAll('video')) if (other !== event.currentTarget) other.pause();
                    track('course_preview_play', { lesson: preview.title });
                  }}
                  className="aspect-video w-full rounded-lg bg-[#25302D]"
                />
                <p className="mb-0 mt-4 text-sm text-[#A8482A]">
                  {preview.chapter} · {lessonLength(preview.seconds)}
                </p>
                <h3 className="m-0 mt-1 font-serif text-2xl text-[#2A2624]">{preview.title}</h3>
                <p className="mb-0 mt-2 text-[#5D5550]">{preview.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-6 py-20 md:px-12 md:py-28">
        <h2 className="mb-3 font-serif text-3xl text-[#2A2624] md:text-5xl">Las {lessonCount} lecciones</h2>
        <p className="mb-10 max-w-2xl text-lg text-[#5D5550]">
          {course.chapters.length} capítulos, en el orden en que conviene verlos. Abre cada uno para ver sus videos.
        </p>
        <div className="border-t border-[#2A2624]/15">
          {course.chapters.map((chapter, index) => (
            <details key={chapter.title} open={index === 0} className="group border-b border-[#2A2624]/15">
              <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A8482A] [&::-webkit-details-marker]:hidden">
                <div>
                  <h3 className="m-0 font-serif text-xl text-[#2A2624] md:text-3xl">{chapter.title}</h3>
                  <p className="mb-0 mt-1 text-[#5D5550]">{chapter.summary}</p>
                  <p className="mb-0 mt-1 text-sm text-[#A8482A]">{chapter.lessons.length} lecciones</p>
                </div>
                <ChevronDown className="h-5 w-5 text-[#2A2624] transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ol className="m-0 list-none p-0 pb-6">
                {chapter.lessons.map((lesson: Lesson) => (
                  <li key={lesson.title} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-t border-[#2A2624]/10 py-3">
                    <div>
                      <h4 className="m-0 text-base font-medium text-[#2A2624]">{lesson.title}</h4>
                      {lesson.summary && <p className="mb-0 mt-1 text-[#5D5550]">{lesson.summary}</p>}
                    </div>
                    <span className="text-sm tabular-nums text-[#5D5550]">{lessonLength(lesson.seconds)}</span>
                  </li>
                ))}
              </ol>
            </details>
          ))}
        </div>
      </section>

      <section className="bg-[#EAE8E4]">
        <div className="mx-auto max-w-[1100px] px-6 py-20 md:px-12 md:py-28">
          <h2 className="mb-10 font-serif text-3xl text-[#2A2624] md:text-5xl">Antes de comprar</h2>
          <dl className="m-0 grid gap-x-16 gap-y-10 md:grid-cols-2">
            {course.faq.map((item) => (
              <div key={item.question}>
                <dt className="mb-2 text-lg font-semibold text-[#2A2624]">{item.question}</dt>
                <dd className="m-0 leading-relaxed text-[#5D5550]">{item.answer}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-12 text-[#5D5550]">
            ¿Buscas formarte para dar clases? Consulta el{' '}
            <Link to="/certificacion-pilates" className="font-medium text-[#2A2624] underline underline-offset-4 hover:text-[#A8482A]">
              directorio de certificaciones de Pilates
            </Link>.
          </p>
        </div>
      </section>

      <section className="bg-[#25302D] px-6 py-20 text-center text-[#F1E9DC] md:py-24">
        <h2 className="mb-3 font-serif text-3xl text-[#F1E9DC] md:text-5xl">Empieza hoy</h2>
        <p className="mb-8 text-lg text-[#F1E9DC]/80">
          <span translate="no" className="notranslate">{price}</span>, un solo pago y acceso de por vida.
        </p>
        <BuyButton placement="footer" />
      </section>
    </LuxuryLayout>
  );
};

export default CursoOnline;
