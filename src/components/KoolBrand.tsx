export function KoolLogo({
  alt = 'KOOL IMPORTS',
  variant = 'color',
}: {
  alt?: string;
  variant?: 'color' | 'white';
}) {
  return (
    <img
      className="kool-logo"
      src={variant === 'white' ? '/brand/Logo-Kool-Marca-Blanco.png' : '/brand/Logo-Kool-Marca-Color.png'}
      width={1115}
      height={376}
      alt={alt}
    />
  );
}

export function KoolLogoMark() {
  return (
    <img
      className="kool-mark"
      src="/brand/Favicon-Kool.png"
      width={34}
      height={34}
      alt=""
    />
  );
}
