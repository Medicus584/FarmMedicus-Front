import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Las columnas TIMESTAMP (sin zona) de la base ya guardan la hora de Bolivia.
 * El backend las serializa con "Z" como si fueran UTC, y new Date() les restaría 4 horas.
 * Esta función toma la fecha y hora tal cual vienen en el texto, sin convertir zonas.
 */
export function parseFechaBD(input: string | Date): Date {
  if (input instanceof Date) return input
  const m = input.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/)
  if (!m) return new Date(input)
  const [, y, mo, d, h = "0", mi = "0", s = "0"] = m
  return new Date(+y, +mo - 1, +d, +h, +mi, +s)
}
