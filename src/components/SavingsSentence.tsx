import { useState } from 'react';

/** Compound interest as a sentence with blanks. Same math as the calculator. */

const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const SavingsSentence = () => {
  const [monthly, setMonthly] = useState('200');
  const [years, setYears] = useState('20');
  const [rate, setRate] = useState('7');

  const pmt = Math.max(0, parseFloat(monthly) || 0);
  const n = Math.round(Math.max(0, parseFloat(years) || 0) * 12);
  const r = Math.max(0, parseFloat(rate) || 0) / 100 / 12;
  const paidIn = pmt * n;
  const balance = r > 0 ? pmt * ((Math.pow(1 + r, n) - 1) / r) : paidIn;

  const blank = (label: string, value: string, set: (v: string) => void) => (
    <input
      type="number"
      inputMode="decimal"
      min="0"
      step="any"
      aria-label={label}
      value={value}
      onChange={(e) => set(e.target.value)}
      className="blank"
      style={{ width: `${Math.max(1, value.length) + 0.5}ch` }}
    />
  );

  return (
    <div className="max-w-[46rem]">
      <p className="text-[1.25rem] leading-[1.7] sm:text-[1.5rem]">
        Say you put away{' '}
        <span className="whitespace-nowrap">${blank('Dollars a month', monthly, setMonthly)}</span> a
        month for{' '}
        {blank('Years', years, setYears)} years and it earns{' '}
        <span className="whitespace-nowrap">{blank('Yearly return, percent', rate, setRate)}%</span> a
        year.{' '}
        <output className="fig">
          {balance > 1e15 ? (
            <>You'd have more money than there is.</>
          ) : (
            <>
              You'd end up with <strong>{money(balance)}</strong>. You put in {money(paidIn)} of
              that. The other {money(balance - paidIn)} is interest.
            </>
          )}
        </output>
      </p>
      <p className="mt-3 max-w-text text-[0.9375rem] text-quiet">
        The blue numbers are yours to change. 7% is a guess. US stocks have averaged
        somewhere around that after inflation, over very long stretches, with some
        terrible years along the way. Taxes and fees aren't counted.
      </p>
    </div>
  );
};

export default SavingsSentence;
