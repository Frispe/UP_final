import { createContext } from "react";

export const CartContext = createContext({
    items: [],
    loading: false,
    error: null,
    load: () => {},
    add: () => {},
    updateQuantity: () => {},
    delete: () => {},
    clear: () => {},
    getTotal: () => 0
});


