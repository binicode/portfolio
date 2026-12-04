'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { fieldControlClasses, fieldErrorClasses, fieldHintClasses, fieldLabelClasses } from './field-styles';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  error?: string;
  hint?: string;
}

/**
 * A password field with a show/hide button, the same shape as Input.
 *
 * The button is a toggle (aria-pressed) whose name stays "Show password",
 * so a screen reader hears "Show password, toggle button, pressed" while
 * the password is visible. Its name comes from its text, not aria-label,
 * so `getByLabel('Password')` still finds only the field.
 *
 * While visible the field turns off spell checking, autocorrect and
 * capitalisation, so the password isn't sent to a spelling service or
 * changed by the keyboard. It is hidden again whenever its form submits,
 * so password managers see a password field and nothing stays on screen.
 */
const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ label, error, hint, id, className = '', ...props }, ref) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, '-');
    const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
    const [visible, setVisible] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    useEffect(() => {
      const form = inputRef.current?.form;
      if (!form) return;
      const hide = () => setVisible(false);
      form.addEventListener('submit', hide);
      return () => form.removeEventListener('submit', hide);
    }, []);

    const Icon = visible ? EyeOff : Eye;

    return (
      <div>
        <label htmlFor={inputId} className={fieldLabelClasses}>
          {label}
        </label>
        <div className="relative mt-2">
          <input
            ref={inputRef}
            id={inputId}
            type={visible ? 'text' : 'password'}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="none"
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={`${fieldControlClasses} pr-12 ${className}`}
            {...props}
          />
          <button
            type="button"
            aria-controls={inputId}
            aria-pressed={visible}
            title={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible((v) => !v)}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-control text-muted-foreground transition-colors duration-150 hover:text-foreground active:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring"
          >
            <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
            <span className="sr-only">Show password</span>
          </button>
        </div>
        {error && (
          <p id={`${inputId}-error`} className={fieldErrorClasses}>
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={`${inputId}-hint`} className={fieldHintClasses}>
            {hint}
          </p>
        )}
      </div>
    );
  },
);

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;
