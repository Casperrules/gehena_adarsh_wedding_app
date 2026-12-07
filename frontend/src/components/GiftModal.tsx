import React, { useEffect, useRef, useState } from 'react';
import type { GiftItem, GiftRecipient, UpiConfig } from '../types';
import { SoundFX } from '../utils/soundFx';

interface GiftModalProps {
  gift: GiftItem | null;
  recipient: GiftRecipient;
  upiConfig: UpiConfig;
  iconSvg: string;
  onClose: () => void;
  onPaymentConfirmed: (payload: {
    gift: GiftItem;
    recipient: GiftRecipient;
    amountInr: number;
    senderName: string;
    upiVpa: string;
  }) => void;
}

const PRESETS = [501, 1100, 2100, 5100, 11000];
const formatINR = (n: number) => '₹' + Number(n).toLocaleString('en-IN');

export const GiftModal: React.FC<GiftModalProps> = ({
  gift,
  recipient,
  upiConfig,
  iconSvg,
  onClose,
  onPaymentConfirmed
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const customInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedPreset, setSelectedPreset] = useState<number | 'custom'>(2100);
  const [customAmt, setCustomAmt] = useState('');
  const [blessing, setBlessing] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState<'amount' | 'upi'>('amount');
  const [upiUrl, setUpiUrl] = useState('#');
  const [copied, setCopied] = useState(false);
  const [returnedFromUpi, setReturnedFromUpi] = useState(false);
  const [foldingOut, setFoldingOut] = useState(false);

  const targetUpi = upiConfig[recipient] || upiConfig.combined;
  const activeAmount =
    selectedPreset === 'custom'
      ? Math.floor(Number(customAmt)) || 0
      : selectedPreset;

  // Open / close native <dialog> via showModal() (Modern Web Guidance)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (gift) {
      setSelectedPreset(gift.defaultAmt || 2100);
      setCustomAmt('');
      setBlessing('');
      setError('');
      setStep('amount');
      setCopied(false);
      setReturnedFromUpi(false);
      setFoldingOut(false);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [gift]);

  // Fallback light-dismiss for browsers lacking native dialog `closedby` (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = cardRef.current?.getBoundingClientRect();
      if (!r) return false;
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  // Pulse confirmation button when guest returns from UPI app
  useEffect(() => {
    if (step !== 'upi') return;
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        setReturnedFromUpi(true);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [step]);

  const handleSendUpi = () => {
    if (!gift) return;
    SoundFX.unlock();
    const amt = customAmt.trim() ? Math.floor(Number(customAmt)) : activeAmount;
    if (!amt || amt < 1 || !Number.isFinite(amt)) {
      setError('Please choose or enter a valid gift amount.');
      customInputRef.current?.focus();
      return;
    }
    if (amt > 500000) {
      setError('Please enter an amount up to ₹5,00,000.');
      customInputRef.current?.focus();
      return;
    }

    const sender = blessing.trim();
    const note = sender
      ? `Wedding Gift - ${gift.title} (${sender})`
      : `Wedding Gift - ${gift.title}`;
    const params = new URLSearchParams({
      pa: targetUpi.pa,
      pn: targetUpi.pn,
      am: String(amt),
      cu: 'INR',
      tn: note.slice(0, 60)
    });
    const url = `upi://pay?${params.toString()}`;
    setUpiUrl(url);
    setStep('upi');
    setReturnedFromUpi(false);

    // Open mobile UPI deep link
    const a = document.createElement('a');
    a.href = url;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleConfirmPaid = () => {
    if (!gift || foldingOut) return;
    SoundFX.unlock();
    SoundFX.paperFold();
    setFoldingOut(true);

    const amt = customAmt.trim() ? Math.floor(Number(customAmt)) : activeAmount;
    window.setTimeout(() => {
      dialogRef.current?.close();
      onPaymentConfirmed({
        gift,
        recipient,
        amountInr: amt,
        senderName: blessing.trim(),
        upiVpa: targetUpi.pa
      });
    }, 250);
  };

  const recipientLabel =
    recipient === 'gehena'
      ? 'For Gehena · Bride'
      : recipient === 'adarsh'
      ? 'For Adarsh · Groom'
      : 'For Gehena & Adarsh';

  return (
    <dialog
      ref={dialogRef}
      id="giftDialog"
      aria-labelledby="modalTitle"
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        if (!foldingOut) onClose();
      }}
    >
      <div ref={cardRef} className={`modal-card${foldingOut ? ' folding-out' : ''}`}>
        <button
          type="button"
          className="modal-close"
          aria-label="Close gift modal"
          onClick={() => dialogRef.current?.close()}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {gift && (
          <>
            <div className="modal-top">
              <span className="modal-recipient">{recipientLabel}</span>
              <div
                className="modal-icon-badge"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: iconSvg }}
              />
              <h1 className="modal-title" id="modalTitle">
                {gift.title}
              </h1>
              <p className="modal-subtitle">{gift.desc}</p>
            </div>

            {step === 'amount' ? (
              <div className="amount-stage">
                <span className="section-label">Choose a Shagun Amount</span>
                <div className="amount-grid" role="group" aria-label="Suggested gift amounts">
                  {PRESETS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      className="amt-pill"
                      aria-pressed={selectedPreset === amt}
                      onClick={() => {
                        SoundFX.unlock();
                        setError('');
                        setSelectedPreset(amt);
                        setCustomAmt('');
                      }}
                    >
                      {formatINR(amt)}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="amt-pill"
                    aria-pressed={selectedPreset === 'custom'}
                    onClick={() => {
                      SoundFX.unlock();
                      setError('');
                      setSelectedPreset('custom');
                      customInputRef.current?.focus();
                    }}
                  >
                    Custom
                  </button>
                </div>

                <div className="custom-input-wrap">
                  <span className="rupee-prefix" aria-hidden="true">₹</span>
                  <input
                    ref={customInputRef}
                    className="custom-amount"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={500000}
                    step={1}
                    placeholder="Or enter custom amount"
                    aria-label="Custom gift amount in rupees"
                    value={customAmt}
                    onChange={(e) => {
                      setError('');
                      setSelectedPreset('custom');
                      setCustomAmt(e.target.value);
                    }}
                  />
                </div>

                <input
                  className="blessing-input"
                  type="text"
                  maxLength={48}
                  placeholder="Your name or short blessing (optional)"
                  aria-label="Your name or short blessing"
                  value={blessing}
                  onChange={(e) => setBlessing(e.target.value)}
                />

                <p className="form-error" role="alert">{error}</p>

                <button
                  type="button"
                  className="primary-btn"
                  autoFocus
                  onClick={handleSendUpi}
                >
                  {activeAmount > 0
                    ? `Send ${formatINR(activeAmount)} via UPI`
                    : 'Enter Amount to Send'}
                </button>
              </div>
            ) : (
              <div className="upi-panel active">
                <div className="upi-summary-box">
                  <div className="upi-amount-big">{formatINR(activeAmount)}</div>
                  <div className="upi-vpa-row">
                    <span>{targetUpi.pa}</span>
                    <button
                      type="button"
                      className="copy-vpa-btn"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(targetUpi.pa);
                          setCopied(true);
                          window.setTimeout(() => setCopied(false), 1600);
                        } catch {
                          setCopied(false);
                        }
                      }}
                    >
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>

                <p className={`upi-hint${returnedFromUpi ? ' returned' : ''}`}>
                  {returnedFromUpi
                    ? 'Welcome back! Tap below once your payment is done to seal & send your envelope.'
                    : 'Opening your UPI app… Once your payment is complete, tap below to seal & send your shagun envelope!'}
                </p>

                <button
                  type="button"
                  className={`primary-btn confirm-paid-btn${returnedFromUpi ? ' pulse-ready' : ''}`}
                  onClick={handleConfirmPaid}
                >
                  Payment Done &mdash; Send Envelope ✨
                </button>

                <div className="upi-secondary-row">
                  <a className="text-link-btn" href={upiUrl}>
                    Re-open UPI App
                  </a>
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => setStep('amount')}
                  >
                    &#8592; Change Amount
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </dialog>
  );
};
