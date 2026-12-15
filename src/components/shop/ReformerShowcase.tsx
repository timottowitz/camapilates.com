import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatMXN, priceLabel } from '@/lib/shop/catalog';
import { maxQuantity, priceOrder } from '@/lib/shop/order';
import { selectItem } from '@/lib/shop/analytics';
import { whatsappUrl } from '@/lib/contact';
import shopPolicy from '@/content/shop-policy.json';
import type { Product } from '@/lib/shop/types';

// Each frame material gets its own quiet backdrop, so switching beds changes the room around it.
const BACKDROPS: Record<string, string> = {
  roble: '#F1E8DC',
  maple: '#F4F0E8',
  aluminio: '#ECEEEF',
};

function backdropFor(p: Product): string {
  const frame = (p.specs?.estructura ?? '').toLowerCase();
  const key = Object.keys(BACKDROPS).find((k) => frame.includes(k));
  return key ? BACKDROPS[key] : '#F3F1EC';
}

function badgeFor(p: Product): string {
  if (p.specs?.torre) return 'Reformer con torre';
  if (p.type === 'aluminio') return 'Aluminio';
  return 'Madera maciza';
}

function shortBadgeFor(p: Product): string {
  if (p.specs?.torre) return 'Con torre';
  if (p.type === 'aluminio') return 'Aluminio';
  return 'Madera maciza';
}

function calloutFor(p: Product): string {
  const parts = [p.specs?.estructura, p.specs?.torre ? `Torre de ${p.specs.torre.toLowerCase()}` : p.specs?.peso];
  return parts.filter(Boolean).join(' · ');
}

const photosOf = (p: Product) => [p.image, ...(p.galleryImages ?? [])];
const two = (n: number) => String(n).padStart(2, '0');

type Props = { beds: Product[] };

export default function ReformerShowcase({ beds }: Props) {
  const [params, setParams] = useSearchParams();
  const requested = beds.findIndex((b) => b.slug === params.get('modelo'));
  const [active, setActive] = useState(requested >= 0 ? requested : 0);
  const [photo, setPhoto] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [specsOpen, setSpecsOpen] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  // Avoid intermediate IntersectionObserver updates while smooth-scrolling to a tapped model.
  const scrollingTo = useRef<number | null>(null);
  const scrollTimer = useRef<number | null>(null);

  const bed = beds[active];

  const syncQuery = useCallback(
    (slug: string) => {
      setParams(
        (prev) => {
          if (prev.get('modelo') === slug) return prev;
          const p = new URLSearchParams(prev);
          p.set('modelo', slug);
          return p;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const choose = useCallback(
    (index: number, scrollPhone = true) => {
      const next = (index + beds.length) % beds.length;
      setActive(next);
      setPhoto(0);
      setQuantity(1);
      selectItem(beds[next], 'shop_showcase');
      syncQuery(beds[next].slug);
      const el = track.current;
      const slide = el?.children[next] as HTMLElement | undefined;
      if (scrollPhone && slide && el && el.offsetWidth > 0) {
        scrollingTo.current = next;
        if (scrollTimer.current !== null) window.clearTimeout(scrollTimer.current);
        scrollTimer.current = window.setTimeout(() => {
          scrollingTo.current = null;
        }, 650);
        el.scrollTo({ left: slide.offsetLeft - el.offsetLeft, behavior: 'smooth' });
      }
    },
    [beds, syncQuery],
  );

  useEffect(() => {
    return () => {
      if (scrollTimer.current !== null) window.clearTimeout(scrollTimer.current);
    };
  }, []);

  // Arrow keys switch beds on desktop, unless the specs dialog or a field has focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (specsOpen || (e.target instanceof Element && e.target.closest('input, textarea, select'))) return;
      if (e.key === 'ArrowRight') choose(active + 1, false);
      if (e.key === 'ArrowLeft') choose(active - 1, false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, choose, specsOpen]);

  // On mobile/tablet the swipe itself picks the bed: whichever slide is mostly in view.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((e) => e.isIntersecting);
        if (!seen) return;
        const index = Array.from(el.children).indexOf(seen.target);
        if (index < 0) return;
        if (scrollingTo.current !== null) {
          if (index === scrollingTo.current) scrollingTo.current = null;
          return;
        }
        setActive((current) => (current === index ? current : index));
        syncQuery(beds[index].slug);
      },
      { root: el, threshold: 0.6 },
    );
    Array.from(el.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [beds, syncQuery]);

  // A deep link (?modelo=…) opens on that bed on mobile too.
  useEffect(() => {
    if (requested > 0) choose(requested);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pricing = priceOrder(bed, quantity);
  const orderHref = `/pedido/${bed.slug}${quantity > 1 ? `?cantidad=${quantity}` : ''}`;
  const photos = photosOf(bed);
  const backdrop = backdropFor(bed);

  return (
    <section
      aria-label="Modelos de reformer"
      className="relative transition-colors duration-700"
      style={{ backgroundColor: backdrop }}
    >
      <ModelSelector beds={beds} active={active} onChoose={(i) => choose(i)} />

      {/* Desktop: one bed at a time, editorial column beside the photo stage. */}
      <div className="hidden lg:block max-w-7xl mx-auto px-8 py-6 xl:py-8">
        <div className="grid grid-cols-12 gap-10 items-center">
          <div className="col-span-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5D5550] tabular-nums">
                  Reformer {two(active + 1)} / {two(beds.length)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#9E4733]/10 text-[#9E4733] text-[11px] font-semibold">
                  {badgeFor(bed)}
                </span>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => choose(active - 1, false)}
                  aria-label="Modelo anterior"
                  className="w-9 h-9 rounded-full border border-[#2A2624]/15 bg-white/40 flex items-center justify-center text-[#2A2624] hover:bg-white/80 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => choose(active + 1, false)}
                  aria-label="Modelo siguiente"
                  className="w-9 h-9 rounded-full border border-[#2A2624]/15 bg-white/40 flex items-center justify-center text-[#2A2624] hover:bg-white/80 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div key={bed.slug} className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 duration-500">
              <h2 className="font-serif italic text-4xl xl:text-5xl leading-[1.06] tracking-tight text-[#2A2624] mt-0 mb-3">
                {bed.name}
              </h2>
              <p className="text-sm xl:text-base leading-relaxed text-[#5D5550] font-light mb-5 max-w-md">{bed.description}</p>

              <dl className="grid grid-cols-3 gap-px rounded-2xl overflow-hidden border border-[#2A2624]/10 bg-[#2A2624]/10 mb-4 max-w-md">
                {[
                  ['Medidas', bed.specs?.medidas],
                  ['Peso', bed.specs?.peso],
                  ['Garantía', bed.warranty],
                ].map(([label, value]) => (
                  <div key={label} className="bg-white/60 px-3 py-2">
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#5D5550]">{label}</dt>
                    <dd className="text-xs font-medium text-[#2A2624] mt-0.5">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="flex items-center gap-6 mb-5">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[#1E1C1B] ring-2 ring-offset-2 ring-[#2A2624]/30" aria-hidden="true" />
                  <span className="text-sm text-[#2A2624]">
                    Tapicería <strong className="font-semibold">negra</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSpecsOpen(true)}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#2A2624] underline underline-offset-4 decoration-[#2A2624]/30 hover:decoration-[#2A2624]"
                >
                  Ficha técnica <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-3 max-w-md">
                <div className="flex items-center justify-between rounded-full border border-[#2A2624]/15 bg-white/60 px-1.5 h-12 min-w-[120px]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Quitar un reformer"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#2A2624] hover:bg-black/5 disabled:opacity-30"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span translate="no" aria-live="polite" className="notranslate text-sm font-semibold tabular-nums text-[#2A2624]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQuantity(bed), q + 1))}
                    disabled={quantity >= maxQuantity(bed)}
                    aria-label="Agregar un reformer"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#2A2624] hover:bg-black/5 disabled:opacity-30"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <Link
                  to={orderHref}
                  data-rybbit-event="click_showcase_start_order"
                  data-rybbit-prop-product={bed.name}
                  className="flex-1 h-12 px-6 rounded-full bg-[#2A2624] text-[#EAE8E4] text-sm font-semibold tracking-wide flex items-center justify-center gap-2 hover:bg-[#3E2723] transition-colors shadow-sm"
                >
                  Iniciar pedido <span className="opacity-50">·</span>
                  <span translate="no" className="notranslate tabular-nums">{priceLabel(pricing.subtotal)}</span>
                </Link>
              </div>
              <p className="mt-3 text-xs text-[#5D5550] min-h-[1rem]">
                {pricing.savings > 0 ? (
                  <>
                    Precio por volumen: ahorras{' '}
                    <span translate="no" className="notranslate font-semibold text-[#9E4733]">{priceLabel(pricing.savings)}</span>.{' '}
                  </>
                ) : null}
                IVA incluido · el envío se cotiza a tu código postal.{' '}
                <a
                  href={whatsappUrl(`Hola, tengo una pregunta sobre el ${bed.name}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-rybbit-prop-product={bed.name}
                  className="underline underline-offset-2 hover:text-[#2A2624]"
                >
                  Pregúntanos por WhatsApp
                </a>
              </p>
            </div>
          </div>

          <div className="col-span-7">
            <div className="relative rounded-3xl overflow-hidden border border-[#2A2624]/10 bg-white/40 h-[min(54vh,480px)] shadow-[0_24px_60px_-30px_rgba(42,38,36,0.35)]">
              {photos.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt={i === photo ? `${bed.name} con tapicería negra` : ''}
                  width={1200}
                  height={1200}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${
                    src.endsWith('-catalogo.webp') ? 'object-contain bg-white p-8' : 'object-cover'
                  } ${i === photo ? 'opacity-100' : 'opacity-0'}`}
                />
              ))}

              <div className="absolute top-5 right-5 px-3.5 py-1.5 rounded-full bg-white/75 backdrop-blur-md border border-white/60 flex items-center gap-2 text-xs font-medium text-[#2A2624] shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#9E4733]" />
                {calloutFor(bed)}
              </div>

              <Link
                to={`/product/${bed.slug}`}
                onClick={() => selectItem(bed, 'shop_showcase')}
                className="absolute top-5 left-5 px-4 py-2 rounded-full bg-white/80 backdrop-blur-md text-xs font-semibold text-[#2A2624] hover:bg-white transition-colors inline-flex items-center gap-1.5"
              >
                Ver todo el modelo <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <div className="absolute bottom-4 left-4 right-4 flex items-end gap-3">
                <div className="flex gap-2">
                  {photos.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setPhoto(i)}
                      aria-label={`Foto ${i + 1} de ${photos.length}`}
                      aria-pressed={i === photo}
                      className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                        i === photo ? 'border-white shadow-md' : 'border-white/40 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={src} alt="" className="w-full h-full object-cover bg-white" loading="lazy" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & tablet: swipeable cards synced with the model selector above. */}
      <div className="lg:hidden pt-3 pb-6">
        <div className="px-4 sm:px-6 mb-2.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5D5550] tabular-nums">
            Reformer {two(active + 1)} / {two(beds.length)}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#5D5550]">Desliza o cambia</span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => choose(active - 1)}
                aria-label="Modelo anterior"
                className="w-7 h-7 rounded-full border border-[#2A2624]/15 bg-white/70 flex items-center justify-center text-[#2A2624] active:scale-95"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => choose(active + 1)}
                aria-label="Modelo siguiente"
                className="w-7 h-7 rounded-full border border-[#2A2624]/15 bg-white/70 flex items-center justify-center text-[#2A2624] active:scale-95"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={track}
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-4 sm:px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {beds.map((b, i) => (
            <article
              key={b.slug}
              className="snap-center shrink-0 w-[90%] sm:w-[68%] rounded-3xl bg-white/85 border border-[#2A2624]/10 shadow-[0_12px_32px_-20px_rgba(42,38,36,0.3)] overflow-hidden flex flex-col"
            >
              <Link to={`/product/${b.slug}`} onClick={() => selectItem(b, 'shop_showcase')} className="relative block aspect-[16/10]">
                <img
                  src={b.image}
                  alt={`${b.name} con tapicería negra`}
                  width={1200}
                  height={1200}
                  loading={i < 2 ? 'eager' : 'lazy'}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur text-[11px] font-semibold text-[#9E4733]">
                  {badgeFor(b)}
                </span>
              </Link>
              <div className="p-4 sm:p-5 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-serif italic text-2xl leading-tight text-[#2A2624] m-0">{b.name}</h2>
                  <span translate="no" className="notranslate text-lg font-semibold text-[#2A2624] whitespace-nowrap tabular-nums">
                    ${formatMXN(b.price)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#5D5550]">
                  {b.specs?.medidas} · {b.specs?.peso} · tapicería negra
                </p>
                <p className="mt-2.5 text-sm text-[#5D5550] font-light leading-relaxed flex-1">{b.description}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link
                    to={`/product/${b.slug}`}
                    onClick={() => selectItem(b, 'shop_showcase')}
                    className="h-11 rounded-full border border-[#2A2624]/20 text-xs font-semibold text-[#2A2624] flex items-center justify-center"
                  >
                    Ver detalles
                  </Link>
                  <Link
                    to={`/pedido/${b.slug}`}
                    data-rybbit-event="click_showcase_start_order"
                    data-rybbit-prop-product={b.name}
                    className="h-11 rounded-full bg-[#2A2624] text-[#EAE8E4] text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    Iniciar pedido <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <Dialog open={specsOpen} onOpenChange={setSpecsOpen}>
        <DialogContent className="max-w-lg rounded-3xl bg-[#F9F9F8]">
          <DialogHeader>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5D5550]">Ficha técnica · {bed.specs?.modelo}</p>
            <DialogTitle className="font-serif italic text-3xl font-normal text-[#2A2624] m-0">{bed.name}</DialogTitle>
            <DialogDescription className="sr-only">Medidas, materiales y garantía del {bed.name}.</DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-2 gap-2.5 text-sm">
            {[
              ['Estructura', bed.specs?.estructura],
              ['Torre', bed.specs?.torre],
              ['Resortes', bed.specs?.resortes],
              ['Tapicería', bed.specs?.tapiceria],
              ['Medidas', bed.specs?.medidas],
              ['Peso', bed.specs?.peso],
              ['Garantía', bed.warranty],
              ['Entrega', shopPolicy.deliveryWindow],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="p-3 rounded-2xl bg-white border border-[#2A2624]/10">
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#5D5550]">{label}</dt>
                  <dd className="mt-0.5 font-medium text-[#2A2624]">{value}</dd>
                </div>
              ))}
          </dl>
          <Link
            to={`/product/${bed.slug}`}
            onClick={() => selectItem(bed, 'shop_showcase')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2A2624] underline underline-offset-4"
          >
            Ver la página completa del modelo <ArrowRight className="w-4 h-4" />
          </Link>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function ModelSelector({
  beds,
  active,
  onChoose,
}: {
  beds: Product[];
  active: number;
  onChoose: (index: number) => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const compactGrid = beds.length <= 4;

  // Keep the active item centered when the selector scrolls horizontally (5+ models).
  useEffect(() => {
    if (compactGrid) return;
    const el = row.current;
    const item = el?.children[active] as HTMLElement | undefined;
    if (!el || !item) return;
    el.scrollTo({ left: item.offsetLeft - el.offsetLeft - (el.clientWidth - item.offsetWidth) / 2, behavior: 'smooth' });
  }, [active, compactGrid]);

  return (
    <nav
      aria-label="Elegir modelo"
      className="bg-white/70 backdrop-blur-sm border-b border-[#2A2624]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 lg:py-3">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5D5550]">
            Elige un modelo
          </span>
          <span className="text-[11px] text-[#5D5550] tabular-nums">
            {beds.length} modelos disponibles
          </span>
        </div>

        <div
          ref={row}
          className={
            compactGrid
              ? 'grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-3'
              : 'flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          }
        >
          {beds.map((b, i) => {
            const isActive = i === active;
            return (
              <button
                key={b.slug}
                type="button"
                onClick={() => onChoose(i)}
                aria-current={isActive ? 'true' : undefined}
                aria-pressed={isActive}
                className={`group relative text-left flex items-center gap-2.5 lg:gap-3 p-2 lg:p-2.5 rounded-2xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4733] focus-visible:ring-offset-2 ${
                  compactGrid ? 'w-full min-w-0' : 'shrink-0 w-[220px] sm:w-[240px]'
                } ${
                  isActive
                    ? 'bg-[#2A2624] text-[#F5F4F0] border-[#2A2624] shadow-[0_10px_24px_-12px_rgba(42,38,36,0.5)]'
                    : 'bg-white/95 text-[#2A2624] border-[#2A2624]/15 hover:border-[#2A2624]/40 hover:bg-white hover:shadow-sm active:scale-[0.99]'
                }`}
              >
                <div className="relative shrink-0">
                  <img
                    src={b.image}
                    alt=""
                    className={`w-11 h-11 lg:w-12 lg:h-12 rounded-xl object-cover bg-[#F5F3EF] ${
                      isActive ? 'ring-1 ring-white/20' : 'ring-1 ring-[#2A2624]/10'
                    }`}
                    loading="eager"
                  />
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#9E4733] text-white flex items-center justify-center shadow-sm"
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <span
                    className={`hidden sm:block text-[10px] font-semibold uppercase tracking-wider truncate ${
                      isActive ? 'text-[#E3A08D]' : 'text-[#9E4733]'
                    }`}
                  >
                    {shortBadgeFor(b)}
                  </span>
                  <span className="block text-xs lg:text-[13px] font-semibold leading-tight line-clamp-2 lg:truncate mt-0.5">
                    {b.name.replace(/^Reformer (de )?/, '')}
                  </span>
                  <span
                    translate="no"
                    className={`notranslate block text-[11px] lg:text-xs font-medium tabular-nums mt-0.5 ${
                      isActive ? 'text-[#EAE8E4]/85' : 'text-[#5D5550]'
                    }`}
                  >
                    ${formatMXN(b.price)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
