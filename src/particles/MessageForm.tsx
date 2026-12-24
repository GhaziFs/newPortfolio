import { useRef, useState, type FormEvent } from 'react';
import { content } from '../content';
import { bidi } from '../lib/bidi';
import { sendMessage } from '../lib/sendMessage';

const { write, form } = content.contact;
type Field = 'name' | 'email' | 'message';
type Errors = Partial<Record<Field, string>>;

const FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function check(values: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (!values.name) errors.name = form.errors.name;
  if (!values.email) errors.email = form.errors.email;
  else if (!FORMAT.test(values.email)) errors.email = form.errors.emailFormat;
  if (!values.message) errors.message = form.errors.message;
  return errors;
}

/** A short message. Sending itself is lib/sendMessage.ts, which is not connected to a service yet. */
export default function MessageForm() {
  const [status, setStatus] = useState<'writing' | 'sending' | 'sent' | 'failed'>('writing');
  const [errors, setErrors] = useState<Errors>({});
  const answer = useRef<HTMLParagraphElement>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending') return;
    const target = e.currentTarget;
    const data = new FormData(target);
    const get = (key: string) => String(data.get(key) ?? '').trim();
    const values = { name: get('name'), email: get('email'), message: get('message') };
    const found = check(values);
    setErrors(found);
    const wrong = (['name', 'email', 'message'] as const).find((key) => found[key]);
    if (wrong) return (target.elements.namedItem(wrong) as HTMLElement).focus();
    setStatus('sending');
    try {
      await sendMessage({ ...values, trap: get('website') });
      setStatus('sent');
      requestAnimationFrame(() => answer.current?.focus());
    } catch {
      setStatus('failed');
    }
  }

  if (status === 'sent') {
    return (
      <div className="form sent">
        <p ref={answer} tabIndex={-1} role="status"><b>{bidi(form.sent)}</b></p>
        <button type="button" className="button" onClick={() => setStatus('writing')}>{bidi(form.again)}</button>
      </div>
    );
  }

  const field = (key: Field, label: string) => ({
    label: (
      <label htmlFor={`m-${key}`}>
        {bidi(label)} {errors[key] && <span id={`m-${key}-error`} className="error">{bidi(errors[key])}</span>}
      </label>
    ),
    input: {
      id: `m-${key}`, name: key, required: true,
      'aria-invalid': !!errors[key], 'aria-describedby': errors[key] ? `m-${key}-error` : undefined,
      onChange: () => errors[key] && setErrors({ ...errors, [key]: undefined }),
    },
  });
  const name = field('name', form.name);
  const email = field('email', form.email);
  const message = field('message', form.message);

  return (
    <form className="form" onSubmit={submit} noValidate>
      <h3>{bidi(write.title)}</h3>
      <div>{name.label}<input {...name.input} type="text" autoComplete="name" /></div>
      <div>{email.label}<input {...email.input} type="email" autoComplete="email" dir="ltr" /></div>
      <div className="whole">{message.label}<textarea {...message.input} rows={3} /></div>
      <div className="trap" aria-hidden="true">
        <label htmlFor="m-website">{form.trap}</label>
        <input id="m-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="whole send">
        <button type="submit" className="button" aria-disabled={status === 'sending' || undefined}>
          {bidi(status === 'sending' ? form.sending : form.send)}
        </button>
        {status === 'failed' && <p role="alert" className="error">{bidi(form.errors.failed)}</p>}
      </div>
    </form>
  );
}
