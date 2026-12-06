import { Link } from 'react-router-dom';
import Logo from './Logo';
import { FOOTER_COLUMNS } from '../../data/siteContent';

export default function SiteFooter() {
  return (
    <footer className="pt-9 pb-12 text-sm text-muted">
      <div className="wrap grid grid-cols-2 gap-5 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="col-span-2 md:col-span-1">
          <Logo className="mb-2.5 text-ink" />
          <p>
            Computer Science learning for Key Stage 3, GCSE and A Level — lessons, visualisers, code labs and exam
            practice in one place.
          </p>
        </div>
        {FOOTER_COLUMNS.map((col) => (
          <div key={col.heading}>
            <h5 className="mb-2.5 text-ink">{col.heading}</h5>
            {col.links.map(([label, href]) => (
              <Link key={label} to={href} className="block py-1 hover:text-ink">
                {label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="wrap mt-5 border-t border-line pt-4">© {new Date().getFullYear()} ByteShaw · byteshaw.com</div>
    </footer>
  );
}
