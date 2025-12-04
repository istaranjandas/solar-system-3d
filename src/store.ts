import { create } from 'zustand'
import type { PlanetData } from './data/planets'

interface StoreState {
    selectedPlanet: PlanetData | null
    setSelectedPlanet: (planet: PlanetData | null) => void
}

export const useStore = create<StoreState>((set) => ({
    selectedPlanet: null,
    setSelectedPlanet: (planet) => set({ selectedPlanet: planet }),
}))
