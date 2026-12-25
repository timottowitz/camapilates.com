import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { useAction, useMutation, useQuery } from 'convex/react';
import { ArrowRight, Heart, Lock, Play, X } from 'lucide-react';
import { api } from '../../convex/_generated/api';
import course from '@/content/online-course.json';
import daily from '@/content/daily-sessions.json';
import { track } from '@/lib/analytics/track';
import { requireRouteMeta } from '@/lib/routeMeta';
import { getOrigin } from '@/lib/seo';

const SESSION_KEY = 'cama_pilates_whop_enrollment';
const FAVORITES_KEY = 'camapilates_favoritas';
const FIRST_DAY_KEY = 'camapilates_dia_uno';

type Lesson = { id: string; title: string; seconds: number; summary: string; chapter: string };
type Media = { poster: string | null; video: string | null };
type Tab = 'hoy' | 'lecciones' | 'favoritas';

const lessons: Lesson[] = course.chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({ ...lesson, chapter: chapter.title })));
const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));
const price = `$${course.price.toLocaleString('es-MX')} ${course.currency}`;
const length = (seconds: number) => `0:${String(seconds).padStart(2, '0')}`;
const minutes = (ids: string[]) => Math.max(1, Math.round(ids.reduce((sum, id) => sum + (byId.get(id)?.seconds ?? 0), 0) / 60));

// Storage can be unavailable (private windows), so every read and write may fail quietly.
function load<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* the choice just will not be remembered */
  }
}

// Day 1 is the first visit; after the last session the programme starts over.
function programDay() {
  const today = new Date().setHours(0, 0, 0, 0);
  const first = load<number | null>(FIRST_DAY_KEY, null) ?? today;
  save(FIRST_DAY_KEY, first);
  return (Math.max(0, Math.round((today - first) / 86_400_000)) % daily.days.length) + 1;
}

const Row = ({ lesson, media, favorite, onOpen, onFavorite }: { lesson: Lesson; media?: Media; favorite: boolean; onOpen: () => void; onFavorite: () => void }) => (
  <li className="flex items-center gap-2">
    <button type="button" onClick={onOpen} className="flex min-h-[72px] flex-1 items-center gap-3 rounded-xl py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0906F]">
      <span className="relative flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#2F3C38]">
        {media?.poster && <img src={media.poster} alt="" loading="lazy" className="h-full w-full scale-[1.3] object-cover" />}
        {media && !media.video && (
          <span className="absolute inset-0 flex items-center justify-center bg-[#1F2A27]/60">
            <Lock className="h-4 w-4 text-[#F1E9DC]" aria-label="Se desbloquea con el curso" />
          </span>
        )}
      </span>
      <span className="min-w-0">
        <span className="block font-medium leading-snug text-[#F1E9DC]">{lesson.title}</span>
        <span className="block text-sm text-[#F1E9DC]/60">{lesson.chapter} · {length(lesson.seconds)}</span>
      </span>
    </button>
    <button type="button" onClick={onFavorite} aria-pressed={favorite} aria-label={`Favorita: ${lesson.title}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0906F]">
      <Heart className={`h-5 w-5 ${favorite ? 'fill-[#F0906F] text-[#F0906F]' : 'text-[#F1E9DC]/50'}`} aria-hidden="true" />
    </button>
  </li>
);

const BuyButton = ({ placement }: { placement: string }) => (
  <a
    href={course.checkoutUrl}
    onClick={() => track('course_checkout_click', { placement, price: course.price })}
    className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#F0906F] px-6 py-3 font-semibold text-[#1F2A27]"
  >
    Desbloquear todo por {price} <ArrowRight className="h-4 w-4" aria-hidden="true" />
  </a>
);

// Buyers prove the address they paid with by an emailed code, the same sign-in the campus uses.
const SignIn = () => {
  const requestCode = useAction(api.memberAccess.requestCode);
  const confirmCode = useMutation(api.memberAccess.confirmCode);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    setBusy(true);
    setError('');
    try {
      if (!sent) {
        await requestCode({ email: address });
        setSent(true);
      } else {
        const result = await confirmCode({ email: address, code });
        if (result.ok) {
          save(SESSION_KEY, { ...result.member, enrolled: true, email: address, session: result.session, date: new Date().toISOString() });
          window.location.reload();
        } else setError('El código no es válido o ya venció.');
      }
    } catch {
      setError('No pudimos conectar. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  const field = 'h-12 w-full rounded-xl border border-[#F1E9DC]/25 bg-transparent px-4 text-base text-[#F1E9DC] placeholder:text-[#F1E9DC]/40';
  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm text-[#F1E9DC]/80">
        Correo con el que compraste
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} readOnly={sent} className={`${field} mt-1`} />
      </label>
      {sent && (
        <>
          <p className="m-0 text-sm text-[#F1E9DC]/70">
            Si ese correo tiene una compra, te llegó un código. Si acabas de pagar, espera 10 minutos y pide otro.
          </p>
          <label className="block text-sm text-[#F1E9DC]/80">
            Código de 6 dígitos
            <input inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value)} className={`${field} mt-1 tracking-[0.3em]`} />
          </label>
        </>
      )}
      {error && <p role="alert" className="m-0 text-sm text-[#F6A88C]">{error}</p>}
      <button type="submit" disabled={busy} className="min-h-[48px] w-full rounded-full border border-[#F1E9DC]/40 font-medium text-[#F1E9DC] disabled:opacity-50">
        {sent ? 'Entrar' : 'Enviarme el código'}
      </button>
    </form>
  );
};

const Hoy: React.FC = () => {
  const { title, description } = requireRouteMeta(daily.path);
  const [params, setParams] = useSearchParams();
  const [session] = useState(() => load<{ session?: string }>(SESSION_KEY, {}).session);
  const [today] = useState(programDay);
  const [day, setDay] = useState(today);
  const [tab, setTab] = useState<Tab>('hoy');
  const [favorites, setFavorites] = useState(() => load<string[]>(FAVORITES_KEY, []));
  const [signingIn, setSigningIn] = useState(false);
  const access = useQuery(api.course.videos, session ? { session } : {});

  const selected = daily.days[day - 1];
  const openId = params.get('leccion');
  const open = openId ? byId.get(openId) : undefined;
  const openMedia = open ? access?.lessons[open.id] : undefined;
  // "Siguiente" walks the list the lesson was opened from.
  const queue = tab === 'hoy' ? selected.lessons : tab === 'favoritas' ? favorites : lessons.map((l) => l.id);
  const next = open ? byId.get(queue[queue.indexOf(open.id) + 1] ?? '') : undefined;
  const dayLocked = access && !access.buyer && day > daily.freeDays;

  const show = (id: string, replace = false) => {
    track('daily_lesson_open', { lesson: id });
    setParams({ leccion: id }, { replace });
  };
  const toggle = (id: string) => {
    const nextFavorites = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
    setFavorites(nextFavorites);
    save(FAVORITES_KEY, nextFavorites);
  };
  const list = (ids: string[]) => (
    <ul className="m-0 list-none space-y-1 p-0">
      {ids.map((id) => {
        const lesson = byId.get(id);
        return lesson ? <Row key={id} lesson={lesson} media={access?.lessons[id]} favorite={favorites.includes(id)} onOpen={() => show(id)} onFavorite={() => toggle(id)} /> : null;
      })}
    </ul>
  );

  const date = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="min-h-[100dvh] bg-[#1F2A27] text-[#F1E9DC]">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${getOrigin()}${daily.path}`} />
        <link rel="manifest" href="/hoy.webmanifest" />
        <link rel="apple-touch-icon" href="/brand/hoy-icon-180.png" />
        <meta name="theme-color" content="#1F2A27" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={`${getOrigin()}${daily.path}`} />
      </Helmet>

      <main className="mx-auto max-w-md px-4 pb-32 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <header className="mb-5 flex items-start justify-between gap-3">
          <div>
            <p className="m-0 text-sm text-[#F0906F] first-letter:uppercase">{date}</p>
            <h1 className="m-0 font-serif text-3xl text-[#F1E9DC]">Lección diaria</h1>
          </div>
          <Link to="/" className="inline-flex min-h-[44px] items-center text-sm text-[#F1E9DC]/60">Edelweiss</Link>
        </header>

        {tab === 'hoy' && (
          <>
            <p className="mb-4 mt-0 text-sm leading-relaxed text-[#F1E9DC]/70">
              Ideas para tu próxima clase, sin relleno. Toca un ejercicio y velo en menos de un minuto.
            </p>
            <div className="-mx-4 mb-5 flex snap-x gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Elegir día">
              {daily.days.map((item, index) => {
                const number = index + 1;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setDay(number)}
                    aria-pressed={day === number}
                    ref={number === today ? (node) => node?.scrollIntoView({ block: 'nearest', inline: 'center' }) : undefined}
                    className={`flex min-h-[56px] min-w-[64px] shrink-0 snap-center flex-col items-center justify-center rounded-2xl border ${day === number ? 'border-[#F0906F] bg-[#F0906F] text-[#1F2A27]' : 'border-[#F1E9DC]/20 text-[#F1E9DC]'}`}
                  >
                    <span className="text-xs">{number === today ? 'Hoy' : 'Día'}</span>
                    <span className="flex items-center gap-1 font-serif text-xl">
                      {number}
                      {access && !access.buyer && number > daily.freeDays && <Lock className="h-3 w-3" aria-label="bloqueado" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <section className="mb-4 rounded-3xl bg-[#2F3C38] p-5">
              <p className="m-0 text-sm text-[#F1E9DC]/70">
                Día {day} · {selected.lessons.length} lecciones · unos {minutes(selected.lessons)} min de video
                {access && !access.buyer && day <= daily.freeDays && ' · Gratis'}
              </p>
              <h2 className="mb-4 mt-1 font-serif text-2xl text-[#F1E9DC]">{selected.title}</h2>
              {dayLocked ? (
                <BuyButton placement="daily_day" />
              ) : (
                <button type="button" onClick={() => show(selected.lessons[0])} className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#F1E9DC] font-semibold text-[#1F2A27]">
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" /> Empezar
                </button>
              )}
            </section>
            {list(selected.lessons)}
          </>
        )}

        {tab === 'lecciones' &&
          course.chapters.map((chapter) => (
            <section key={chapter.title} className="mb-6">
              <h2 className="mb-2 font-serif text-xl text-[#F1E9DC]">{chapter.title}</h2>
              {list(chapter.lessons.map((l) => l.id))}
            </section>
          ))}

        {tab === 'favoritas' &&
          (favorites.length ? list(favorites) : <p className="text-[#F1E9DC]/70">Toca el corazón de una lección y aparecerá aquí.</p>)}

        {access && !access.buyer && (
          <section className="mt-8 space-y-4 border-t border-[#F1E9DC]/15 pt-6">
            <p className="m-0 text-[#F1E9DC]/80">
              Los primeros {daily.freeDays} días son gratis. El resto del programa y las {lessons.length} lecciones se abren con un solo pago, sin suscripción.
            </p>
            <BuyButton placement="daily_footer" />
            <button type="button" onClick={() => setSigningIn((v) => !v)} aria-expanded={signingIn} className="min-h-[44px] w-full text-sm underline underline-offset-4">
              Ya lo compré
            </button>
            {signingIn && <SignIn />}
          </section>
        )}
        <p className="mb-0 mt-6 text-xs text-[#F1E9DC]/50">
          Si tienes una lesión, dolor o embarazo, consulta a tu médico antes de practicar. Para en cuanto algo duela.
        </p>
      </main>

      <nav aria-label="Secciones" className="fixed inset-x-0 bottom-0 border-t border-[#F1E9DC]/15 bg-[#1F2A27] pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-md grid-cols-3">
          {([['hoy', 'Hoy'], ['lecciones', 'Lecciones'], ['favoritas', 'Favoritas']] as const).map(([key, label]) => (
            <button key={key} type="button" onClick={() => { setTab(key); window.scrollTo(0, 0); }} aria-current={tab === key ? 'page' : undefined} className={`min-h-[56px] text-sm ${tab === key ? 'font-semibold text-[#F0906F]' : 'text-[#F1E9DC]/70'}`}>
              {label}
            </button>
          ))}
        </div>
      </nav>

      <Dialog.Root open={Boolean(open)} onOpenChange={(isOpen) => !isOpen && setParams({}, { replace: true })}>
        <Dialog.Portal>
          <Dialog.Content className="fixed inset-0 z-[100] overflow-y-auto bg-[#1F2A27] text-[#F1E9DC]">
            {open && (
              <div className="mx-auto max-w-md px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
                <div className="mb-3 flex justify-between">
                  <Dialog.Close className="flex h-11 w-11 items-center justify-center rounded-full" aria-label="Cerrar">
                    <X className="h-6 w-6" aria-hidden="true" />
                  </Dialog.Close>
                  <button type="button" onClick={() => toggle(open.id)} aria-pressed={favorites.includes(open.id)} aria-label="Favorita" className="flex h-11 w-11 items-center justify-center rounded-full">
                    <Heart className={`h-6 w-6 ${favorites.includes(open.id) ? 'fill-[#F0906F] text-[#F0906F]' : ''}`} aria-hidden="true" />
                  </button>
                </div>
                {openMedia?.video ? (
                  <video
                    key={open.id}
                    src={openMedia.video}
                    poster={openMedia.poster ?? undefined}
                    controls
                    autoPlay
                    playsInline
                    className="aspect-video w-full rounded-xl bg-black"
                  />
                ) : (
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#2F3C38]">
                    {openMedia?.poster && <img src={openMedia.poster} alt="" className="h-full w-full object-cover opacity-40" />}
                    <span className="absolute inset-0 flex items-center justify-center">
                      {access ? <Lock className="h-8 w-8" aria-label="Se desbloquea con el curso" /> : <span className="text-sm">Cargando…</span>}
                    </span>
                  </div>
                )}
                <p className="mb-0 mt-4 text-sm text-[#F0906F]">{open.chapter} · {length(open.seconds)}</p>
                <Dialog.Title className="m-0 mt-1 font-serif text-3xl text-[#F1E9DC]">{open.title}</Dialog.Title>
                <Dialog.Description className="mt-3 text-lg leading-relaxed text-[#F1E9DC]/80">{open.summary}</Dialog.Description>
                <div className="mt-6 space-y-3">
                  {openMedia && !openMedia.video && <BuyButton placement="daily_lesson" />}
                  {next && (
                    <button type="button" onClick={() => show(next.id, true)} className="flex min-h-[52px] w-full items-center justify-between rounded-full border border-[#F1E9DC]/30 px-6">
                      <span className="truncate">Siguiente: {next.title}</span> <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
};

export default Hoy;
