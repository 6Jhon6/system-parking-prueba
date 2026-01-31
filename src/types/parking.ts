export type Driver = {
  dni: string
  name: string
  lastname: string
  phone: string
  dniFront?: string // URL for front DNI photo
  dniBack?: string // URL for back DNI photo
}

export type VehicleType = "camion" | "auto" | "trailer"

export type VehicleEntry = {
  id: string
  plate1: string
  plate2: string
  ownership: "particular" | "shon"
  type: VehicleType
  entryTime: string
  entryDate: string
  entryTimestamp: number
  exitTime?: string
  exitTimestamp?: number
  driver?: Driver
  vehicleImage?: string // Main vehicle photo URL
  images: string[] // Additional photo URLs
  status: "active" | "exited"
  totalToPay?: number
}

export const VEHICLE_RATES: Record<VehicleType, { day: number; hour: number }> = {
  auto: { day: 15, hour: 10 },
  camion: { day: 25, hour: 15 },
  trailer: { day: 40, hour: 25 },
}

export type User = {
  id: string
  name: string
  email: string
  role: "admin" | "operator"
  avatar?: string
}
