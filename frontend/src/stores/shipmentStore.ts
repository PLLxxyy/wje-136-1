import { create } from 'zustand';
import { AppError, Shipment, TrackingEvent } from '../types';
import { ShipmentStatus } from '../types/enums';

interface ExceptionPayload {
  shipmentId: string;
  reason: string;
  compensationAmount: number;
}

interface ShipmentState {
  shipments: Shipment[];
  trackingEvents: TrackingEvent[];
  error?: AppError;
  setShipments: (shipments: Shipment[]) => void;
  setTrackingEvents: (trackingEvents: TrackingEvent[]) => void;
  setShipmentError: (error?: AppError) => void;
  handleException: (payload: ExceptionPayload) => Shipment;
}

export const useShipmentStore = create<ShipmentState>((set, get) => ({
  shipments: [],
  trackingEvents: [],
  setShipments: (shipments) => set({ shipments }),
  setTrackingEvents: (trackingEvents) => set({ trackingEvents }),
  setShipmentError: (error) => set({ error }),
  handleException: (payload) => {
    const { shipments } = get();
    const target = shipments.find((s) => s.id === payload.shipmentId);
    if (!target) {
      throw new Error(`Shipment ${payload.shipmentId} not found`);
    }

    const updatedShipment: Shipment = {
      ...target,
      status: ShipmentStatus.Returned,
      exceptionReason: payload.reason,
      compensationAmount: payload.compensationAmount,
      exceptionHandledAt: new Date().toISOString(),
    };

    set({
      shipments: shipments.map((s) =>
        s.id === payload.shipmentId ? updatedShipment : s,
      ),
    });

    return updatedShipment;
  },
}));
