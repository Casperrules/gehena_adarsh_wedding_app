import React, { useState } from 'react';
import { submitRsvp } from '../api/client';
import type { InviteType } from '../types';

interface RsvpFormProps {
  inviteType: InviteType;
  eventOptions?: string[];
  heading: string;
  subHeading?: string;
  lead: string;
  subLead?: string;
  hindiPrimary?: boolean;
  compact?: boolean;
}

export const RsvpForm: React.FC<RsvpFormProps> = ({
  inviteType,
  eventOptions,
  heading,
  subHeading,
  lead,
  subLead,
  hindiPrimary = false,
  compact = false
}) => {
  const isReceptionOnly = inviteType === 'reception' || inviteType === 'reception_rewa';
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [attending, setAttending] = useState('Joyfully accepts');
  const [guests, setGuests] = useState('1');
  const [selectedEvents, setSelectedEvents] = useState<string[]>(eventOptions || []);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<number | null>(null);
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
      setError(hindiPrimary ? 'कृपया अपना नाम दर्ज करें / Please enter your name.' : 'Please enter your name.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitRsvp({
        name: name.trim(),
        phone: phone.trim(),
        attending,
        guests,
        events:
          inviteType === 'reception'
            ? 'Bengaluru Reception (9 Feb · 7:00–10:00 PM)'
            : inviteType === 'reception_rewa'
            ? 'Rewa Reception (13 Feb · 12:00–4:00 PM)'
            : selectedEvents.join(', ') || 'All Events',
        message: message.trim(),
        inviteType
      });
      if (!res.ok) {
        setError(
          res.error ||
            (hindiPrimary
              ? 'अभी सहेजा नहीं जा सका, कृपया पुनः प्रयास करें / Could not save right now.'
              : 'Could not save your RSVP right now. Please try again.')
        );
        setSubmitting(false);
        return;
      }
      setSubmittedId(res.id ?? 1);
      setSubmitting(false);
    } catch {
      setError(
        hindiPrimary
          ? 'कनेक्शन त्रुटि, कृपया पुनः प्रयास करें / Connection error.'
          : 'Connection error. Please try again.'
      );
      setSubmitting(false);
    }
  };

  return (
    <section id="rsvp" className={compact ? 'rsvp-compact-wrap' : 'inv-section rsvp-section'}>
      {!compact && (
        <p className={`eyebrow${hindiPrimary ? ' hi-text' : ''}`}>
          {hindiPrimary ? 'कृपया उत्तर दें · Kindly Respond' : 'Kindly respond'}
        </p>
      )}
      <h2 className={compact ? `rsvp-compact-title${hindiPrimary ? ' hi-heading' : ''}` : `inv-h2${hindiPrimary ? ' hi-heading' : ''}`}>
        {heading}
      </h2>
      {subHeading && <p className="en-sub-label">{subHeading}</p>}
      <p className={compact ? `rsvp-compact-lead${hindiPrimary ? ' hi-text' : ''}` : `lead${hindiPrimary ? ' hi-text' : ''}`}>
        {lead}
      </p>
      {subLead && <p className="en-sub-copy">{subLead}</p>}

      <form className="rsvp-form" onSubmit={handleSubmit} noValidate>
        {submittedId !== null ? (
          <div className="thanks show">
            <h3 className={hindiPrimary ? 'hi-text' : undefined}>
              {hindiPrimary ? 'हार्दिक धन्यवाद!' : 'Thank you!'}
            </h3>
            <p className={hindiPrimary ? 'hi-text' : undefined}>
              {hindiPrimary
                ? `${name.trim()} जी, आपकी उपस्थिति (${guests} अतिथि) सफलतापूर्वक सहेज ली गई है। हम आपके स्वागत के लिए उत्सुक हैं!`
                : `Thank you, ${name.trim()}! Your RSVP (${guests} guest${guests === '1' ? '' : 's'}) has been saved. We can't wait to celebrate with you!`}
            </p>
            {hindiPrimary && (
              <p className="en-sub-copy" style={{ marginTop: 6 }}>
                Your RSVP ({guests} guest{guests === '1' ? '' : 's'}) has been saved!
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="field">
              <label htmlFor={`rName-${inviteType}`}>
                {hindiPrimary ? 'आपका नाम · Your Name' : 'Your Name'}
              </label>
              <input
                id={`rName-${inviteType}`}
                type="text"
                autoComplete="name"
                required
                placeholder={hindiPrimary ? 'पूरा नाम / Full name' : 'Full name'}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor={`rPhone-${inviteType}`}>
                {hindiPrimary ? 'फ़ोन नंबर · Phone' : 'Phone'}
              </label>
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
                {hindiPrimary
                  ? isReceptionOnly
                    ? 'क्या आप स्वागत समारोह में पधारेंगे? · Will you attend?'
                    : 'क्या आप पधारेंगे? · Will you attend?'
                  : isReceptionOnly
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
                  <span>{hindiPrimary ? 'सहर्ष पधारेंगे · Joyfully accept' : 'Joyfully accept'}</span>
                </label>
                <label className="choice">
                  <input
                    type="radio"
                    name={`attending-${inviteType}`}
                    value="Regretfully declines"
                    checked={attending === 'Regretfully declines'}
                    onChange={(e) => setAttending(e.target.value)}
                  />
                  <span>{hindiPrimary ? 'असमर्थ · Regretfully decline' : 'Regretfully decline'}</span>
                </label>
              </div>
            </fieldset>

            <div className="field">
              <label htmlFor={`rGuests-${inviteType}`}>
                {hindiPrimary ? 'अतिथियों की संख्या · Number of guests' : 'Number of guests'}
              </label>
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
                <legend>
                  {hindiPrimary
                    ? 'किन कार्यक्रमों में शामिल होंगे · Events you’ll attend'
                    : "Events you'll attend"}
                </legend>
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
              <label htmlFor={`rMsg-${inviteType}`}>
                {hindiPrimary
                  ? 'वर-वधू के लिए आशीर्वाद · Blessings for the couple'
                  : 'Blessings for the couple'}
              </label>
              <textarea
                id={`rMsg-${inviteType}`}
                placeholder={hindiPrimary ? 'अपनी शुभकामनाएँ लिखें / Your wishes…' : 'Your wishes…'}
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
                ? hindiPrimary
                  ? 'सहेजा जा रहा है… · Saving…'
                  : 'Saving RSVP…'
                : hindiPrimary
                ? 'उत्तर भेजें · Send RSVP'
                : isReceptionOnly
                ? 'Send Reception RSVP'
                : 'Send RSVP'}
            </button>
          </>
        )}
      </form>
    </section>
  );
};
