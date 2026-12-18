import { cn } from "@/lib/utils";

export type PeerCountryUi = {
  code: string;
  name: string;
  flag: string;
  listeningLine: string;
};

export function PeerCountryLine({
  country,
  className,
}: {
  country: PeerCountryUi | null | undefined;
  className?: string;
}) {
  if (!country) return null;
  return (
    <p
      className={cn(
        "text-xs text-muted-foreground",
        className,
      )}
    >
      <span className="mr-1" aria-hidden>
        {country.flag}
      </span>
      {country.listeningLine}
    </p>
  );
}