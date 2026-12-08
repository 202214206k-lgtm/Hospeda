interface BaseProps {
  className?: string;
}

interface DisplayProps extends BaseProps {
  /** Average or rating from 0 to 5. */
  value: number;
  onChange?: undefined;
}

interface InputProps extends BaseProps {
  /** Selected rating (1 to 5) or null when nothing is selected. */
  value: number | null;
  onChange: (rating: number) => void;
}

export type StarRatingProps = DisplayProps | InputProps;

const STARS = [1, 2, 3, 4, 5] as const;

function Star({ filled }: { filled: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined text-[20px] ${
        filled ? 'icon-filled text-coral' : 'text-light-outline-variant'
      }`}
    >
      star
    </span>
  );
}

/**
 * Read-only stars when `onChange` is missing; a 1 to 5 selector otherwise.
 */
export function StarRating(props: StarRatingProps) {
  const { className = '' } = props;

  if (props.onChange === undefined) {
    const rounded = Math.round(props.value);
    return (
      <span
        role="img"
        aria-label={`Calificación: ${props.value.toFixed(1)} de 5`}
        className={`inline-flex items-center ${className}`}
      >
        {STARS.map((n) => (
          <Star key={n} filled={n <= rounded} />
        ))}
      </span>
    );
  }

  const { value, onChange } = props;
  return (
    <div
      role="group"
      aria-label="Calificación"
      className={`inline-flex items-center ${className}`}
    >
      {STARS.map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${n} de 5 estrellas`}
          aria-pressed={value === n}
          onClick={() => onChange(n)}
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span
            aria-hidden="true"
            className={`material-symbols-outlined text-[32px] ${
              value !== null && n <= value
                ? 'icon-filled text-coral'
                : 'text-light-outline-variant'
            }`}
          >
            star
          </span>
        </button>
      ))}
    </div>
  );
}
