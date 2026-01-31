"use client";

import { useState } from "react";
import { type VehicleType, VEHICLE_RATES } from "@/types/parking";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Car, Truck, FileText } from "lucide-react";

interface RegistrationViewProps {
  onRegister: (data: any) => void;
  onCancel: () => void;
}

export function RegistrationView({
  onRegister,
  onCancel,
}: RegistrationViewProps) {
  type Ownership = "particular" | "shon" | "abonado";

  const [formData, setFormData] = useState<{
    plate1: string;
    plate2: string;
    ownership: Ownership;
    type: VehicleType;
    vehicleImage: string;
  }>({
    plate1: "",
    plate2: "",
    ownership: "particular",
    type: "auto",
    vehicleImage: "",
  });

  const currentRates = VEHICLE_RATES[formData.type];

  const handleSubmit = () => {
    onRegister({
      ...formData,
      driver: undefined,
      images: [],
    });
  };

  return (
    <div className="space-y-4 pb-10 max-w-lg mx-auto">
      <h2 className="text-2xl font-black">Registrar Vehículo</h2>

      <Card className="border-none shadow-xl bg-card rounded-3xl overflow-hidden">
        <CardContent className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase text-muted-foreground">
                  Placa Principal
                </Label>
                <Input
                  className="font-mono text-lg uppercase h-12 border-2"
                  placeholder="ABC-123"
                  value={formData.plate1}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      plate1: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase text-muted-foreground">
                  Placa 2 (Opc)
                </Label>
                <Input
                  className="font-mono text-lg uppercase h-12"
                  placeholder="XYZ-987"
                  value={formData.plate2}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      plate2: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-muted-foreground">
                Propiedad del Vehículo
              </Label>

              <Select
                value={formData.ownership}
                onValueChange={(v: Ownership) =>
                  setFormData({ ...formData, ownership: v })
                }
              >
                <SelectTrigger className="h-12 border-2 rounded-xl">
                  <SelectValue placeholder="Selecciona la propiedad" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="particular">Particular</SelectItem>
                  <SelectItem value="shon">Empresa SHON</SelectItem>
                  <SelectItem value="abonado">Abonado (Mensual)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase text-muted-foreground">
                Tipo de Vehículo
              </Label>
              <Select
                value={formData.type}
                onValueChange={(v: VehicleType) =>
                  setFormData({ ...formData, type: v })
                }
              >
                <SelectTrigger className="h-12 border-2 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto / Camioneta</SelectItem>
                  <SelectItem value="camion">Camión</SelectItem>
                  <SelectItem value="trailer">Tráiler / Pesado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="bg-primary/5 rounded-2xl p-4 flex justify-between items-center border border-primary/10">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-primary uppercase leading-none">
                  Tarifas por tipo
                </p>
                <div className="flex gap-4 text-sm font-black">
                  <span className="flex flex-col">
                    <span className="text-[9px] text-muted-foreground font-bold leading-none">
                      HORA
                    </span>
                    S/ {currentRates.hour.toFixed(2)}
                  </span>
                  <span className="flex flex-col">
                    <span className="text-[9px] text-muted-foreground font-bold leading-none">
                      DÍA
                    </span>
                    S/ {currentRates.day.toFixed(2)}
                  </span>
                </div>
              </div>
              {formData.type === "auto" ? (
                <Car className="text-primary/40 h-8 w-8" />
              ) : (
                <Truck className="text-primary/40 h-8 w-8" />
              )}
            </div>
          </div>

          <Button
            className="w-full py-6 text-lg font-bold"
            onClick={handleSubmit}
            disabled={!formData.plate1}
          >
            Confirmar Ingreso
            <FileText className="ml-2 h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            className="w-full text-muted-foreground font-bold"
            onClick={onCancel}
          >
            Cancelar
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
