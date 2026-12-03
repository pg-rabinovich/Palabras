"use server"

import { revalidatePath } from "next/cache"
import { eq } from "drizzle-orm"

import { obtenerSesion } from "@/components/auth/acceso-nav"
import { obtenerBaseDatos } from "@/lib/db/conexion"
import { imagenesParticipacion, participaciones } from "@/lib/db/esquema"
import {
  bucketImagenesParticipacion,
  obtenerSupabaseAdmin,
} from "@/lib/supabase/admin"

type Estado = "borrador" | "publicada" | "rechazada"
const ESTADOS_VALIDOS: Estado[] = ["borrador", "publicada", "rechazada"]

async function esAdmin() {
  const sesion = await obtenerSesion()
  return sesion?.rol === "admin"
}

// Cambia el estado de una participacion (aprobar/rechazar/despublicar/restaurar).
export async function moverParticipacion(formData: FormData) {
  if (!(await esAdmin())) return

  const id = String(formData.get("id") ?? "")
  const estado = String(formData.get("estado") ?? "") as Estado

  if (!id || !ESTADOS_VALIDOS.includes(estado)) return

  const db = obtenerBaseDatos()
  await db
    .update(participaciones)
    .set({
      estado,
      publicadoEn: estado === "publicada" ? new Date() : null,
      actualizadoEn: new Date(),
    })
    .where(eq(participaciones.id, id))

  revalidatePath("/dashboard")
  revalidatePath("/obras-abiertas")
}

// Borra una participacion para siempre: primero sus archivos de imagen en
// Storage y despues la fila (las filas de imagenes caen en cascada).
export async function eliminarParticipacion(formData: FormData) {
  if (!(await esAdmin())) return

  const id = String(formData.get("id") ?? "")
  if (!id) return

  const db = obtenerBaseDatos()
  const imagenes = await db
    .select({ rutaArchivo: imagenesParticipacion.rutaArchivo })
    .from(imagenesParticipacion)
    .where(eq(imagenesParticipacion.participacionId, id))

  const rutas = imagenes
    .map((imagen) => imagen.rutaArchivo)
    .filter((ruta): ruta is string => Boolean(ruta))

  if (rutas.length > 0) {
    try {
      await obtenerSupabaseAdmin()
        .storage.from(bucketImagenesParticipacion)
        .remove(rutas)
    } catch {
      // Si Storage falla, igual borramos la pieza: un archivo huerfano no se
      // ve en ningun lado y se puede limpiar a mano desde Supabase.
    }
  }

  await db.delete(participaciones).where(eq(participaciones.id, id))

  revalidatePath("/dashboard")
  revalidatePath("/obras-abiertas")
}
