import { useState } from 'react';
import FormField from './FormField.jsx';
import Alert from './Alert.jsx';
import { countNights, formatPrice, todayInputDate } from '../utils/format.js';

function validate(values, capacity) {
  const errors = {};
  const today = todayInputDate();

  if (!values.checkIn) {
    errors.checkIn = 'Elegí la fecha de entrada';
  } else if (values.checkIn < today) {
    errors.checkIn = 'La fecha de entrada no puede ser anterior a hoy';
  }

  if (!values.checkOut) {
    errors.checkOut = 'Elegí la fecha de salida';
  } else if (values.checkIn && values.checkOut <= values.checkIn) {
    errors.checkOut = 'La salida tiene que ser posterior a la entrada';
  }

  const guests = Number(values.guests);
  if (!Number.isInteger(guests) || guests < 1) {
    errors.guests = 'Ingresá al menos 1 huésped';
  } else if (guests > capacity) {
    errors.guests = `Esta propiedad admite hasta ${capacity} huéspedes`;
  }

  return errors;
}

// Se usa tanto para crear una reserva (detalle de propiedad) como para editarla
export default function ReservationForm({ property, initialValues, submitText, onSubmit }) {
  const [values, setValues] = useState(initialValues || { checkIn: '', checkOut: '', guests: 1 });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const nights = values.checkIn && values.checkOut > values.checkIn
    ? countNights(values.checkIn, values.checkOut)
    : 0;

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: '' });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validate(values, property.capacity);
    setErrors(validationErrors);
    setSubmitError('');

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ ...values, guests: Number(values.guests) });
    } catch (error) {
      setSubmitError(error.message);
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <Alert>{submitError}</Alert>

      <div className="form-row">
        <FormField label="Entrada" htmlFor="checkIn" error={errors.checkIn}>
          <input
            id="checkIn"
            name="checkIn"
            type="date"
            min={todayInputDate()}
            value={values.checkIn}
            onChange={handleChange}
          />
        </FormField>

        <FormField label="Salida" htmlFor="checkOut" error={errors.checkOut}>
          <input
            id="checkOut"
            name="checkOut"
            type="date"
            min={values.checkIn || todayInputDate()}
            value={values.checkOut}
            onChange={handleChange}
          />
        </FormField>
      </div>

      <FormField label="Huéspedes" htmlFor="guests" error={errors.guests}>
        <input
          id="guests"
          name="guests"
          type="number"
          min="1"
          max={property.capacity}
          value={values.guests}
          onChange={handleChange}
        />
      </FormField>

      <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
        {submitting ? 'Guardando...' : submitText}
      </button>

      {nights > 0 && (
        <div className="price-breakdown">
          <p>
            <span>
              {formatPrice(property.pricePerNight)} x {nights} {nights === 1 ? 'noche' : 'noches'}
            </span>
            <span>{formatPrice(nights * property.pricePerNight)}</span>
          </p>
          <p className="price-total">
            <span>Total</span>
            <span>{formatPrice(nights * property.pricePerNight)}</span>
          </p>
        </div>
      )}
    </form>
  );
}
