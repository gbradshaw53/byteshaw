import { Link } from 'react-router-dom';
import { useAppearance } from '../../theme/siteAppearanceStore';

export default function Logo({ className = '' }: { className?: string }) {
  const { logoUrl } = useAppearance();
  return (
    <Link to="/" className={`flex items-center gap-2.5 text-xl font-extrabold tracking-tight ${className}`} aria-label="ByteShaw home">
      {logoUrl ? (
        <img src={logoUrl} alt="" className="h-[42px] w-[42px] rounded-[10px] object-contain" />
      ) : (
        <span className="grid h-[42px] w-[42px] place-items-center rounded-[10px] bg-navy font-mono text-[17px] text-white dark:bg-amber dark:text-[#111]">
          &lt;/&gt;
        </span>
      )}
      <span>
        Byte<em className="text-teal not-italic">Shaw</em>
      </span>
    </Link>
  );
}
