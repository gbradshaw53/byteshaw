import { Link } from 'react-router-dom';
import { useAppearance } from '../../theme/siteAppearanceStore';
import { useSchool } from '../../theme/schoolStore';

export default function Logo({ className = '' }: { className?: string }) {
  const { logoUrl } = useAppearance();
  const school = useSchool();
  const schoolLogo = school?.branding.logoUrl;
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {schoolLogo && <img src={schoolLogo} alt={school!.name} title={school!.name} className="h-[46px] w-[46px] shrink-0 rounded-[10px] object-contain" />}
      <Link to="/" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight" aria-label="ByteShaw home">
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
    </div>
  );
}
