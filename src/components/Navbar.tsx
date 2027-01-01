import { Link, NavLink } from 'react-router-dom';

const NAV_LINKS = [
  { name: 'Calculators', to: '/tools' },
  { name: 'Newsletter', to: '/newsletters' },
  { name: 'Code', to: '/opensource' },
  { name: 'About', to: '/about' },
  { name: 'Contact', to: '/contact' },
];

const Navbar = () => (
  <header className="page flex flex-wrap items-center justify-between gap-x-10 gap-y-1 pt-5">
    <Link to="/" className="flex items-center gap-2.5 py-1 text-xl font-bold">
      <img src="/meridianalgo.png" alt="" className="h-8 w-8 rounded-full" />
      MeridianAlgo
    </Link>
    <nav className="-mx-1 flex flex-wrap text-[0.9375rem] sm:-mx-3 sm:text-[1.0625rem]" aria-label="Main">
      {NAV_LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            `px-1 py-2 sm:px-3 underline-offset-[5px] hover:underline ${isActive ? 'font-semibold underline decoration-2' : ''}`
          }
        >
          {link.name}
        </NavLink>
      ))}
    </nav>
  </header>
);

export default Navbar;
