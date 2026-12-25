import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import LuxuryLayout from '@/components/layout/LuxuryLayout';
import course from '@/content/online-course.json';
import { track } from '@/lib/analytics/track';
import { requireRouteMeta } from '@/lib/routeMeta';
import { generateBreadcrumbSchema, generateOnlineCourseSchema, getOrigin } from '@/lib/seo';

const price = `$${course.price.toLocaleString('es-MX')} ${course.currency}`;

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
            <BuyButton placement="hero" />
            <p className="mt-4 text-sm text-[#F1E9DC]/70">Pagas y ves las lecciones en Whop.</p>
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

      <section className="mx-auto max-w-[1100px] px-6 py-20 md:px-12 md:py-28">
        <h2 className="mb-3 font-serif text-3xl text-[#2A2624] md:text-5xl">Las seis lecciones</h2>
        <p className="mb-10 max-w-2xl text-lg text-[#5D5550]">
          Videos de menos de un minuto, animados y narrados en español, con un resumen por escrito.
        </p>
        <ol className="m-0 list-none border-t border-[#2A2624]/15 p-0">
          {course.lessons.map((lesson, index) => (
            <li key={lesson.title} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] gap-x-4 border-b border-[#2A2624]/15 py-6 md:grid-cols-[3rem_minmax(0,1fr)_auto]">
              <span className="font-serif text-2xl text-[#A8482A]" aria-hidden="true">{index + 1}</span>
              <div>
                <h3 className="m-0 font-serif text-xl text-[#2A2624] md:text-2xl">{lesson.title}</h3>
                <p className="mb-0 mt-1 text-[#5D5550]">{lesson.summary}</p>
              </div>
              <span className="pt-1 text-sm tabular-nums text-[#5D5550]">{lessonLength(lesson.seconds)}</span>
            </li>
          ))}
        </ol>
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
