import { useId, useRef, useState } from 'react'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { cn } from '../../utils/format'

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  optional,
  className,
  children,
}) {
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={htmlFor} className="field-label">
          {label}
          {optional && <span className="ml-1 font-normal text-slate-400">(opsional)</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="field-error" aria-live="polite">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : (
        hint && <p className="field-hint mt-1.5 text-[13px] leading-relaxed text-slate-600">{hint}</p>
      )}
    </div>
  )
}

export function Input({
  label,
  error,
  hint,
  required,
  optional,
  icon: Icon,
  rightAdornment,
  className,
  wrapperClassName,
  id,
  inputRef,
  ...props
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  return (
    <Field
      label={label}
      htmlFor={inputId}
      error={error}
      hint={hint}
      required={required}
      optional={optional}
      className={wrapperClassName}
    >
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        )}
        <input
          ref={inputRef}
          id={inputId}
          className={cn(
            'field-input',
            Icon && 'pl-10',
            rightAdornment && 'pr-12',
            error && 'border-red-700 focus:border-red-700 focus:ring-red-100',
            className,
          )}
          aria-invalid={Boolean(error)}
          {...props}
        />
        {rightAdornment && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-1">
            {rightAdornment}
          </div>
        )}
      </div>
    </Field>
  )
}

export function PasswordInput({
  label = 'Password',
  error,
  hint,
  required,
  icon: Icon,
  className,
  wrapperClassName,
  id,
  ...props
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  const inputRef = useRef(null)
  const [visible, setVisible] = useState(false)

  const toggleVisibility = () => {
    const input = inputRef.current
    const start = input?.selectionStart
    const end = input?.selectionEnd
    const wasFocused = document.activeElement === input
    setVisible((current) => !current)
    requestAnimationFrame(() => {
      if (!input || !wasFocused) return
      input.focus({ preventScroll: true })
      if (start != null && end != null) input.setSelectionRange(start, end)
    })
  }

  return (
    <Input
      inputRef={inputRef}
      id={inputId}
      label={label}
      error={error}
      hint={hint}
      required={required}
      icon={Icon}
      type={visible ? 'text' : 'password'}
      aria-controls={inputId}
      className={className}
      wrapperClassName={wrapperClassName}
      rightAdornment={
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={toggleVisibility}
          aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
          title={visible ? 'Sembunyikan password' : 'Tampilkan password'}
          aria-pressed={visible}
          aria-controls={inputId}
          className="flex h-12 w-12 items-center justify-center rounded-md text-slate-600 transition-colors hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      }
      {...props}
    />
  )
}

export function Select({
  label,
  error,
  hint,
  required,
  options = [],
  placeholder,
  className,
  wrapperClassName,
  id,
  children,
  ...props
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  return (
    <Field
      label={label}
      htmlFor={inputId}
      error={error}
      hint={hint}
      required={required}
      className={wrapperClassName}
    >
      <select
        id={inputId}
        className={cn(
          'field-input appearance-none bg-[length:16px] bg-[right_0.9rem_center] bg-no-repeat pr-10',
          error && 'border-red-700 focus:border-red-700 focus:ring-red-100',
          className,
        )}
        aria-invalid={Boolean(error)}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        {children}
      </select>
    </Field>
  )
}

export function Textarea({
  label,
  error,
  hint,
  required,
  optional,
  className,
  wrapperClassName,
  id,
  rows = 4,
  ...props
}) {
  const generatedId = useId()
  const inputId = id || generatedId
  return (
    <Field
      label={label}
      htmlFor={inputId}
      error={error}
      hint={hint}
      required={required}
      optional={optional}
      className={wrapperClassName}
    >
      <textarea
        id={inputId}
        rows={rows}
        className={cn(
          'field-input resize-y',
          error && 'border-red-700 focus:border-red-700 focus:ring-red-100',
          className,
        )}
        aria-invalid={Boolean(error)}
        {...props}
      />
    </Field>
  )
}

export function Checkbox({ label, description, className, id, ...props }) {
  const generatedId = useId()
  const inputId = id || generatedId
  return (
    <label
      htmlFor={inputId}
      className={cn(
        'flex cursor-pointer items-start gap-3 rounded-md border border-slate-200 bg-white p-3 transition hover:border-brand-200 hover:bg-brand-50/40',
        className,
      )}
    >
      <input
        id={inputId}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        {...props}
      />
      <span className="min-w-0">
        <span className="block text-sm font-medium text-slate-800">{label}</span>
        {description && (
          <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
            {description}
          </span>
        )}
      </span>
    </label>
  )
}
