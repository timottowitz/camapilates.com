import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { calculateBundlePrice, VOLUME_TIERS } from '@/lib/shop/bundles';
import { formatMXN, getBySlug } from '@/lib/shop/catalog';
import { beginCheckout } from '@/lib/shop/analytics';
import { REFORMER_COUNT } from '@/lib/shop/priceRanges';
import type { Product } from '@/lib/shop/types';

export type SalesAudience = 'studio' | 'home';

// The most viewed models in the last four weeks of analytics, per audience.
const PICKS: Record<SalesAudience, string[]> = {
  studio: ['reformer-clasico-roble-torre-pl006a', 'reformer-clasico-maple-torre-pl001a', 'reformer-clasico-roble-pl006'],
  home: ['reformer-clasico-roble-pl006', 'reformer-elite-aluminio-pl019', 'reformer-plegable-aluminio-pl019f'],
};

const COPY: Record<SalesAudience, { eyebrow: string; title: string; description: (quantity: number) => string; quantity: number }> = {
  studio: {
    eyebrow: 'Equipa tu estudio',
    title: 'Los Reformers que eligen los estudios en México',
    description: (quantity) =>
      `Madera maciza o aluminio, fabricados bajo pedido con 1 año de garantía y envío asegurado a todo México. Precio por unidad con ${quantity} Reformers.`,
    quantity: 4,
  },
  home: {
    eyebrow: 'Pilates en casa',
    title: 'Practica Reformer en casa, a tu hora',
    description: () =>
      'Los modelos más vistos para casa: silenciosos, con 1 año de garantía y envío asegurado a todo México.',
    quantity: 1,
  },
};

const tierLine = VOLUME_TIERS.filter((t) => t.discountPercentage > 0)
  .reverse()
  .map((t) => `${t.min}+ −${t.discountPercentage}%`)
  .join(' · ');

interface ReformerSalesBlockProps {
  audience: SalesAudience;
  // Where the block sits, sent with every click so analytics can compare placements.
  placement: string;
  title?: string;
  description?: string;
  // Units the prices and order links are for; defaults to the audience's usual order.
  quantity?: number;
  id?: string;
  className?: string;
  // Extra links under the block, such as a page's existing internal links.
  children?: ReactNode;
}

export function ReformerSalesBlock({ audience, placement, title, description, quantity, id, className = '', children }: ReformerSalesBlockProps) {
  const copy = COPY[audience];
  const units = quantity ?? copy.quantity;
  const products = PICKS[audience].map(getBySlug).filter((p): p is Product => Boolean(p));

  return (
    <section id={id} className={`scroll-mt-24 px-6 md:px-16 py-16 bg-[#F5F4F0] border-t border-[#2A2624]/10 ${className}`}>
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-10">
          <span className="block mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#3E2723]/70">{copy.eyebrow}</span>
          <h2 className="m-0 text-3xl md:text-4xl font-serif italic text-[#2A2624] leading-tight">{title ?? copy.title}</h2>
          <p className="mb-0 mt-4 text-sm md:text-base text-[#5D5550] font-light leading-relaxed">{description ?? copy.description(units)}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {products.map((product) => {
            const calc = calculateBundlePrice(product.price, units);
            const orderUrl = `/pedido/${product.slug}?cantidad=${units}`;
            return (
              <article key={product.slug} className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_2px_30px_-12px_rgba(0,0,0,0.12)]">
                <Link to={`/product/${product.slug}`} data-rybbit-event="click_sales_block_product" data-rybbit-prop-placement={placement} className="block aspect-[4/3] overflow-hidden bg-[#F2F0ED]">
                  <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="m-0 font-serif text-lg italic leading-snug text-[#2A2624]">{product.name}</h3>
                  <div translate="no" className="notranslate mt-2 flex items-baseline gap-2">
                    <span className="text-xl font-bold text-[#2A2624]">${formatMXN(calc.discountedUnitPrice)}</span>
                    <span className="text-xs text-[#5D5550]">{product.currency}{units > 1 ? ' c/u' : ''}</span>
                    {calc.totalSavings > 0 && (
                      <span className="text-xs text-[#5D5550] line-through">${formatMXN(calc.originalUnitPrice)}</span>
                    )}
                  </div>
                  <div className="mt-auto flex items-center gap-2 pt-5">
                    <Link
                      to={orderUrl}
                      onClick={() => beginCheckout({ product })}
                      data-rybbit-event="click_sales_block_order"
                      data-rybbit-prop-placement={placement}
                      data-rybbit-prop-sku={product.sku}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#EB4C42] py-3 text-[11px] font-bold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#D43D33]"
                    >
                      Iniciar pedido <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to={`/product/${product.slug}`}
                      data-rybbit-event="click_sales_block_product"
                      data-rybbit-prop-placement={placement}
                      className="rounded-full border border-[#2A2624]/20 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.15em] text-[#2A2624] transition-colors hover:bg-[#2A2624] hover:text-[#EAE8E4]"
                    >
                      Ver
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col gap-3 text-sm text-[#5D5550] sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0 text-sm text-[#5D5550]">
            Sin pago hoy: te cotizamos el envío a tu código postal. Descuento por volumen: <span translate="no" className="notranslate font-semibold text-emerald-700">{tierLine}</span>.
          </p>
          <Link
            to={audience === 'studio' ? '/packs/estudio' : '/shop/category/reformers'}
            data-rybbit-event="click_sales_block_more"
            data-rybbit-prop-placement={placement}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-semibold text-[#2A2624] underline decoration-[#2A2624]/30 underline-offset-4 hover:decoration-[#2A2624]"
          >
            {audience === 'studio' ? 'Calcular mi pack' : `Ver los ${REFORMER_COUNT} modelos`} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {children && <div className="mt-8 border-t border-[#2A2624]/10 pt-6">{children}</div>}
      </div>
    </section>
  );
}

export default ReformerSalesBlock;
