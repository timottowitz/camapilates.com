import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { DEFAULTS } from '@/lib/seo';
import { requireRouteMeta } from '@/lib/routeMeta';
import { TOWER } from '@/lib/shop/priceRanges';
import LuxuryLayout from '@/components/layout/LuxuryLayout';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import shopPolicy from '@/content/shop-policy.json';
import { formatMXN } from '@/lib/shop/catalog';
import { MAX_REFORMER_QUANTITY, calculateBundlePrice } from '@/lib/shop/bundles';
import { QUOTE_RESPONSE_TIME } from '@/lib/shop/order';
import { ReformerSalesBlock } from '@/components/shop/ReformerSalesBlock';

const StudioPack: React.FC = () => {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://camadepilates.com';
  const url = `${origin}/packs/estudio`;
  const { title, description: desc } = requireRouteMeta('/packs/estudio');

  const [qty, setQty] = useState(8);
  const unitPrice = TOWER.min; // MXN, cheapest studio reformer with tower in products.json
  const pack = calculateBundlePrice(unitPrice, qty);
  const discounted = pack.discountedUnitPrice;
  const subtotal = pack.discountedTotalPrice;

  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      { '@type': 'Question', name: '¿Cuál es el descuento para estudios?', acceptedAnswer: { '@type': 'Answer', text: '15% de descuento a partir de 8 unidades.' } },
      { '@type': 'Question', name: '¿Coordinan instalación?', acceptedAnswer: { '@type': 'Answer', text: 'Sí. Coordinamos entrega por lotes e instalación según agenda del estudio.' } },
      { '@type': 'Question', name: '¿Cuánto tarda la entrega?', acceptedAnswer: { '@type': 'Answer', text: 'Entregas dentro de México en 6 a 8 semanas según el modelo. Para pedidos voluminosos, confirmamos fecha de instalación.' } },
    ],
  };

  const aggregateOffer = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Pack de Estudio Edelweiss (8+ Reformers)',
    description: 'Pack para estudios con descuento del 15% a partir de 8 unidades. Instalación coordinada y garantía de 1 año.',
    brand: { '@type': 'Brand', name: 'Edelweiss Pilates' },
    sku: 'EW-STUDIO-PACK',
    image: [`${origin}/images/products/reformer-clasico-roble-torre-pl006a.webp`],
    url,
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'MXN',
      lowPrice: 8 * discounted,
      highPrice: 20 * discounted,
      offerCount: 2,
      availability: shopPolicy.availability,
    },
  };

  return (
    <LuxuryLayout>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={url} />
        <meta property="og:site_name" content={DEFAULTS.siteName} />
        <meta property="og:locale" content={DEFAULTS.locale} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={`${origin}${DEFAULTS.ogImage}`} />
        <script type="application/ld+json">{JSON.stringify(aggregateOffer)}</script>
        <script type="application/ld+json">{JSON.stringify(faq)}</script>
      </Helmet>

      <section className="relative pt-32 pb-20 px-8 md:px-24 max-w-[1800px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl"
        >
          <span className="block text-xs font-sans tracking-[0.3em] uppercase text-[#3E2723] mb-8">
            Estudios Profesionales
          </span>
          <h1 className="text-5xl md:text-7xl font-serif italic text-[#2A2624] leading-[0.9] mb-8">
            Equipa tu estudio <br />
            <span className="not-italic font-light font-sans tracking-tight">con Excelencia.</span>
          </h1>
          <p className="text-lg text-[#5D5550] font-light max-w-2xl leading-relaxed">
            <Link to="/packs/monterrey" className="underline hover:text-[#2A2624]">Pack para estudios</Link>: a partir de 8 <Link to="/blog/cama-de-pilates-guia-de-compra" className="underline hover:text-[#2A2624]">camas de Pilates Reformer</Link> obtén 15% de descuento. Coordinamos instalación, ofrecemos garantía de 1 año y repuestos en 1 semana. Envío a toda la República.
          </p>
        </motion.div>

        <div className="mt-24 grid lg:grid-cols-3 gap-12">
          {/* Pricing Block */}
          <div className="lg:col-span-2 space-y-12">
            <div key={`studio-investment-${qty}`} className="bg-white/50 border border-[#2A2624]/10 p-8 md:p-12 rounded-sm backdrop-blur-sm">
              <h2 className="text-2xl font-serif italic text-[#2A2624] mb-8">Inversión Estimada</h2>
              <div className="grid md:grid-cols-3 gap-8">
                <div>
                  <div className="text-xs uppercase tracking-widest text-[#5D5550] mb-2">Precio Unitario</div>
                  <div translate="no" className="notranslate text-3xl font-serif italic text-[#2A2624]">$ {formatMXN(unitPrice)} MXN</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-[#5D5550] mb-2">Precio Preferencial (-{pack.discountPercentage}%)</div>
                  <div translate="no" className="notranslate text-3xl font-serif italic text-[#3E2723]">$ {formatMXN(discounted)} MXN</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-[#5D5550] mb-2">
                    Total (x<span translate="no" className="notranslate">{qty}</span>)
                  </div>
                  <div translate="no" className="notranslate text-3xl font-serif italic text-[#2A2624]">$ {formatMXN(subtotal)} MXN</div>
                </div>
              </div>

              {/* Quick Select Presets + Custom Input */}
              <div className="mt-8 pt-6 border-t border-[#2A2624]/10 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#2A2624] mr-2">Paquetes Rápidos:</span>
                  {[8, 10, 12, 16, 20].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQty(preset)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        qty === preset
                          ? 'bg-[#2A2624] text-white shadow-sm'
                          : 'bg-white border border-[#2A2624]/20 text-[#2A2624] hover:border-[#2A2624]'
                      }`}
                    >
                      <span translate="no" className="notranslate">{preset} Camas</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-6 pt-2">
                  <label htmlFor="qty" className="text-sm font-sans text-[#2A2624]">O ingresa cantidad personalizada:</label>
                  <input
                    id="qty"
                    type="number"
                    min={8}
                    max={MAX_REFORMER_QUANTITY}
                    value={qty}
                    onChange={(e) => {
                      const parsed = parseInt(e.target.value, 10);
                      setQty(isNaN(parsed) ? 8 : Math.min(MAX_REFORMER_QUANTITY, Math.max(8, parsed)));
                    }}
                    className="w-24 rounded-none border-b border-[#2A2624] bg-transparent px-2 py-1 text-xl font-serif italic text-[#2A2624] focus:outline-none"
                  />
                </div>
              </div>

              {/* Dynamic Pack Quote CTA */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4 items-center justify-between bg-[#2A2624] text-white p-6 rounded-2xl shadow-md">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#D9865B] font-bold">Pack Estudio Seleccionado ({qty} Camas)</p>
                  <p className="text-sm text-white/80 font-light mt-0.5">Incluye {pack.discountPercentage}% de descuento, garantía comercial de 1 año y flete coordinado.</p>
                </div>
                <a
                  href="#modelos"
                  data-rybbit-event="click_studiopack_choose_model"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-[#EB4C42] text-white rounded-full text-xs font-bold uppercase tracking-[0.15em] hover:bg-[#D43D33] transition-all shadow-md shrink-0"
                >
                  Elegir modelo y pedir <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <h3 className="font-serif italic text-xl text-[#2A2624] mb-4">Incluye</h3>
                <ul className="space-y-3 text-[#5D5550] font-light">
                  <li className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3E2723]"></span>
                    Reformers de estudio (roble, maple o aluminio)
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3E2723]"></span>
                    Garantía 1 año
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3E2723]"></span>
                    Soporte y repuestos en 1 semana
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-serif italic text-xl text-[#2A2624] mb-4">Opcional</h3>
                <ul className="space-y-3 text-[#5D5550] font-light">
                  <li className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#5D5550]/50"></span>
                    Instalación y calibración en sitio
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#5D5550]/50"></span>
                    Ropa y calcetines (materiales naturales)
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-[#2A2624] text-[#EAE8E4] p-8 md:p-12 rounded-sm">
            <h2 className="text-2xl font-serif italic mb-8">Cómo pides tu pack</h2>
            <ol className="space-y-6 text-sm font-light text-white/80">
              <li>
                <span className="block text-xs font-bold uppercase tracking-widest text-[#D9865B] mb-1">1 · Elige</span>
                Modelo, cantidad y color de tapicería. El descuento por volumen se aplica solo.
              </li>
              <li>
                <span className="block text-xs font-bold uppercase tracking-widest text-[#D9865B] mb-1">2 · Te cotizamos el envío</span>
                Nos dices a dónde va y en {QUOTE_RESPONSE_TIME} te enviamos el flete asegurado a tu código postal.
              </li>
              <li>
                <span className="block text-xs font-bold uppercase tracking-widest text-[#D9865B] mb-1">3 · Confirmas y pagas</span>
                Hoy no se cobra nada: pagas cuando aceptas el total.
              </li>
            </ol>
            <a
              href="#modelos"
              data-rybbit-event="click_studiopack_how_choose_model"
              className="mt-10 w-full inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#EAE8E4] text-[#2A2624] rounded-full text-xs font-bold uppercase tracking-[0.2em] hover:bg-white transition-colors"
            >
              Elegir modelo <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      <ReformerSalesBlock
        audience="studio"
        placement="studio_pack"
        quantity={qty}
        id="modelos"
        title={`Elige el modelo para tus ${qty} Reformers`}
      />

      <section className="py-20 px-8 md:px-24 bg-white/50 border-t border-[#2A2624]/10">
        <div className="max-w-[1800px] mx-auto">
          <h2 className="text-2xl md:text-3xl font-serif italic text-[#2A2624] mb-8">Sedes y Recursos para Estudios</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            <Link to="/packs/monterrey" className="p-6 rounded-xl border border-[#2A2624]/10 bg-white hover:border-[#2A2624] transition-all group">
              <h3 className="font-semibold text-[#2A2624] group-hover:text-[#EB4C42] mb-2">Pack para estudios en Monterrey</h3>
              <p className="text-xs text-[#5D5550] leading-relaxed">Entrega en San Pedro, Valle Oriente, Carretera Nacional y toda la ZMM.</p>
            </Link>
            <Link to="/blog/cama-de-pilates-guia-de-compra" className="p-6 rounded-xl border border-[#2A2624]/10 bg-white hover:border-[#2A2624] transition-all group">
              <h3 className="font-semibold text-[#2A2624] group-hover:text-[#EB4C42] mb-2">Guía de Compra de Camas de Pilates</h3>
              <p className="text-xs text-[#5D5550] leading-relaxed">Criterios técnicos, biomecánica y especificaciones para equipar estudios.</p>
            </Link>
            <Link to="/reformer-para-estudio" className="p-6 rounded-xl border border-[#2A2624]/10 bg-white hover:border-[#2A2624] transition-all group">
              <h3 className="font-semibold text-[#2A2624] group-hover:text-[#EB4C42] mb-2">Catálogo Reformer para Estudio</h3>
              <p className="text-xs text-[#5D5550] leading-relaxed">Modelos comerciales de roble, maple y aluminio con media torre o torre completa.</p>
            </Link>
          </div>
        </div>
      </section>
    </LuxuryLayout>
  );
};

export default StudioPack;
