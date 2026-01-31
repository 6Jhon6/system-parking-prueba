"use client"

import { useState } from "react"
import type { VehicleEntry } from "@/types/parking"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Car, Truck, Clock, User, ChevronRight, Search } from "lucide-react"
import { Input } from "@/components/ui/input"

interface EntriesViewProps {
  entries: VehicleEntry[]
  onSelectEntry: (entry: VehicleEntry) => void
}

export function EntriesView({ entries, onSelectEntry }: EntriesViewProps) {
  const [search, setSearch] = useState("")

  const filtered = entries.filter(
    (e) =>
      e.plate1.toLowerCase().includes(search.toLowerCase()) ||
      e.driver?.name.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 bg-card p-3 rounded-2xl shadow-sm border">
        <Search className="h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Buscar por placa o conductor..."
          className="border-none shadow-none focus-visible:ring-0 p-0 h-8"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid gap-3">
        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-3xl border-2 border-dashed">
            <Car className="h-12 w-12 mx-auto mb-4 text-muted-foreground/40" />
            <p className="text-muted-foreground font-medium">No se encontraron vehículos</p>
          </div>
        ) : (
          filtered.map((entry) => (
            <Card
              key={entry.id}
              className="hover:border-primary border-gray-300 shadow-md hover:shadow-lg transition-all cursor-pointer rounded-2xl overflow-hidden"
              onClick={() => onSelectEntry(entry)}
            >
              <CardContent className="p-0">
                <div className="flex items-stretch h-32">
                  <div className="w-24 bg-primary/10 flex flex-col items-center justify-center border-r border-primary/5">
                    {entry.type === "auto" ? (
                      <Car className="h-8 w-8 text-primary" />
                    ) : (
                      <Truck className="h-8 w-8 text-primary" />
                    )}
                    <span className="text-[10px] font-black uppercase mt-2 text-primary/60 tracking-widest">
                      {entry.type}
                    </span>
                  </div>
                  <div className="flex-1 p-4 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-black font-mono tracking-tighter">{entry.plate1}</h3>
                        <p className="text-xs text-muted-foreground font-bold flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {entry.driver?.name} {entry.driver?.lastname}
                        </p>
                      </div>
                      <Badge className="rounded-full bg-emerald-500/10 text-emerald-600 border-none">Activo</Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.3 w-3" />
                        {entry.entryTime}
                      </span>
                      <ChevronRight className="h-5 w-5 text-primary/30" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
