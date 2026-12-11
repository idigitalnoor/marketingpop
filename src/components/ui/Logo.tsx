const base = import.meta.env.BASE_URL;

/** Official MarketingPop wordmark (navy + pink with brush swash). */
export function Logo({ className = 'h-7' }: { className?: string }) {
  return <img src={`${base}brand/logo-wordmark.webp`} alt="MarketingPop" className={`w-auto select-none ${className}`} draggable={false} width={1000} height={191} />;
}

/** Stacked "MP" monogram with wordmark. */
export function LogoMark({ className = 'h-40' }: { className?: string }) {
  return <img src={`${base}brand/logo-mark.webp`} alt="MarketingPop" className={`w-auto select-none ${className}`} draggable={false} width={776} height={736} />;
}
