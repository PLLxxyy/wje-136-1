import { create } from 'zustand';
import { AppError, FleetVehicle, Shipment, TrackingEvent } from '../types';
import { ShipmentStatus } from '../types/enums';

interface ExceptionPayload {
  shipmentId: string;
  reason: string;
  compensationAmount: number;
}

interface ShipmentState {
  shipments: Shipment[];
  trackingEvents: TrackingEvent[];
  fleet: FleetVehicle[];
  error?: AppError;
  setShipments: (shipments: Shipment[]) => void;
  setTrackingEvents: (trackingEvents: TrackingEvent[]) => void;
  setFleet: (fleet: FleetVehicle[]) => void;
  setShipmentError: (error?: AppError) => void;
  handleException: (payload: ExceptionPayload) => {
    updatedShipment: Shipment;
    vehiclePlateNo?: string;
  };
}

export const useShipmentStore = create<ShipmentState>((set, get) => ({
  shipments: [],
  trackingEvents: [],
  fleet: [],
  setShipments: (shipments) => set({ shipments }),
  setTrackingEvents: (trackingEvents) => set({ trackingEvents }),
  setFleet: (fleet) => set({ fleet }),
  setShipmentError: (error) => set({ error }),
  handleException: (payload) => {
    const { shipments, fleet } = get();
    const target = shipments.find((s) => s.id === payload.shipmentId);
    if (!target) {
      throw new Error(`Shipment ${payload.shipmentId} not found`);
    }

    const vehicle = fleet.find((v) => v.currentShipmentId === payload.shipmentId);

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

    return { updatedShipment, vehiclePlateNo: vehicle?.plateNo };
  },
}));
