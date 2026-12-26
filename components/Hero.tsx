import Image from "next/image";
import { Collection } from "@/models";
import { Button } from "@/components/Button";

interface HeroProps {
  collection: Collection;
}

export function Hero({ collection }: HeroProps) {
  return (
    <section className="relative w-full overflow-hidden">
      <div className="relative h-[60vh] min-h-[500px]">
        <Image
          src={collection.bannerImage}
          alt={collection.name}
          fill
          sizes="100vw"
          className="object-cover -z-10"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/40" />
      </div>

      <div className="absolute bottom-8 lg:bottom-16 left-8 lg:left-16 max-w-md">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-light text-vantage-light tracking-tight mb-4">
          {collection.name}
        </h2>
        <p className="text-lg text-vantage-light/90 mb-6">
          {collection.description}
        </p>
        <Button variant="primary" size="lg">
          Explore Collection
        </Button>
      </div>
    </section>
  );
}