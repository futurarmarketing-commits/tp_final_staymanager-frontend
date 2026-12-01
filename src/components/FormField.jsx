// Agrupa label, input y mensaje de error para que todos los formularios se vean igual
export default function FormField({ label, htmlFor, error, hint, children }) {
  return (
    <div className="form-field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && !error && <small className="field-hint">{hint}</small>}
      {error && <small className="field-error">{error}</small>}
    </div>
  );
}
