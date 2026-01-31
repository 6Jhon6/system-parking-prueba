"use client"

import type React from "react"

import { useState, useMemo } from "react"
import {
  Plus,
  List,
  ArrowLeft,
  Car,
  User,
  CheckCircle2,
  LogOut,
  Search,
  QrCode,
  BarChart3,
  Camera,
  ImagePlus,
  Receipt,
  Clock,
  DollarSign,
  Wallet,
  X,
  Maximize2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "./../ui/card"
import { Input } from "./../ui/input"
import { Label } from "./../ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./../ui/select"
import { RadioGroup, RadioGroupItem } from "./../ui/radio-group"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./../ui/tabs"
import { Badge } from "./../ui/badge"
import { cn } from "../../lib/utils"
import { Dialog, DialogContent, DialogHeader } from "./../ui/dialog" // Updated import

type Driver = {
  dni: string
  name: string
  lastname: string
  phone: string
  dniFront?: string
  dniBack?: string
}

type VehicleType = "camion" | "auto" | "trailer"

const VEHICLE_RATES: Record<VehicleType, { day: number; hour: number }> = {
  auto: { day: 15, hour: 10 },
  camion: { day: 25, hour: 15 },
  trailer: { day: 40, hour: 25 },
}

type VehicleEntry = {
  id: string
  plate1: string
  plate2: string
  ownership: "particular" | "shon"
  type: VehicleType
  entryTime: string
  entryDate: string
  entryTimestamp: number // For calculations
  exitTime?: string
  exitTimestamp?: number
  driver?: Driver
  vehicleImage?: string
  images: string[]
  status: "active" | "exited"
  totalToPay?: number
}

export default function ParkingSystem() {
  const [view, setView] = useState<
    "home" | "register" | "ticket" | "list" | "details" | "assign-driver" | "exits" | "stats" | "exit-preview"
  >("home")
  const [entries, setEntries] = useState<VehicleEntry[]>([])
  const [currentEntry, setCurrentEntry] = useState<VehicleEntry | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  // Form states
  const [plate1, setPlate1] = useState("")
  const [plate2, setPlate2] = useState("")
  const [ownership, setOwnership] = useState<"particular" | "shon">("particular")
  const [vehicleType, setVehicleType] = useState<VehicleType>("auto")

  // Driver form states
  const [dni, setDni] = useState("")
  const [name, setName] = useState("")
  const [lastname, setLastname] = useState("")
  const [phone, setPhone] = useState("")
  const [dniFront, setDniFront] = useState("")
  const [dniBack, setDniBack] = useState("")

  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    const now = new Date()
    const newEntry: VehicleEntry = {
      id: `PK-${Math.floor(1000 + Math.random() * 9000)}`, // Updated ID format
      plate1,
      plate2,
      ownership,
      type: vehicleType,
      entryDate: now.toLocaleDateString(),
      entryTime: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      entryTimestamp: now.getTime(),
      status: "active",
      images: [],
    }
    setEntries([newEntry, ...entries])
    setCurrentEntry(newEntry)
    setView("ticket")

    // Reset form
    setPlate1("")
    setPlate2("")
  }

  const handleAddImageToEntry = () => {
    if (!currentEntry) return
    const imageUrl = prompt("Ingrese la URL de la imagen (Máximo 10 imágenes):")
    if (imageUrl) {
      if (currentEntry.images.length >= 10) {
        alert("Ya has alcanzado el límite de 10 imágenes para este vehículo.")
        return
      }
      const updatedEntries = entries.map((e) =>
        e.id === currentEntry.id ? { ...e, images: [...e.images, imageUrl] } : e,
      )
      setEntries(updatedEntries)
      setCurrentEntry({ ...currentEntry, images: [...currentEntry.images, imageUrl] })
    }
  }

  const handleAssignDriver = (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentEntry) return

    const updatedEntries = entries.map((entry) => {
      if (entry.id === currentEntry.id) {
        return {
          ...entry,
          driver: { dni, name, lastname, phone, dniFront, dniBack },
        }
      }
      return entry
    })

    setEntries(updatedEntries)
    const updatedEntry = updatedEntries.find((e) => e.id === currentEntry.id) || null
    setCurrentEntry(updatedEntry)
    setView("details")

    // Reset driver form
    setDni("")
    setName("")
    setLastname("")
    setPhone("")
    setDniFront("")
    setDniBack("")
  }

  const calculatePayment = (entryTimestamp: number, type: VehicleType) => {
    const now = new Date().getTime()
    const diffMs = now - entryTimestamp
    const diffHours = Math.ceil(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)
    const remainingHours = diffHours % 24

    const rates = VEHICLE_RATES[type]
    let total = 0

    if (diffDays > 0) {
      total += diffDays * rates.day
      if (remainingHours > 0) {
        total += rates.hour
      }
    } else {
      total = rates.hour
    }

    return {
      total,
      timeString: diffDays > 0 ? `${diffDays}d ${remainingHours}h` : `${diffHours}h`,
    }
  }

  const handleExitClick = (entry: VehicleEntry) => {
    setCurrentEntry(entry)
    setView("exit-preview")
  }

  const handleConfirmExit = () => {
    if (!currentEntry) return
    const now = new Date()
    const { total } = calculatePayment(currentEntry.entryTimestamp, currentEntry.type)

    setEntries(
      entries.map((entry) => {
        if (entry.id === currentEntry.id) {
          return {
            ...entry,
            status: "exited",
            exitTime: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            exitTimestamp: now.getTime(),
            totalToPay: total,
          }
        }
        return entry
      }),
    )
    setView("exits")
  }

  const handleAddVehicleImage = () => {
    const url = prompt("Ingrese el link de la imagen del vehículo:")
    if (url && currentEntry) {
      const updatedEntries = entries.map((e) => (e.id === currentEntry.id ? { ...e, vehicleImage: url } : e))
      setEntries(updatedEntries)
      setCurrentEntry({ ...currentEntry, vehicleImage: url })
    }
  }

  const filteredEntries = entries.filter(
    (e) =>
      e.plate1.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.plate2.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const activeEntries = useMemo(() => entries.filter((e) => e.status === "active"), [entries])
  const exitedEntries = useMemo(() => entries.filter((e) => e.status === "exited"), [entries])

  const totalRevenue = exitedEntries.reduce((acc, curr) => acc + (curr.totalToPay || 0), 0)

  const stats = {
    total: entries.length,
    active: activeEntries.length,
    exited: exitedEntries.length,
    revenue: totalRevenue,
    capacity: 50,
    occupancy: Math.round((activeEntries.length / 50) * 100),
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div
            className="flex items-center gap-2 font-bold text-xl tracking-tight cursor-pointer"
            onClick={() => setView("home")}
          >
            <div className="bg-primary p-1.5 rounded-lg">
              <Car className="h-5 w-5 text-primary-foreground" />
            </div>
            <span>
              Parking<span className="text-primary">System</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setView("stats")}>
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
            </Button>
            <Button variant="outline" size="icon" className="md:hidden bg-transparent">
              <User className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container max-w-lg mx-auto p-4 space-y-6">
        {/* VIEW: HOME */}
        {view === "home" && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-2 py-4">
              <h1 className="text-3xl font-extrabold tracking-tight">Bienvenido</h1>
              <p className="text-muted-foreground">Panel de control de estacionamiento</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="bg-primary text-primary-foreground overflow-hidden">
                <CardContent className="p-6 relative">
                  <div className="relative z-10">
                    <p className="text-primary-foreground/70 text-sm font-medium uppercase tracking-wider">
                      Vehículos Ingresados
                    </p>
                    <div className="flex items-end gap-2 mt-1">
                      <span className="text-4xl font-black">{stats.active}</span>
                      <span className="text-primary-foreground/70 mb-1 text-sm">de {stats.capacity} espacios</span>
                    </div>
                  </div>
                  <Car className="absolute -right-6 -bottom-6 h-32 w-32 opacity-10 rotate-12" />
                </CardContent>
              </Card>

              <Card className="bg-emerald-600 text-white overflow-hidden" onClick={() => setView("stats")}>
                <CardContent className="p-6 relative cursor-pointer">
                  <div className="relative z-10">
                    <p className="text-white/70 text-sm font-medium uppercase tracking-wider">Cajero (Recaudación)</p>
                    <div className="flex items-end gap-2 mt-1">
                      <span className="text-4xl font-black">S/ {stats.revenue.toFixed(2)}</span>
                    </div>
                  </div>
                  <Wallet className="absolute -right-6 -bottom-6 h-32 w-32 opacity-10 -rotate-12" />
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <Card
                className="group hover:border-primary transition-colors cursor-pointer"
                onClick={() => setView("register")}
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Plus className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Registrar Ingreso</h3>
                    <p className="text-sm text-muted-foreground">Nuevo vehículo al estacionamiento</p>
                  </div>
                </CardContent>
              </Card>

              <Card
                className="group hover:border-primary transition-colors cursor-pointer"
                onClick={() => setView("list")}
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <List className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Lista de Vehículos</h3>
                    <p className="text-sm text-muted-foreground">Ver todos los ingresos activos</p>
                  </div>
                </CardContent>
              </Card>

              <Card
                className="group hover:border-primary transition-colors cursor-pointer"
                onClick={() => setView("exits")}
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-full text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <LogOut className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Salidas</h3>
                    <p className="text-sm text-muted-foreground">Gestionar salida de vehículos</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* VIEW: REGISTER */}
        {view === "register" && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => setView("home")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h2 className="text-xl font-bold">Registrar Ingreso</h2>
            </div>

            <form onSubmit={handleRegister} className="space-y-6">
              <Card>
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="plate1">Placa 1</Label>
                      <Input
                        id="plate1"
                        placeholder="ABC-123"
                        required
                        value={plate1}
                        onChange={(e) => setPlate1(e.target.value.toUpperCase())}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="plate2">Placa 2</Label>
                      <Input
                        id="plate2"
                        placeholder="XYZ-789"
                        required
                        value={plate2}
                        onChange={(e) => setPlate2(e.target.value.toUpperCase())}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Propiedad del Vehículo</Label>
                    <RadioGroup
                      defaultValue="particular"
                      className="flex gap-4"
                      onValueChange={(v) => setOwnership(v as any)}
                    >
                      <div className="flex items-center space-x-2 border rounded-md p-3 flex-1 cursor-pointer hover:bg-muted">
                        <RadioGroupItem value="particular" id="particular" />
                        <Label htmlFor="particular" className="cursor-pointer">
                          Particular
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2 border rounded-md p-3 flex-1 cursor-pointer hover:bg-muted">
                        <RadioGroupItem value="shon" id="shon" />
                        <Label htmlFor="shon" className="cursor-pointer">
                          Empresa SHON
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label>Tipo de Vehículo</Label>
                    <Select defaultValue="auto" onValueChange={(v) => setVehicleType(v as any)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="camion">Camión</SelectItem>
                        <SelectItem value="auto">Auto</SelectItem>
                        <SelectItem value="trailer">Tráiler</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="bg-muted p-3 rounded-lg flex justify-between items-center text-sm border-l-4 border-primary">
                      <div>
                        <p className="text-muted-foreground font-medium">Tarifa {vehicleType}</p>
                        <p className="font-bold text-primary">S/ {VEHICLE_RATES[vehicleType].day} por día</p>
                      </div>
                      <div className="text-right">
                        <p className="text-muted-foreground font-medium">Por horas</p>
                        <p className="font-bold text-primary">
                          S/ {VEHICLE_RATES[vehicleType].hour} {"(< 24h)"}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <Button type="submit" className="w-full py-6 text-lg font-bold">
                    Registrar Ingreso
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </div>
        )}

        {/* VIEW: TICKET */}
        {view === "ticket" && currentEntry && (
          <div className="space-y-6 animate-in zoom-in duration-300">
            <div className="text-center py-4">
              <div className="bg-primary/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold">¡Ingreso Exitoso!</h2>
              <p className="text-muted-foreground">Ticket generado correctamente</p>
            </div>

            <Card className="border-2 border-dashed relative overflow-hidden bg-card">
              <div className="absolute top-0 left-0 w-full h-2 bg-primary"></div>
              <CardHeader className="text-center pb-2">
                <div className="flex justify-center mb-2">
                  <QrCode className="h-24 w-24 text-primary/80" />
                </div>
                <CardTitle className="uppercase tracking-widest text-xs text-muted-foreground">
                  Comprobante de Ingreso
                </CardTitle>
                <div className="text-3xl font-black mt-2 tracking-tighter">#{currentEntry.id}</div>
              </CardHeader>
              <CardContent className="space-y-4 pt-4 border-t border-dashed">
                <div className="grid grid-cols-2 gap-y-4 text-sm">
                  <div>
                    <p className="text-muted-foreground uppercase text-[10px] font-bold">Placa 1</p>
                    <p className="font-bold text-lg">{currentEntry.plate1}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground uppercase text-[10px] font-bold">Placa 2</p>
                    <p className="font-bold text-lg">{currentEntry.plate2}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground uppercase text-[10px] font-bold">Tipo</p>
                    <p className="font-semibold capitalize">{currentEntry.type}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground uppercase text-[10px] font-bold">Propiedad</p>
                    <Badge variant={currentEntry.ownership === "shon" ? "default" : "secondary"}>
                      {currentEntry.ownership.toUpperCase()}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground uppercase text-[10px] font-bold">Fecha</p>
                    <p className="font-semibold">{currentEntry.entryDate}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground uppercase text-[10px] font-bold">Hora</p>
                    <p className="font-semibold">{currentEntry.entryTime}</p>
                  </div>
                </div>
              </CardContent>
              <div className="p-4 bg-muted/50 flex justify-center">
                <div className="h-10 w-full bg-[repeating-linear-gradient(90deg,black_0,black_2px,transparent_2px,transparent_4px)] opacity-20"></div>
              </div>
            </Card>

            <div className="grid grid-cols-1 gap-3">
              <Button variant="default" className="w-full py-6" onClick={() => setView("list")}>
                Ver Lista de Vehículos
              </Button>
              <Button variant="outline" className="w-full py-6 bg-transparent" onClick={() => setView("home")}>
                Volver al Inicio
              </Button>
            </div>
          </div>
        )}

        {/* VIEW: LIST */}
        {view === "list" && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => setView("home")}>
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <h2 className="text-xl font-bold">Ingresos Activos</h2>
              </div>
              <Badge variant="outline" className="bg-primary/5">
                {activeEntries.length} Vehículos
              </Badge>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por placa..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="space-y-3">
              {activeEntries.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground space-y-2">
                  <div className="bg-muted w-12 h-12 rounded-full flex items-center justify-center mx-auto">
                    <Search className="h-6 w-6" />
                  </div>
                  <p>No hay vehículos activos que coincidan.</p>
                </div>
              ) : (
                activeEntries.map((entry) => (
                  <Card
                    key={entry.id}
                    className="cursor-pointer hover:border-primary transition-all active:scale-[0.98]"
                    onClick={() => {
                      setCurrentEntry(entry)
                      setView("details")
                    }}
                  >
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="bg-primary/10 p-2.5 rounded-lg text-primary">
                          <Car className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-bold text-lg leading-none">{entry.plate1}</p>
                          <p className="text-xs text-muted-foreground mt-1 capitalize">
                            {entry.type} • {entry.entryTime}
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-emerald-500 hover:bg-emerald-600">EN CURSO</Badge>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {/* VIEW: DETAILS */}
        {view === "details" && currentEntry && (
          <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => setView("list")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h2 className="text-xl font-bold">Detalles del Ingreso</h2>
            </div>

            <Tabs defaultValue="info" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                {" "}
                {/* Changed to 3 columns */}
                <TabsTrigger value="info">Vehículo</TabsTrigger>
                <TabsTrigger value="gallery">Fotos (10)</TabsTrigger> {/* New Tab */}
                <TabsTrigger value="driver">Conductor</TabsTrigger>
              </TabsList>

              <TabsContent value="info" className="space-y-4 mt-4">
                <Card>
                  <CardContent className="p-6 space-y-6">
                    <div className="space-y-2">
                      <p className="text-xs uppercase font-bold text-muted-foreground">Imagen del Vehículo</p>
                      {currentEntry.vehicleImage ? (
                        <div className="relative aspect-video rounded-lg overflow-hidden border bg-muted">
                          <img
                            src={currentEntry.vehicleImage || "/placeholder.svg"}
                            alt="Vehículo"
                            className="w-full h-full object-cover"
                          />
                          <Button
                            variant="secondary"
                            size="sm"
                            className="absolute bottom-2 right-2 gap-2"
                            onClick={handleAddVehicleImage}
                          >
                            <ImagePlus className="h-4 w-4" /> Cambiar
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          className="w-full aspect-video border-dashed flex flex-col gap-2 h-auto py-8 bg-transparent"
                          onClick={handleAddVehicleImage}
                        >
                          <Camera className="h-8 w-8 text-muted-foreground" />
                          <span>Subir imagen del vehículo</span>
                        </Button>
                      )}
                    </div>

                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs uppercase font-bold text-muted-foreground">ID Registro</p>
                        <p className="text-xl font-black">{currentEntry.id}</p>
                      </div>
                      <Badge variant={currentEntry.status === "active" ? "default" : "secondary"}>
                        {currentEntry.status === "active" ? "ESTACIONADO" : "SALIDA REGISTRADA"}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-[10px] uppercase font-bold text-muted-foreground">Placa Principal</p>
                        <p className="font-bold text-lg">{currentEntry.plate1}</p>
                      </div>
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-[10px] uppercase font-bold text-muted-foreground">Placa Secundaria</p>
                        <p className="font-bold text-lg">{currentEntry.plate2}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between text-sm py-1 border-b">
                        <span className="text-muted-foreground">Tipo de Vehículo</span>
                        <span className="font-semibold capitalize">{currentEntry.type}</span>
                      </div>
                      <div className="flex justify-between text-sm py-1 border-b">
                        <span className="text-muted-foreground">Propiedad</span>
                        <span className="font-semibold uppercase">{currentEntry.ownership}</span>
                      </div>
                      <div className="flex justify-between text-sm py-1 border-b">
                        <span className="text-muted-foreground">Fecha de Ingreso</span>
                        <span className="font-semibold">{currentEntry.entryDate}</span>
                      </div>
                      <div className="flex justify-between text-sm py-1 border-b">
                        <span className="text-muted-foreground">Hora de Ingreso</span>
                        <span className="font-semibold">{currentEntry.entryTime}</span>
                      </div>
                      {currentEntry.status === "exited" && (
                        <>
                          <div className="flex justify-between text-sm py-1 border-b text-destructive font-bold">
                            <span>Hora de Salida</span>
                            <span>{currentEntry.exitTime}</span>
                          </div>
                          <div className="flex justify-between text-sm py-1 border-b font-bold text-primary">
                            <span>Total Pagado</span>
                            <span>S/ {currentEntry.totalToPay?.toFixed(2)}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="gallery" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <CardTitle className="text-base">Galería de Reserva</CardTitle>
                    <Button size="sm" onClick={handleAddImageToEntry} disabled={currentEntry.images.length >= 10}>
                      <Plus className="h-4 w-4 mr-2" /> Agregar Foto
                    </Button>
                  </CardHeader>
                  <CardContent className="p-6">
                    {currentEntry.images.length > 0 ? (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {currentEntry.images.map((img, idx) => (
                          <div
                            key={idx}
                            className="relative aspect-square rounded-md overflow-hidden border cursor-pointer hover:opacity-80 transition-opacity group"
                            onClick={() => setSelectedImage(img)}
                          >
                            <img
                              src={img || "/placeholder.svg"}
                              alt={`Imagen ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/20 transition-opacity">
                              <Maximize2 className="h-5 w-5 text-white" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 text-center space-y-2">
                        <Camera className="h-8 w-8 text-muted-foreground mx-auto" />
                        <p className="text-sm text-muted-foreground">No hay fotos adicionales. (Límite: 10)</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="driver" className="space-y-4 mt-4">
                {currentEntry.driver ? (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <User className="h-5 w-5 text-primary" />
                        Datos del Conductor
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="grid grid-cols-1 gap-3">
                        <div className="p-3 bg-muted rounded-lg">
                          <p className="text-[10px] uppercase font-bold text-muted-foreground">DNI</p>
                          <p className="font-bold">{currentEntry.driver.dni}</p>
                        </div>
                        <div className="p-3 bg-muted rounded-lg">
                          <p className="text-[10px] uppercase font-bold text-muted-foreground">Nombre Completo</p>
                          <p className="font-bold">
                            {currentEntry.driver.name} {currentEntry.driver.lastname}
                          </p>
                        </div>
                        <div className="p-3 bg-muted rounded-lg">
                          <p className="text-[10px] uppercase font-bold text-muted-foreground">Celular</p>
                          <p className="font-bold">{currentEntry.driver.phone}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <p className="text-[10px] uppercase font-bold text-muted-foreground">DNI Frontal</p>
                          <div className="aspect-[3/2] rounded-md border bg-muted overflow-hidden">
                            {currentEntry.driver.dniFront ? (
                              <img
                                src={currentEntry.driver.dniFront || "/placeholder.svg"}
                                alt="DNI Frontal"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                <Camera className="h-6 w-6" />
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-[10px] uppercase font-bold text-muted-foreground">DNI Posterior</p>
                          <div className="aspect-[3/2] rounded-md border bg-muted overflow-hidden">
                            {currentEntry.driver.dniBack ? (
                              <img
                                src={currentEntry.driver.dniBack || "/placeholder.svg"}
                                alt="DNI Posterior"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                <Camera className="h-6 w-6" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        className="w-full bg-transparent"
                        onClick={() => setView("assign-driver")}
                      >
                        Actualizar Conductor
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="border-dashed">
                    <CardContent className="p-12 text-center space-y-4">
                      <div className="bg-primary/5 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                        <User className="h-8 w-8 text-primary" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-bold">Sin Conductor</h3>
                        <p className="text-sm text-muted-foreground">
                          Aún no se ha asignado un conductor a este ingreso.
                        </p>
                      </div>
                      <Button onClick={() => setView("assign-driver")}>Asignar Conductor</Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        )}

        {/* VIEW: ASSIGN DRIVER */}
        {view === "assign-driver" && currentEntry && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => setView("details")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h2 className="text-xl font-bold">Asignar Conductor</h2>
            </div>

            <Card>
              <form onSubmit={handleAssignDriver}>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="dni">DNI</Label>
                    <Input
                      id="dni"
                      placeholder="00000000"
                      required
                      value={dni}
                      onChange={(e) => setDni(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nombre</Label>
                      <Input
                        id="name"
                        placeholder="Ej. Juan"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastname">Apellido</Label>
                      <Input
                        id="lastname"
                        placeholder="Ej. Pérez"
                        required
                        value={lastname}
                        onChange={(e) => setLastname(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Celular</Label>
                    <Input
                      id="phone"
                      placeholder="999 999 999"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>

                  <div className="space-y-3 pt-2">
                    <Label className="text-primary font-bold">Fotos de DNI (Links)</Label>
                    <div className="grid grid-cols-1 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="dniFront" className="text-xs">
                          DNI Frontal (URL)
                        </Label>
                        <Input
                          id="dniFront"
                          placeholder="https://link-imagen-front.jpg"
                          value={dniFront}
                          onChange={(e) => setDniFront(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="dniBack" className="text-xs">
                          DNI Posterior (URL)
                        </Label>
                        <Input
                          id="dniBack"
                          placeholder="https://link-imagen-back.jpg"
                          value={dniBack}
                          onChange={(e) => setDniBack(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <Button type="submit" className="w-full">
                    Guardar Datos del Conductor
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </div>
        )}

        {/* VIEW: EXITS */}
        {view === "exits" && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setView("home")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h2 className="text-xl font-bold">Salida de Vehículos</h2>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-primary uppercase tracking-wider">Vehículos por Salir</h3>
                {activeEntries.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
                    <LogOut className="h-10 w-10 mx-auto mb-2 opacity-20" />
                    <p>No hay vehículos para dar salida.</p>
                  </div>
                ) : (
                  activeEntries.map((entry) => (
                    <Card key={entry.id}>
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="bg-primary/10 p-2 rounded-lg text-primary">
                            <Car className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-bold">{entry.plate1}</p>
                            <p className="text-[10px] text-muted-foreground uppercase font-medium">
                              {entry.type} • {entry.entryTime}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="gap-2"
                          onClick={() => handleExitClick(entry)}
                        >
                          <LogOut className="h-4 w-4" />
                          Dar Salida
                        </Button>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              {exitedEntries.length > 0 && (
                <div className="pt-6 space-y-3">
                  <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                    Salidas Recientes
                  </h3>
                  {exitedEntries.map((entry) => (
                    <Card key={entry.id} className="bg-muted/30 border-none">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                          <div>
                            <p className="font-bold text-muted-foreground">{entry.plate1}</p>
                            <p className="text-[10px] text-muted-foreground">
                              Pagado: S/ {entry.totalToPay?.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-muted-foreground uppercase">Salida</p>
                          <p className="text-xs font-semibold">{entry.exitTime}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {view === "exit-preview" && currentEntry && (
          <div className="space-y-4 animate-in zoom-in-95 duration-300">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => setView("exits")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h2 className="text-xl font-bold">Previsualización de Pago</h2>
            </div>

            <Card className="overflow-hidden border-2 border-primary/20">
              <div className="bg-primary p-4 text-primary-foreground flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  <span className="font-bold uppercase tracking-tight text-sm">Resumen de Liquidación</span>
                </div>
                <Badge variant="secondary" className="bg-white/20 text-white border-none font-bold">
                  {currentEntry.id}
                </Badge>
              </div>
              <CardContent className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-4 border-b pb-4">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Vehículo</p>
                    <p className="font-bold text-lg">{currentEntry.plate1}</p>
                    <Badge variant="outline" className="capitalize">
                      {currentEntry.type}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-right">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Conductor</p>
                    <p className="font-bold">
                      {currentEntry.driver?.name || "No asignado"} {currentEntry.driver?.lastname || ""}
                    </p>
                    <p className="text-xs text-muted-foreground">{currentEntry.driver?.dni || ""}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-dashed">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Ingreso</span>
                    </div>
                    <span className="font-semibold">
                      {currentEntry.entryDate} {currentEntry.entryTime}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-dashed">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <LogOut className="h-4 w-4" />
                      <span>Salida (Actual)</span>
                    </div>
                    <span className="font-semibold">
                      {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Tiempo Transcurrido</span>
                    </div>
                    <span className="font-black text-primary bg-primary/10 px-2 py-1 rounded">
                      {calculatePayment(currentEntry.entryTimestamp, currentEntry.type).timeString}
                    </span>
                  </div>
                </div>

                <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Tarifa Aplicada</span>
                    <span className="text-xs font-bold text-muted-foreground uppercase">
                      S/ {VEHICLE_RATES[currentEntry.type].day} día / S/ {VEHICLE_RATES[currentEntry.type].hour} h
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <div className="flex items-center gap-2 text-primary">
                      <DollarSign className="h-5 w-5" />
                      <span className="text-lg font-black uppercase">Total a Pagar</span>
                    </div>
                    <span className="text-3xl font-black text-primary">
                      S/ {calculatePayment(currentEntry.entryTimestamp, currentEntry.type).total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/50 p-6">
                <Button className="w-full py-6 text-lg font-bold gap-2" onClick={handleConfirmExit}>
                  <CheckCircle2 className="h-5 w-5" />
                  Confirmar Salida y Pago
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}

        {/* VIEW: STATS */}
        {view === "stats" && (
          <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => setView("home")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h2 className="text-xl font-bold">Estadísticas</h2>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4 pt-6 text-center">
                  <p className="text-4xl font-black text-primary">{stats.active}</p>
                  <p className="text-xs text-muted-foreground uppercase font-bold mt-2">Dentro</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 pt-6 text-center">
                  <p className="text-4xl font-black text-muted-foreground">{stats.exited}</p>
                  <p className="text-xs text-muted-foreground uppercase font-bold mt-2">Salidas</p>
                </CardContent>
              </Card>
            </div>

            {/* Updated stats card to include total revenue */}
            <Card className="bg-emerald-50 border-emerald-100">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase font-bold text-emerald-600 mb-1">Total en Caja</p>
                  <p className="text-3xl font-black text-emerald-700">S/ {stats.revenue.toFixed(2)}</p>
                </div>
                <div className="bg-emerald-200/50 p-3 rounded-full">
                  <Wallet className="h-8 w-8 text-emerald-700" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Resumen de Hoy</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center text-sm border-b pb-2">
                  <span className="text-muted-foreground">Total Ingresos</span>
                  <span className="font-bold">{stats.total}</span>
                </div>
                <div className="flex justify-between items-center text-sm border-b pb-2">
                  <span className="text-muted-foreground">Capacidad Total</span>
                  <span className="font-bold">{stats.capacity}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Disponibilidad</span>
                  <span className="font-bold text-emerald-500">{stats.capacity - stats.active} plazas</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Navigation Bar Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t md:hidden">
        <div className="grid grid-cols-4 h-16">
          <button
            className={cn("flex flex-col items-center justify-center gap-1", view === "home" && "text-primary")}
            onClick={() => setView("home")}
          >
            <Car className="h-5 w-5" />
            <span className="text-[10px] font-medium">Inicio</span>
          </button>
          <button
            className={cn("flex flex-col items-center justify-center gap-1", view === "register" && "text-primary")}
            onClick={() => setView("register")}
          >
            <Plus className="h-5 w-5" />
            <span className="text-[10px] font-medium">Nuevo</span>
          </button>
          <button
            className={cn(
              "flex flex-col items-center justify-center gap-1",
              (view === "list" || view === "details") && "text-primary",
            )}
            onClick={() => setView("list")}
          >
            <List className="h-5 w-5" />
            <span className="text-[10px] font-medium">Lista</span>
          </button>
          <button
            className={cn("flex flex-col items-center justify-center gap-1", view === "exits" && "text-primary")}
            onClick={() => setView("exits")}
          >
            <LogOut className="h-5 w-5" />
            <span className="text-[10px] font-medium">Salidas</span>
          </button>
        </div>
      </nav>

      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-3xl p-1 bg-black overflow-hidden border-none">
          <DialogHeader className="absolute top-2 right-2 z-50">
            <Button
              variant="secondary"
              size="icon"
              className="rounded-full bg-white/20 hover:bg-white/40 text-white border-none"
              onClick={() => setSelectedImage(null)}
            >
              <X className="h-5 w-5" />
            </Button>
          </DialogHeader>
          {selectedImage && (
            <div className="relative w-full h-[80vh] flex items-center justify-center">
              <img
                src={selectedImage || "/placeholder.svg"}
                alt="Vista ampliada"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
