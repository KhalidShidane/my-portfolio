import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleAlert, CircleCheck, LoaderCircle, Send } from 'lucide-react';
import { Button, FormField } from '@/components/common';
import { profile } from '@/data/portfolioData';
import { portfolioApi } from '@/services/portfolioApi';
import { contactRules, hasValue, validate } from '@/utils';

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' };
const FIELD_ORDER = ['name', 'email', 'subject', 'message'];

/**
 * Contact form connected to POST /api/contact.
 * Success is shown ONLY after the server confirms the message was stored.
 */
export default function ContactForm() {
  const formRef = useRef(null);
  const statusHeadingRef = useRef(null);
  const inFlight = useRef(false); // hard guard against double submits
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [submitError, setSubmitError] = useState('');

  const submitting = status === 'submitting';

  // The form unmounts on success — move focus to the confirmation.
  useEffect(() => {
    if (status === 'success') statusHeadingRef.current?.focus();
  }, [status]);

  const focusFirstInvalid = (fieldErrors) => {
    const first = FIELD_ORDER.find((field) => fieldErrors[field]);
    if (first) formRef.current?.elements[first]?.focus();
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((errs) => ({ ...errs, [name]: contactRules[name](value) }));
  };

  const onBlur = (e) => {
    const { name, value } = e.target;
    if (value && contactRules[name]) {
      setErrors((errs) => ({ ...errs, [name]: contactRules[name](value) }));
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (inFlight.current) return;

    const clientErrors = validate(values, contactRules);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) {
      focusFirstInvalid(clientErrors);
      return;
    }

    inFlight.current = true;
    setStatus('submitting');
    setSubmitError('');
    try {
      const result = await portfolioApi.sendContactMessage(values);
      if (!result?.id) throw new Error('Unexpected response from the server.');
      setStatus('success');
    } catch (err) {
      if (err.code === 'VALIDATION_ERROR' && err.details) {
        const serverErrors = Object.fromEntries(
          Object.entries(err.details).filter(([field]) => FIELD_ORDER.includes(field)),
        );
        setErrors(serverErrors);
        focusFirstInvalid(serverErrors);
      }
      setSubmitError(err.message || 'Your message could not be sent. Please try again.');
      setStatus('error');
    } finally {
      inFlight.current = false;
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setErrors({});
    setSubmitError('');
    setStatus('idle');
  };

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange,
    onBlur,
    required: true,
  });

  const mailto = hasValue(profile.email) ? `mailto:${profile.email}` : null;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === 'success' ? (
        <motion.div
          key="success"
          role="status"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          className="flex min-h-[28rem] flex-col items-center justify-center text-center"
        >
          <span className="grid size-16 place-items-center rounded-full bg-cyan/10 text-cyan ring-1 ring-cyan/30">
            <CircleCheck aria-hidden="true" className="size-8" />
          </span>
          <h3
            ref={statusHeadingRef}
            tabIndex={-1}
            className="mt-6 text-2xl font-semibold outline-none"
          >
            Message sent
          </h3>
          <p className="mt-3 max-w-sm text-sm text-muted">
            Thank you — your message has been received.
          </p>
          <Button variant="secondary" onClick={reset} className="mt-8">
            Send another message
          </Button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          ref={formRef}
          noValidate
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          aria-label="Contact form"
          aria-busy={submitting}
        >
          <fieldset disabled={submitting} className="grid gap-5 sm:grid-cols-2">
            <legend className="sr-only">Your message</legend>
            <FormField
              label="Name"
              autoComplete="name"
              placeholder="Your name"
              {...field('name')}
            />
            <FormField
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...field('email')}
            />
            <FormField
              label="Subject"
              placeholder="What would you like to discuss?"
              className="sm:col-span-2"
              {...field('subject')}
            />
            <FormField
              label="Message"
              as="textarea"
              rows={6}
              placeholder="Tell me a little about your project or idea…"
              className="sm:col-span-2"
              {...field('message')}
            />

            {/* Honeypot: invisible to people, tempting to bots. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor="contact-website">Leave this field empty</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={onChange}
              />
            </div>
          </fieldset>

          {status === 'error' && submitError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200"
            >
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <p>
                {submitError}
                {mailto && (
                  <>
                    {' '}
                    You can also{' '}
                    <a href={mailto} className="underline hover:text-white">
                      email me directly
                    </a>
                    .
                  </>
                )}
              </p>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Button
              type="submit"
              size="lg"
              icon={submitting ? LoaderCircle : Send}
              disabled={submitting}
              className={submitting ? '[&_svg]:animate-spin' : undefined}
            >
              {submitting ? 'Sending…' : 'Send message'}
            </Button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
