"use client"

import { Trash2 } from "lucide-react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

import { eliminarParticipacion } from "./acciones"

// Borrado definitivo de una pieza, con confirmacion (AlertDialog de shadcn).
export function BotonEliminar({ id, titulo }: { id: string; titulo: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={`Eliminar "${titulo}"`}
          title="Eliminar para siempre"
          className="size-10 shrink-0 rounded-full border border-border-strong p-0 text-muted-foreground hover:border-destructive/50 hover:bg-transparent hover:text-destructive-foreground"
        >
          <Trash2 className="size-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="gap-5 rounded-2xl border border-border bg-popover p-6 text-popover-foreground shadow-flotante ring-0 sm:max-w-md">
        <AlertDialogHeader className="gap-1.5 text-left">
          <AlertDialogTitle className="font-serif text-2xl font-normal text-foreground">
            ¿Eliminar esta pieza?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm leading-relaxed text-muted-foreground">
            Se borra para siempre «{titulo}», con sus imágenes. No se puede
            deshacer. Si solo querés sacarla de Obras abiertas, usá Despublicar
            o Rechazar.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row justify-end gap-2">
          <AlertDialogCancel className="h-10 rounded-full border border-border-strong bg-transparent px-5 font-mono text-[0.66rem] tracking-[0.16em] text-foreground uppercase hover:border-lime-text/60 hover:bg-transparent">
            Cancelar
          </AlertDialogCancel>
          <form action={eliminarParticipacion}>
            <input type="hidden" name="id" value={id} />
            {/* Boton de envio comun (no AlertDialogAction): el dialogo se cierra
                solo cuando la pieza desaparece del panel. */}
            <Button
              type="submit"
              className="h-10 gap-2 rounded-full border border-destructive-foreground/60 bg-destructive/15 px-5 font-mono text-[0.66rem] tracking-[0.16em] text-destructive-foreground uppercase hover:bg-destructive/25"
            >
              <Trash2 className="size-4" />
              Eliminar
            </Button>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
