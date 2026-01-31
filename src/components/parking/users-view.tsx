"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

import { ArrowLeft, User, Car } from "lucide-react";

interface UsersViewProps {
  onBack: () => void;
}

export function UsersView({ onBack }: UsersViewProps) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      {/* HEADER */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-xl font-black">Registro de Usuarios</h2>
      </div>

      {/* TABS */}
      <Tabs defaultValue="drivers" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-muted rounded-xl p-1">
          <TabsTrigger
            value="drivers"
            className="
      rounded-lg
      data-[state=active]:bg-primary
      data-[state=active]:text-primary-foreground
      data-[state=active]:shadow
      transition
"
          >
            Conductores
          </TabsTrigger>

          <TabsTrigger
            value="vehicles"
            className="
      rounded-lg
      data-[state=active]:bg-primary
      data-[state=active]:text-primary-foreground
      data-[state=active]:shadow
      transition
    "
          >
            Vehículos
          </TabsTrigger>
        </TabsList>

        {/* CONDUCTORES */}
        <TabsContent value="drivers" className="space-y-3 mt-4">
          <DriverCard
            name="Carlos Ramírez"
            dni="74859632"
            phone="987 654 321"
          />

          <DriverCard name="Ana Torres" dni="70123456" phone="956 321 874" />
        </TabsContent>

        {/* VEHÍCULOS */}
        <TabsContent value="vehicles" className="space-y-3 mt-4">
          <VehicleCard plate="ABC-123" brand="Toyota" model="Corolla" />

          <VehicleCard plate="MNO-789" brand="Hyundai" model="Accent" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* =========================
   CONDUCTOR CARD
========================= */
function DriverCard({
  name,
  dni,
  phone,
}: {
  name: string;
  dni: string;
  phone: string;
}) {
  return (
    <Card className="hover:border-primary transition-colors">
      <CardContent className="p-4 flex items-center gap-4">
        <div className="h-11 w-11 rounded-full bg-primary/10 text-primary flex items-center justify-center">
          <User className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <p className="font-bold leading-tight">{name}</p>
          <p className="text-xs text-muted-foreground">
            DNI: {dni} · Tel: {phone}
          </p>
        </div>

        <Badge variant="secondary" className="font-black text-xs">
          ACTIVO
        </Badge>
      </CardContent>
    </Card>
  );
}

/* =========================
   VEHÍCULO CARD
========================= */
function VehicleCard({
  plate,
  brand,
  model,
}: {
  plate: string;
  brand: string;
  model: string;
}) {
  return (
    <Card className="hover:border-primary transition-colors">
      <CardContent className="p-4 flex items-center gap-4">
        <div className="h-11 w-11 rounded-full bg-muted text-muted-foreground flex items-center justify-center">
          <Car className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <p className="font-bold leading-tight">{plate}</p>
          <p className="text-xs text-muted-foreground capitalize">
            {brand} · {model}
          </p>
        </div>

        <Badge className="font-black text-xs">REGISTRADO</Badge>
      </CardContent>
    </Card>
  );
}
