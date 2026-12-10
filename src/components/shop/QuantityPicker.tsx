import { useEffect, useId, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { QUICK_QUANTITIES, VOLUME_TIERS, calculateBundlePrice, nextTier, tierFor } from '@/lib/shop/bundles';
import { formatMXN } from '@/lib/shop/catalog';

interface QuantityPickerProps {
  basePrice: number | string;
  currency?: string;
  quantity: number;
  onChange: (quantity: number) => void;
  max: number;
}

const discountTiers = VOLUME_TIERS.filter((t) => t.discountPercentage > 0).reverse();

// Quick picks for the common pack sizes, plus − / + and a typed number for anything else.
export function QuantityPicker({ basePrice, currency = 'MXN', quantity, onChange, max }: QuantityPickerProps) {
  const inputId = useId();
  const [typed, setTyped] = useState(String(quantity));
  useEffect(() => setTyped(String(quantity)), [quantity]);

  const set = (value: number) => onChange(Math.min(max, Math.max(1, Math.round(value) || 1)));
  const commitTyped = () => set(Number(typed));

  const calc = calculateBundlePrice(basePrice, quantity);
  const tier = tierFor(quantity);
  const next = nextTier(quantity);
  const nextUnitPrice = next ? calculateBundlePrice(basePrice, next.tier.min).discountedUnitPrice : 0;

  return (
    <div className="space-y-4 rounded-2xl border border-[#2A2624]/10 bg-[#F8F7F5] p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={inputId} className="text-xs font-bold uppercase tracking-[0.2em] text-[#2A2624]">
          ¿Cuántos necesitas?
        </label>
        <span className="text-[11px] text-[#5D5550]">
          {discountTiers.map((t) => `${t.min}+ −${t.discountPercentage}%`).join(' · ')}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2" role="group" aria-label="Cantidades frecuentes">
        {QUICK_QUANTITIES.map((q) => {
          const selected = q === quantity;
          const off = tierFor(q).discountPercentage;
          return (
            <button
              key={q}
              type="button"
              onClick={() => set(q)}
              aria-pressed={selected}
              className={`flex flex-col items-center justify-center rounded-xl border py-2.5 transition-all ${
                selected
                  ? 'border-[#2A2624] bg-[#2A2624] text-[#EAE8E4] shadow-md'
                  : 'border-[#2A2624]/15 bg-white text-[#2A2624] hover:border-[#2A2624]/40'
              }`}
            >
              <span className="font-serif text-xl italic leading-none">{q}</span>
              <span className={`mt-1 text-[10px] font-semibold ${selected ? 'text-amber-200' : off ? 'text-emerald-700' : 'text-[#5D5550]/70'}`}>
                {off ? `−${off}%` : q === 1 ? 'unidad' : 'unidades'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex items-center rounded-full border border-[#2A2624]/15 bg-white">
          <button
            type="button"
            onClick={() => set(quantity - 1)}
            disabled={quantity <= 1}
            className="flex h-12 w-12 items-center justify-center rounded-full text-[#2A2624] transition-colors hover:bg-[#2A2624]/5 disabled:opacity-30"
            aria-label="Quitar una unidad"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            id={inputId}
            type="text"
            inputMode="numeric"
            translate="no"
            value={typed}
            onChange={(e) => setTyped(e.target.value.replace(/\D/g, '').slice(0, 3))}
            onBlur={commitTyped}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitTyped();
              }
            }}
            className="notranslate w-12 bg-transparent text-center text-lg font-bold text-[#2A2624] outline-none"
            aria-label="Cantidad"
          />
          <button
            type="button"
            onClick={() => set(quantity + 1)}
            disabled={quantity >= max}
            className="flex h-12 w-12 items-center justify-center rounded-full text-[#2A2624] transition-colors hover:bg-[#2A2624]/5 disabled:opacity-30"
            aria-label="Agregar una unidad"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div translate="no" className="notranslate text-right" aria-live="polite">
          <div className="text-lg font-bold text-[#2A2624]">
            ${formatMXN(calc.discountedTotalPrice)} <span className="text-xs font-normal text-[#5D5550]">{currency}</span>
          </div>
          <div className="text-[11px] text-[#5D5550]">
            ${formatMXN(calc.discountedUnitPrice)} c/u
            {tier.discountPercentage > 0 && (
              <span className="ml-1 font-semibold text-emerald-700">· {tier.label} −{tier.discountPercentage}%</span>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs text-[#5D5550]">
        {next ? (
          <>
            Agrega <strong className="text-[#2A2624]">{next.unitsAway}</strong> más y cada uno baja a{' '}
            <strong translate="no" className="notranslate text-emerald-700">${formatMXN(nextUnitPrice)}</strong> (−{next.tier.discountPercentage}%).
          </>
        ) : quantity >= max ? (
          <>¿Más de {max}? Escríbenos y armamos tu proyecto.</>
        ) : (
          <>Tienes el mejor precio por volumen: −{tier.discountPercentage}% en cada unidad.</>
        )}
      </p>
    </div>
  );
}

export default QuantityPicker;
