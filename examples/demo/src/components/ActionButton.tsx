import { useLayoutEffect, useRef } from 'react';
import type { ButtonHTMLAttributes, FC } from 'react';

type Variant = 'primary' | 'secondary';

const FONT_SIZE = 13;
const MIN_SCALE = 0.7;
const HORIZONTAL_PADDING = 24;

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

/** Labels stay on one line and shrink (down to 70%) when a grid cell is too narrow. */
const ActionButton: FC<ActionButtonProps> = ({
  variant = 'primary',
  className = '',
  children,
  ...props
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const label = labelRef.current;
    if (!button || !label) return;
    const fit = () => {
      label.style.fontSize = `${FONT_SIZE}px`;
      const available = button.clientWidth - HORIZONTAL_PADDING;
      const scale = Math.min(1, available / label.scrollWidth);
      if (scale < 1) label.style.fontSize = `${FONT_SIZE * Math.max(MIN_SCALE, scale)}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(button);
    return () => observer.disconnect();
  }, [children]);

  const variantClass = variant === 'secondary' ? 'action-btn secondary' : 'action-btn';
  return (
    <button ref={buttonRef} {...props} className={`${variantClass} ${className}`.trim()}>
      <span ref={labelRef} className="action-btn-label">
        {children}
      </span>
    </button>
  );
};

export default ActionButton;
