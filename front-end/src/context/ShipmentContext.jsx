// context/ShipmentContext.js
import React, { createContext, useContext, useState } from 'react';

const ShipmentContext = createContext();

export const ShipmentProvider = ({ children }) => {
  const [shipmentEnabledId, setShipmentEnabledId] = useState(null);

  return (
    <ShipmentContext.Provider value={{ shipmentEnabledId, setShipmentEnabledId }}>
      {children}
    </ShipmentContext.Provider>
  );
};

export const useShipment = () => useContext(ShipmentContext);
