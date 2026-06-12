import { create } from 'zustand';
import { AppError, FleetVehicle } from '../types';
import { VehicleStatus } from '../types/enums';

interface FleetState {
  fleet: FleetVehicle[];
  error?: AppError;
  setFleet: (fleet: FleetVehicle[]) => void;
  setFleetError: (error?: AppError) => void;
  releaseVehicleByShipment: (shipmentId: string) => void;
}

export const useFleetStore = create<FleetState>((set, get) => ({
  fleet: [],
  setFleet: (fleet) => set({ fleet }),
  setFleetError: (error) => set({ error }),
  releaseVehicleByShipment: (shipmentId) => {
    const { fleet } = get();
    set({
      fleet: fleet.map((vehicle) =>
        vehicle.currentShipmentId === shipmentId
          ? { ...vehicle, status: VehicleStatus.Idle, currentShipmentId: undefined }
          : vehicle,
      ),
    });
  },
}));
