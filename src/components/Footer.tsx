import { Link } from 'react-router-dom';

const LINKEDIN =
  'https://www.linkedin.com/search/results/all/?fetchDeterministicClustersOnly=true&heroEntityKey=urn%3Ali%3Aorganization%3A107717373&keywords=meridianalgo&origin=RICH_QUERY_SUGGESTION&position=0&searchId=78e6a6ae-9729-449e-8747-3931ace9b150&sid=M2v&spellCorrectionEnabled=false';

const ext = { target: '_blank', rel: 'noopener noreferrer', className: 'link' };

const Footer = () => (
  <footer className="page pb-12 pt-6 text-[0.9375rem]">
    <p className="max-w-text">
      MeridianAlgo is fiscally sponsored by{' '}
      <a href="https://the.hackfoundation.org/" {...ext}>The Hack Foundation</a>, a 501(c)(3)
      nonprofit. Email{' '}
      <a href="mailto:meridianalgo@gmail.com" className="link">meridianalgo@gmail.com</a>, or find
      us on <a href="https://github.com/MeridianAlgo" {...ext}>GitHub</a> and{' '}
      <a href={LINKEDIN} {...ext}>LinkedIn</a>. Here's{' '}
      <Link to="/partnerships" className="link">who helps us</Link>, our{' '}
      <a href="/legal/Privacy Policy for MeridianAlgo.pdf" {...ext}>privacy policy</a> and{' '}
      <a href="/legal/Terms of Service for MeridianAlgo.pdf" {...ext}>terms</a>, and{' '}
      <a href="https://github.com/MeridianAlgo/meridianalgo.org/blob/main/CHANGELOG.md" {...ext}>
        what's changed on this site
      </a>
      .
    </p>
  </footer>
);

export default Footer;
