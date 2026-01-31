"use client"

import { useState, useMemo } from "react"
import { type VehicleEntry, type VehicleType, type Driver, VEHICLE_RATES } from "@/types/parking"

export function useParking() {
  const [entries, setEntries] = useState<VehicleEntry[]>([])
  const [currentEntry, setCurrentEntry] = useState<VehicleEntry | null>(null)

  const registerEntry = (data: {
    plate1: string
    plate2: string
    ownership: "particular" | "shon"
    type: VehicleType
    driver?: Driver
    images?: string[]
    vehicleImage?: string
  }) => {
    const now = new Date()
    const newEntry: VehicleEntry = {
      id: `PK-${Math.floor(1000 + Math.random() * 9000)}`,
      plate1: data.plate1,
      plate2: data.plate2,
      ownership: data.ownership,
      type: data.type,
      entryDate: now.toLocaleDateString('es-ES'),
      entryTime: now.toLocaleTimeString('es-ES', { hour: "2-digit", minute: "2-digit" }),
      entryTimestamp: now.getTime(),
      status: "active",
      images: data.images || [],
      vehicleImage: data.vehicleImage,
      driver: data.driver,
    }
    setEntries([newEntry, ...entries])
    setCurrentEntry(newEntry)
    return newEntry
  }

  const updateEntry = (id: string, updates: Partial<VehicleEntry>) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)))
    if (currentEntry?.id === id) {
      setCurrentEntry((prev) => (prev ? { ...prev, ...updates } : null))
    }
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
      days: diffDays,
      hours: remainingHours > 0 ? remainingHours : diffHours,
      timeString: diffDays > 0 ? `${diffDays}d ${remainingHours}h` : `${diffHours}h`,
    }
  }

  const confirmExit = (id: string) => {
    const entry = entries.find((e) => e.id === id)
    if (!entry) return

    const now = new Date()
    const { total } = calculatePayment(entry.entryTimestamp, entry.type)

    updateEntry(id, {
      status: "exited",
      exitTime: now.toLocaleTimeString('es-ES', { hour: "2-digit", minute: "2-digit" }),
      exitTimestamp: now.getTime(),
      totalToPay: total,
    })
  }

  const activeEntries = useMemo(() => entries.filter((e) => e.status === "active"), [entries])
  const exitedEntries = useMemo(() => entries.filter((e) => e.status === "exited"), [entries])
  const totalRevenue = exitedEntries.reduce((acc, curr) => acc + (curr.totalToPay || 0), 0)

  return {
    entries,
    currentEntry,
    setCurrentEntry,
    registerEntry,
    updateEntry,
    confirmExit,
    calculatePayment,
    activeEntries,
    exitedEntries,
    stats: {
      total: entries.length,
      active: activeEntries.length,
      exited: exitedEntries.length,
      revenue: totalRevenue,
      capacity: 50,
      occupancy: Math.round((activeEntries.length / 50) * 100),
    },
  }
}
