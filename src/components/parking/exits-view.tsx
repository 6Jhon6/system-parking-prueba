"use client"

import { useState } from "react"
import type { VehicleEntry } from "@/types/parking"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Search, LogOut, ChevronRight } from "lucide-react"
import { Input } from "@/components/ui/input"

interface ExitsViewProps {
  entries: VehicleEntry[]
  onSelectExit: (entry: VehicleEntry) => void
  calculatePayment: (timestamp: number, type: any) => any
}

export function ExitsView({ entries, onSelectExit, calculatePayment }: ExitsViewProps) {
  const [search, setSearch] = useState("")

  const filtered = entries.filter((e) => e.status === "active" && e.plate1.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 bg-card p-3 rounded-2xl shadow-sm border">
        <Search className="h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Placa para dar salida..."
          className="border-none shadow-none focus-visible:ring-0 p-0 h-8"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid gap-3">
        {filtered.map((entry) => {
          const payment = calculatePayment(entry.entryTimestamp, entry.type)
          return (
            <Card key={entry.id} className="border-none shadow-md rounded-2xl overflow-hidden group">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive">
                    <LogOut className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-black font-mono text-lg">{entry.plate1}</h3>
                    <p className="text-xs font-bold text-muted-foreground">{payment.timeString} transcurrido</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right mr-2">
                    <p className="text-[10px] font-black text-muted-foreground uppercase leading-none">Total</p>
                    <p className="text-lg font-black text-primary leading-tight">S/ {payment.total.toFixed(2)}</p>
                  </div>
                  <Button
                    size="icon"
                    className="h-10 w-10 rounded-xl shadow-lg shadow-primary/20"
                    onClick={() => onSelectExit(entry)}
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
