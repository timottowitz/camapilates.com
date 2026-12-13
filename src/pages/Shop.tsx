import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DEFAULTS, getOrigin, generateBreadcrumbSchema } from '@/lib/seo';
import { allProducts, priceLabel, REFORMER_TYPE_LABELS, toItemListSchema } from '@/lib/shop/catalog';
import { viewItemList } from '@/lib/shop/analytics';
import type { Product } from '@/lib/shop/types';
import LuxuryLayout from '@/components/layout/LuxuryLayout';
import ProductCard21Enhanced from '@/components/commerce21/ProductCard21Enhanced';
import QuickView21 from '@/components/commerce21/QuickView21';
import ReformerShowcase from '@/components/shop/ReformerShowcase';

const isReformer = (p: Product) => p.category === 'Reformers';

const Shop: React.FC = () => {
  const origin = getOrigin();
  const title = 'Tienda de Camas de Pilates Reformer';
  const desc =
    'Reformers de roble, maple y aluminio con tapicería negra. Precios en MXN con IVA, medidas reales y asesoría por WhatsApp con envío a todo México.';

  const [quick, setQuick] = useState<Product | null>(null);

  const all = allProducts();
  const reformers = all.filter(isReformer);
  const extras = all.filter((p) => !isReformer(p));

  useEffect(() => {
    viewItemList('shop', reformers);
    // The catalog is static, so once per visit is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <LuxuryLayout headerTheme="light">
      <Helmet>
        <title>{title} | {DEFAULTS.siteName}</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={`${origin}/shop`} />
        <meta property="og:site_name" content={DEFAULTS.siteName} />
        <meta property="og:locale" content={DEFAULTS.locale} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${origin}/shop`} />
        <meta property="og:image" content={`${origin}${reformers[0]?.image ?? DEFAULTS.ogImage}`} />
        <script type="application/ld+json">{JSON.stringify(toItemListSchema(origin, reformers))}</script>
        <script type="application/ld+json">
          {JSON.stringify(generateBreadcrumbSchema([{ name: 'Inicio', url: '/' }, { name: 'Tienda' }]))}
        </script>
      </Helmet>

      <header className="bg-[#F9F9F8] border-b border-[#2A2624]/10">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <h1 className="font-serif italic text-2xl md:text-3xl text-[#2A2624]">Camas de Pilates Reformer</h1>
          <p className="text-xs md:text-sm text-[#5D5550]">
            {reformers.length} modelos · tapicería negra · IVA incluido · envío a todo México
          </p>
        </div>
      </header>

      <ReformerShowcase beds={reformers} />

      <div className="bg-[#F9F9F8]">
        <div className="container mx-auto px-4 sm:px-6 md:px-12 lg:px-24 py-14 md:py-20 space-y-14">
          <section aria-labelledby="compare" className="pt-6">
            <h2 id="compare" className="text-2xl md:text-3xl font-serif italic text-[#2A2624] mb-2">
              Compara los modelos
            </h2>
            <p className="text-sm text-[#5D5550] font-light mb-6">
              Medidas y pesos del fabricante. Todos con tapicería negra.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-[#2A2624]/10 bg-white">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-[#F5F4F0] text-left text-[11px] uppercase tracking-wider text-[#5D5550]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Modelo</th>
                    <th className="px-4 py-3 font-semibold">Tipo</th>
                    <th className="px-4 py-3 font-semibold">Estructura</th>
                    <th className="px-4 py-3 font-semibold">Medidas</th>
                    <th className="px-4 py-3 font-semibold">Peso</th>
                    <th className="px-4 py-3 font-semibold text-right">Precio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2624]/10">
                  {[...reformers]
                    .sort((a, b) => Number(a.price) - Number(b.price))
                    .map((p) => (
                      <tr key={p.slug} className="hover:bg-[#FAF9F7]">
                        <td className="px-4 py-3">
                          <Link to={`/product/${p.slug}`} className="font-medium text-[#2A2624] hover:text-[#9E4733]">
                            {p.name}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-[#5D5550]">{p.type ? REFORMER_TYPE_LABELS[p.type] : ''}</td>
                        <td className="px-4 py-3 text-[#5D5550]">
                          {p.specs?.estructura}
                          {p.specs?.torre ? ' + torre' : ''}
                        </td>
                        <td className="px-4 py-3 text-[#5D5550] whitespace-nowrap">
                          {p.specs?.medidas}
                          {p.specs?.medidasPlegado && <span className="block text-xs opacity-70">Plegado: {p.specs.medidasPlegado}</span>}
                        </td>
                        <td className="px-4 py-3 text-[#5D5550] whitespace-nowrap">{p.specs?.peso}</td>
                        <td className="px-4 py-3 text-right font-semibold text-[#2A2624] whitespace-nowrap">{priceLabel(p.price)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {extras.length > 0 && (
            <section aria-labelledby="extras">
              <h2 id="extras" className="text-2xl md:text-3xl font-serif italic text-[#2A2624] mb-6">
                Accesorios y ropa
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {extras.map((product) => (
                  <ProductCard21Enhanced key={product.slug} product={product} onQuickView={setQuick} />
                ))}
              </div>
            </section>
          )}

          <section className="p-6 sm:p-8 rounded-3xl bg-[#2A2624] text-[#EAE8E4] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-serif italic">¿Vas a equipar un estudio?</h2>
              <p className="text-sm text-[#EAE8E4]/80 font-light mt-1">Packs de 4 a 10 reformers con precio por volumen.</p>
            </div>
            <Link
              to="/packs/estudio"
              className="inline-flex items-center gap-2 self-start px-6 py-3 rounded-full bg-[#EAE8E4] text-[#2A2624] text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors"
            >
              Ver packs para estudio <ArrowRight className="w-4 h-4" />
            </Link>
          </section>

          <section className="pt-6 border-t border-[#2A2624]/10">
            <h2 className="text-2xl font-serif italic text-[#2A2624] mb-6">Guías de compra</h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { to: '/cama-de-pilates/precio', kicker: 'Precios', title: 'Cuánto cuesta un reformer', text: 'Rangos de precio por tipo de modelo.' },
                { to: '/reformer-para-casa', kicker: 'Para casa', title: 'Reformer para casa', text: 'Plegables y modelos para espacios pequeños.' },
                { to: '/reformer-para-estudio', kicker: 'Para estudio', title: 'Reformers para estudio', text: 'Qué elegir para abrir o crecer tu estudio.' },
                { to: '/blog/dimensiones-cama-de-pilates', kicker: 'Espacio', title: 'Medidas y espacio necesario', text: 'Cuánto lugar ocupa cada reformer.' },
              ].map((g) => (
                <Link
                  key={g.to}
                  to={g.to}
                  className="p-4 bg-white border border-[#2A2624]/10 rounded-xl hover:border-[#3E2723] hover:shadow-sm transition-all group block"
                >
                  <span className="text-[10px] text-[#3E2723] font-bold uppercase tracking-wider block mb-1">{g.kicker}</span>
                  <span className="font-serif italic text-sm text-[#2A2624] group-hover:text-[#3E2723]">{g.title} →</span>
                  <span className="text-xs text-[#5D5550] block mt-1">{g.text}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      {quick && <QuickView21 product={quick} onClose={() => setQuick(null)} />}
    </LuxuryLayout>
  );
};

export default Shop;
