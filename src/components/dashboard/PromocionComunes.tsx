import { useEffect, useState } from "react";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  calcularDescuentoPromocion,
  cantidadParaPromo,
  etiquetaCorta,
  type Promocion,
} from "@/api/PromocionesApi";
import { getImageUrl, formatBs } from "./VenderDetalles";

// Foto del producto sobre fondo blanco, sin recortarla. Si no carga, muestra un icono.
export function ImagenProducto({ imagen, nombre, className }: {
  imagen: string | null | undefined;
  nombre: string;
  className?: string;
}) {
  const [fallo, setFallo] = useState(false);
  useEffect(() => setFallo(false), [imagen]);
  const url = getImageUrl(imagen);

  return (
    <div className={cn("flex items-center justify-center overflow-hidden bg-white", className)}>
      {url && !fallo ? (
        <img src={url} alt={nombre} loading="lazy" draggable={false}
          className="h-full w-full object-contain" onError={() => setFallo(true)} />
      ) : (
        <Package className="h-1/3 w-1/3 text-[#4C5A2E]/30" aria-label={`${nombre} sin imagen`} />
      )}
    </div>
  );
}

type DatosPromo = Pick<Promocion, "tipo" | "lleva" | "paga" | "valor" | "cantidad_minima">;

export function EtiquetaPromo({ promo, className }: { promo: DatosPromo; className?: string }) {
  return (
    <span className={cn(
      "inline-block whitespace-nowrap rounded-md bg-[#D4AF37] px-2 py-0.5 text-sm font-bold tabular-nums text-[#2F381F]",
      className,
    )}>
      {etiquetaCorta(promo)}
    </span>
  );
}

// Lo que paga el cliente por la cantidad que activa la promo, junto al precio normal.
export function PrecioPromo({ promo, precio, className }: {
  promo: DatosPromo;
  precio: number;
  className?: string;
}) {
  const cantidad = cantidadParaPromo(promo);
  const antes = precio * cantidad;
  const ahora = antes - calcularDescuentoPromocion(promo, precio, cantidad);
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-1.5 tabular-nums", className)}>
      <span className="font-bold text-[#4C5A2E]">Bs {formatBs(ahora)}</span>
      <span className="text-[0.75em] text-muted-foreground line-through">Bs {formatBs(antes)}</span>
      <span className="text-[0.75em] text-muted-foreground">
        {cantidad === 1 ? "por unidad" : `por ${cantidad} unid.`}
      </span>
    </p>
  );
}
