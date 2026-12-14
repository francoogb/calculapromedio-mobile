import { createContext, useContext } from 'react';

/**
 * Permite que una escena congele el scroll de la página mientras se arrastra algo.
 * En el teléfono, el ScrollView se queda con los arrastres verticales y la perilla o la figura
 * no se mueve; en web no pasa porque el mouse no desplaza la página.
 */
export const BloqueoScroll = createContext<(bloquear: boolean) => void>(() => {});

export const useBloqueoScroll = () => useContext(BloqueoScroll);
