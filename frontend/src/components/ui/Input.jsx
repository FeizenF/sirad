import { useId } from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '../../utils/format'

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  className,
  children,
}) {
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={htmlFor} className="field-label">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="field-error">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  )
}

export function Input({
  label,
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
  return (
    <Field
      label={label}
      htmlFor={inputId}
      error={error}
      hint={hint}
      required={required}
      className={wrapperClassName}
    >
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        )}
        <input
          id={inputId}
          className={cn(
            'field-input',
            Icon && 'pl-10',
            error && 'border-red-300 focus:border-red-500 focus:ring-red-100',
            className,
          )}
          aria-invalid={Boolean(error)}
          {...props}
        />
      </div>
    </Field>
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
          error && 'border-red-300 focus:border-red-500 focus:ring-red-100',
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
      className={wrapperClassName}
    >
      <textarea
        id={inputId}
        rows={rows}
        className={cn(
          'field-input resize-y',
          error && 'border-red-300 focus:border-red-500 focus:ring-red-100',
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
        'flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-brand-200 hover:bg-brand-50/40',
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
