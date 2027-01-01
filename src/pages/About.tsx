import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const About = () => {
  useEffect(() => {
    document.title = 'About | MeridianAlgo';
  }, []);

  return (
    <div className="page pb-16 pt-10 sm:pt-14">
      <h1>About us</h1>
      <div className="mt-8 max-w-[84rem] gap-x-16 text-[1.125rem] lg:columns-2 [&>p]:mb-5 [&>p]:break-inside-avoid">
        <p>
          Nobody sat us down and explained compound interest, or what an APR really
          costs, or why you should take a 401(k) match if you're offered one. So we
          started writing it down.
        </p>
        <p>
          That was four years ago. MeridianAlgo is still run by students, now with around
          35 volunteers in four countries. We write a{' '}
          <Link to="/newsletters" className="link">newsletter</Link>, build{' '}
          <Link to="/tools" className="link">calculators</Link>, and sometimes run
          workshops in person. Mostly it's for people at the start of things: a first
          job, a first loan, a first paycheck that has to cover rent.
        </p>
        <p>
          We don't sell anything or take a commission on anything. The Hack Foundation
          is our fiscal sponsor, which means we operate under its 501(c)(3) status and
          it deals with the nonprofit paperwork.{' '}
          <Link to="/partnerships" className="link">A couple of companies</Link> help
          with printing and food.
        </p>
        <p>
          We're still learning this too. If something here is wrong or reads like it
          was written for a finance major, <Link to="/contact" className="link">tell
          us</Link> and we'll fix it. And if you'd like to write, teach or code with us,
          same address.
        </p>
      </div>
    </div>
  );
};

export default About;
