import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import jukeboxLogo from '../assets/images/jukebox.png';
import costcoLogo from '../assets/images/Costco.png';
import hackFoundationLogo from '../assets/images/HackClub.png';

const PARTNERS = [
  {
    name: 'The Hack Foundation',
    logo: hackFoundationLogo,
    url: 'https://the.hackfoundation.org/',
    detail:
      "Our fiscal sponsor. We run under their 501(c)(3) status and they handle the nonprofit paperwork, so donations to us are tax-deductible and none of us has to do the filing.",
  },
  {
    name: 'Jukebox Print',
    logo: jukeboxLogo,
    url: 'https://www.jukeboxprint.com/',
    detail: 'Prints our workshop handouts and stickers at a rate we can afford.',
  },
  {
    name: 'Costco',
    logo: costcoLogo,
    url: 'https://www.costco.com/',
    detail: 'Food for in-person sessions. More people show up when there is food.',
  },
];

const Partnerships = () => {
  useEffect(() => {
    document.title = 'Who helps us | MeridianAlgo';
  }, []);

  return (
    <div className="page pb-16 pt-10 sm:pt-14">
      <h1>Who helps us</h1>
      <ul className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
        {PARTNERS.map((partner) => (
          <li key={partner.name}>
            <img src={partner.logo} alt="" className="h-16 w-36 object-contain object-left" />
            <div className="mt-4 max-w-text">
              <h2>
                <a href={partner.url} target="_blank" rel="noopener noreferrer" className="link">
                  {partner.name}
                </a>
              </h2>
              <p className="mt-1">{partner.detail}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="row mt-14">
        <h2>Sponsoring us</h2>
        <p className="max-w-text">
          You can sponsor a newsletter issue, a workshop or a whole semester. We'll
          credit you by name on this page and in whatever you paid for, and say what
          the money went to. Our readers are students.{' '}
          <Link to="/contact" className="link">Send us a message</Link> or email{' '}
          <a href="mailto:meridianalgo@gmail.com" className="link">meridianalgo@gmail.com</a>.
        </p>
      </div>
    </div>
  );
};

export default Partnerships;
