export function KoolLogo({ alt = 'KOOL IMPORTS' }: { alt?: string }) {
  return (
    <img
      className="kool-logo"
      src="/brand/Logo-Kool-Imports.svg"
      width={275}
      height={80}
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
