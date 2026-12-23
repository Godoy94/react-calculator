import type { ReactNode } from 'react';

export type ButtonVariant = 'digit' | 'operator' | 'function' | 'memory' | 'equals';

interface CalculatorButtonProps {
  label: ReactNode;
  ariaLabel: string;
  onClick: () => void;
  variant?: ButtonVariant;
  active?: boolean;
  wide?: boolean;
  testId?: string;
}

export function CalculatorButton({
  label,
  ariaLabel,
  onClick,
  variant = 'digit',
  active = false,
  wide = false,
  testId,
}: CalculatorButtonProps) {
  const classes = [
    'calc-button',
    `calc-button--${variant}`,
    active ? 'calc-button--active' : '',
    wide ? 'calc-button--wide' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      aria-label={ariaLabel}
      aria-pressed={variant === 'operator' ? active : undefined}
      onClick={onClick}
      onMouseDown={(event) => event.preventDefault()}
      data-testid={testId}
    >
      {label}
    </button>
  );
}
