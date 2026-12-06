export default function FormField({
  id,
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  icon: Icon,
  error,
  trailing,
  autoComplete,
}) {
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label} <span>*</span></label>
      <div className={`auth-input-wrapper ${error ? "auth-input-error" : ""}`}>
        {Icon && <Icon size={19} aria-hidden="true" />}
        <input
          id={id}
          className="form-control"
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {trailing}
      </div>
      {error && <p id={`${id}-error`} className="auth-field-error" role="alert">{error}</p>}
    </div>
  );
}
