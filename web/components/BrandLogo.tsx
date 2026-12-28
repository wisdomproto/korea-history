import Image from "next/image";

export default function BrandLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/wordmark.svg"
      alt="기출노트"
      width={1020}
      height={280}
      className={className}
      unoptimized
    />
  );
}
