import { encode } from 'uqr';

interface InviteQrProps {
  link: string;
  label: string;
}

export function InviteQr({ link, label }: InviteQrProps) {
  const { size, data } = encode(link, { border: 0 });
  const modules = data
    .flatMap((row, y) => row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : '')))
    .join('');

  return (
    <svg className="invite-qr" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <path d={modules} />
    </svg>
  );
}
