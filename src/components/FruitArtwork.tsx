import { useEffect, useState } from "react";
import type { FruitItem } from "../data/fruits";
import { Fruit3DSvg } from "./Fruit3DSvg";

interface FruitArtworkProps {
  fruit: FruitItem;
  className?: string;
  priority?: boolean;
}

export function FruitArtwork({
  fruit,
  className = "",
  priority = false,
}: FruitArtworkProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [fruit.imageUrl]);

  if (!fruit.imageUrl || failed) {
    return <Fruit3DSvg fruit={fruit} className={className} />;
  }

  return (
    <img
      src={fruit.imageUrl}
      alt={`Paparan 3D buah ${fruit.spokenName}`}
      referrerPolicy="no-referrer"
      draggable={false}
      loading={priority ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      className={`select-none rounded-2xl object-contain ${className}`}
    />
  );
}
