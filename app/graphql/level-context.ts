import { createContext, useContext } from "react"

const Level = createContext<{ isLevel0: boolean; isLevel1: boolean }>({
  isLevel0: false,
  isLevel1: false,
})

export const LevelContextProvider = Level.Provider

export const useLevel = () => useContext(Level)
