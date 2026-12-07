import React, { useState } from 'react';
import { submitRsvp } from '../api/client';

interface RsvpFormProps {
  inviteType: 'all' | 'reception';
  eventOptions?: string[];
  heading: string;
  lead: string;
}

export const RsvpForm: React.FC<RsvpFormProps> = ({
  inviteType,
  eventOptions,
  heading,
  lead
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [attending, setAttending] = useState('Joyfully accepts');
  const [guests, setGuests] = useState('1');
  const [selectedEvents, setSelectedEvents] = useState<string[]>(eventOptions || []);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const toggleEvent = (ev: string) => {
    setSelectedEvents((prev) =>
      prev.includes(ev) ? prev.filter((x) => x !== ev) : [...prev, ev]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    setSubmitting(true);
    try {
      const ok = await submitRsvp({
        name: name.trim(),
        phone: phone.trim(),
        attending,
        guests,
        events:
          inviteType === 'reception'
            ? 'Wedding Reception & Dinner'
            : selectedEvents.join(', ') || 'All Events',
        message: message.trim(),
        inviteType
      });
      if (!ok) {
        setError('Could not save your RSVP right now. Please try again.');
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setError('Connection error. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <section id="rsvp" className="inv-section rsvp-section">
      <p className="eyebrow">Kindly respond</p>
      <h2 className="inv-h2">{heading}</h2>
      <p className="lead">{lead}</p>

      <form className="rsvp-form" onSubmit={handleSubmit} noValidate>
        {submitted ? (
          <div className="thanks show">
            <h3>Thank you!</h3>
            <p>Your RSVP has been saved. We can&apos;t wait to celebrate with you!</p>
          </div>
        ) : (
          <>
            <div className="field">
              <label htmlFor={`rName-${inviteType}`}>Your Name</label>
              <input
                id={`rName-${inviteType}`}
                type="text"
                autoComplete="name"
                required
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor={`rPhone-${inviteType}`}>Phone</label>
              <input
                id={`rPhone-${inviteType}`}
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="+91"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <fieldset className="field">
              <legend>
                {inviteType === 'reception'
                  ? 'Will you attend the Reception?'
                  : 'Will you attend?'}
              </legend>
              <div className="choice-row">
                <label className="choice">
                  <input
                    type="radio"
                    name={`attending-${inviteType}`}
                    value="Joyfully accepts"
                    checked={attending === 'Joyfully accepts'}
                    onChange={(e) => setAttending(e.target.value)}
                  />
                  <span>Joyfully accept</span>
                </label>
                <label className="choice">
                  <input
                    type="radio"
                    name={`attending-${inviteType}`}
                    value="Regretfully declines"
                    checked={attending === 'Regretfully declines'}
                    onChange={(e) => setAttending(e.target.value)}
                  />
                  <span>Regretfully decline</span>
                </label>
              </div>
            </fieldset>

            <div className="field">
              <label htmlFor={`rGuests-${inviteType}`}>Number of guests</label>
              <select
                id={`rGuests-${inviteType}`}
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
              >
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
                <option value="6+">6+</option>
              </select>
            </div>

            {eventOptions && eventOptions.length > 0 && (
              <fieldset className="field">
                <legend>Events you&apos;ll attend</legend>
                <div className="choice-row">
                  {eventOptions.map((ev) => (
                    <label className="choice" key={ev}>
                      <input
                        type="checkbox"
                        checked={selectedEvents.includes(ev)}
                        onChange={() => toggleEvent(ev)}
                      />
                      <span>{ev}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="field">
              <label htmlFor={`rMsg-${inviteType}`}>Blessings for the couple</label>
              <textarea
                id={`rMsg-${inviteType}`}
                placeholder="Your wishes…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            {error && (
              <p className="form-error" role="alert" style={{ marginBottom: 8 }}>
                {error}
              </p>
            )}

            <button className="inv-btn" type="submit" disabled={submitting} style={{ width: '100%' }}>
              {submitting
                ? 'Saving RSVP…'
                : inviteType === 'reception'
                ? 'Send Reception RSVP'
                : 'Send RSVP'}
            </button>
          </>
        )}
      </form>
    </section>
  );
};
