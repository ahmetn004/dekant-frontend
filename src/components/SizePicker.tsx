import { useId } from 'react';
import type { ProductVariant } from '../types/perfume';
import { formatPrice, sizeLabel } from '../lib/format';

interface SizePickerProps {
  variants: ProductVariant[];
  value: ProductVariant | null;
  onChange: (v: ProductVariant) => void;
  disabled?: boolean;
  name: string;
  showPrice?: boolean;
  compact?: boolean;
}

/** Izbor veličine kao radio grupa: tastatura (strelice) radi nativno. */
export function SizePicker({ variants, value, onChange, disabled, name, showPrice, compact }: SizePickerProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const group = `${name}-${uid}`;
  return (
    <fieldset className={`size-picker ${compact ? 'compact' : ''}`} disabled={disabled}>
      <legend className="sr-only">Veličina</legend>
      {variants.map((v) => {
        const id = `${group}-${v._id ?? v.volumeMl}`;
        const checked = value ? (value._id ?? value.label) === (v._id ?? v.label) : false;
        return (
          <label key={id} className={`size-option ${checked ? 'checked' : ''}`} htmlFor={id}>
            <input
              id={id}
              type="radio"
              name={group}
              checked={checked}
              onChange={() => onChange(v)}
            />
            <span className="size-name">{compact && v.type === 'original' ? 'Bočica' : sizeLabel(v)}</span>
            {showPrice && <span className="size-price">{formatPrice(v.price)}</span>}
          </label>
        );
      })}
    </fieldset>
  );
}
