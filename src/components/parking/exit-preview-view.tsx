"use client"

import type { VehicleEntry } from "@/types/parking"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Timer, ReceiptText, ChevronLeft, Wallet, LogOut, Calendar, Clock, User } from "lucide-react"

interface ExitPreviewViewProps {
  entry: VehicleEntry
  payment: any
  onConfirm: (id: string) => void
  onBack: () => void
}

export function ExitPreviewView({
  entry,
  payment,
  onConfirm,
  onBack,
}: ExitPreviewViewProps) {
  return (
    <div className="space-y-4 pb-20 animate-in zoom-in-95 duration-300">
      {/* HEADER */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full bg-muted/50"
          onClick={onBack}
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-xl font-black">Previsualización de Salida</h2>
      </div>

      <Card className="overflow-hidden border-2 border-primary/20 rounded-3xl shadow-xl">
        {/* TOP BAR */}
        <div className="bg-primary p-4 text-primary-foreground flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ReceiptText className="h-5 w-5" />
            <span className="font-black uppercase text-sm tracking-tight">
              Resumen
            </span>
          </div>
          <span className="bg-white/20 px-4 py-1 rounded-full text-xs font-black">
            {entry.id}
          </span>
        </div>

        <CardContent className="p-6 space-y-6">
          {/* VEHICLE + DRIVER */}
          <div className="grid grid-cols-2 gap-4 border-b pb-4">
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-bold text-muted-foreground">
                Vehículo
              </p>
              <p className="font-black text-lg font-mono">{entry.plate1}</p>
              <span className="inline-block px-2 py-0.5 text-xs rounded bg-muted font-bold capitalize">
                {entry.type}
              </span>
            </div>

            <div className="space-y-1 text-right">
              <p className="text-[10px] uppercase font-bold text-muted-foreground">
                Conductor
              </p>
              <p className="font-bold">
                {entry.driver
                  ? `${entry.driver.name} ${entry.driver.lastname}`
                  : "No asignado"}
              </p>
              {entry.driver && (
                <p className="text-xs text-muted-foreground">
                  DNI: {entry.driver.dni}
                </p>
              )}
            </div>
          </div>

          {/* TIMES */}
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-dashed">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Fecha de Ingreso</span>
              </div>
              <span className="font-semibold">
                {entry.entryDate}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-dashed">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Hora de Ingreso</span>
              </div>
              <span className="font-semibold">
                {formatTimeAMPM(entry.entryTime)}
              </span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-dashed">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <LogOut className="h-4 w-4" />
                <span>Salida (Actual)</span>
              </div>
              <span className="font-semibold">
                {new Date().toLocaleTimeString("es-PE", {
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                })}
              </span>
            </div>

            <div className="flex justify-between items-center py-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Timer className="h-4 w-4" />
                <span>Tiempo Transcurrido</span>
              </div>
              <span className="font-black text-primary bg-primary/10 px-2 py-1 rounded">
                {payment.timeString}
              </span>
            </div>
          </div>

          {/* TOTAL */}
          <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 space-y-2">
            <div className="flex justify-between items-center pt-2">
              <div className="flex items-center gap-2 text-primary">
                <Wallet className="h-5 w-5" />
                <span className="text-lg font-black uppercase">
                  Total a Pagar
                </span>
              </div>
              <span className="text-3xl font-black text-primary">
                S/ {payment.total.toFixed(2)}
              </span>
            </div>
          </div>
        </CardContent>

        {/* FOOTER */}
        <div className="bg-muted/50 p-6 space-y-3">
          <Button
            className="w-full py-4 rounded-xl font-bold text-base bg-emerald-600 hover:bg-emerald-700 gap-2"
            onClick={() => onConfirm(entry.id)}
          >
            <LogOut className="h-5 w-5" />
            Confirmar Salida
          </Button>

          <Button
            variant="ghost"
            className="w-full h-10 rounded-lg font-bold text-muted-foreground"
            onClick={onBack}
          >
            Cancelar y volver
          </Button>
        </div>
      </Card>
    </div>
  );
}


function formatTimeAMPM(time?: string) {
  if (!time) return "-";

  // Si viene ISO (2025-12-08T20:33:07.937Z)
  if (time.includes("T")) {
    const date = new Date(time);
    return date.toLocaleTimeString("es-PE", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }

  // Si viene HH:mm
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute);

  return date.toLocaleTimeString("es-PE", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
