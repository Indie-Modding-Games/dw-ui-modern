import { createContext, useContext } from "react";

/** Whether the screen around a component is the one that takes the input. */
export const Active = createContext(false);

export const useActive = (): boolean => useContext(Active);
