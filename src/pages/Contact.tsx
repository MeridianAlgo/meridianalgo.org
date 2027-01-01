import { useEffect } from 'react';
import { useForm, ValidationError } from '@formspree/react';

const Contact = () => {
  const [state, handleSubmit] = useForm('xkgzwdoa');

  useEffect(() => {
    document.title = 'Contact | MeridianAlgo';
  }, []);

  if (state.succeeded) {
    return (
      <div className="page pb-16 pt-10 sm:pt-14">
        <h1>Got it, thanks</h1>
        <p className="mt-4 max-w-text">
          Your message is in our inbox and we usually answer within a day. If it's
          urgent, email{' '}
          <a href="mailto:meridianalgo@gmail.com" className="link">meridianalgo@gmail.com</a>.
        </p>
        <button type="button" onClick={() => window.location.reload()} className="btn mt-6">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <div className="page pb-16 pt-10 sm:pt-14">
      <h1>Contact</h1>
      <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <div className="max-w-text space-y-4">
          <p>
            Email <a href="mailto:meridianalgo@gmail.com" className="link">meridianalgo@gmail.com</a>{' '}
            or use the form. They go to the same inbox and we usually answer within a day.
          </p>
          <p>
            People mostly write to ask for a workshop at their school, to get material
            for a class, to sponsor an issue, or to join. Corrections are very welcome.
            If you found a bug in a calculator and you use GitHub,{' '}
            <a
              href="https://github.com/MeridianAlgo/meridianalgo.org/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="link"
            >
              open an issue
            </a>{' '}
            instead.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="max-w-[44rem] space-y-5">
          <div>
            <label htmlFor="name">Your name</label>
            <input id="name" type="text" name="name" required autoComplete="name" className="field mt-1" />
            <ValidationError prefix="Name" field="name" errors={state.errors} className="mt-1 text-cost" />
          </div>

          <div>
            <label htmlFor="email">Your email</label>
            <input id="email" type="email" name="email" required autoComplete="email" className="field mt-1" />
            <ValidationError prefix="Email" field="email" errors={state.errors} className="mt-1 text-cost" />
          </div>

          <div>
            <label htmlFor="interest">What it's about (optional)</label>
            <select id="interest" name="interest" className="field mt-1">
              <option value="">Choose one</option>
              <option value="financial-literacy">Workshops and programs</option>
              <option value="education">Classroom resources</option>
              <option value="opensource">Open source contribution</option>
              <option value="research">Research collaboration</option>
              <option value="partnership">Sponsorship or partnership</option>
              <option value="recruiting">Joining the team</option>
            </select>
          </div>

          <div>
            <label htmlFor="message">Message</label>
            <textarea id="message" name="message" required rows={7} className="field mt-1" />
            <ValidationError prefix="Message" field="message" errors={state.errors} className="mt-1 text-cost" />
          </div>

          {/* Errors that don't belong to one field, e.g. the network being down. */}
          <ValidationError errors={state.errors} className="text-cost" />

          <button type="submit" disabled={state.submitting} className="btn">
            {state.submitting ? 'Sending…' : 'Send message'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Contact;
