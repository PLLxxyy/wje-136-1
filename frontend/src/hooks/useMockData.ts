import { useEffect, useMemo, useState } from 'react';
import { createMockData } from '../api/mockData';
import { useCostStore } from '../stores/costStore';
import { useFleetStore } from '../stores/fleetStore';
import { useShipmentStore } from '../stores/shipmentStore';
import { useWarehouseStore } from '../stores/warehouseStore';
import { AppError } from '../types';
import { persistSnapshot, readSnapshot } from '../utils/db';

export function useMockData() {
  const [loading, setLoading] = useState(true);
  const setShipments = useShipmentStore((state) => state.setShipments);
  const setTrackingEvents = useShipmentStore((state) => state.setTrackingEvents);
  const setShipmentError = useShipmentStore((state) => state.setShipmentError);
  const setWarehouses = useWarehouseStore((state) => state.setWarehouses);
  const setWarehouseError = useWarehouseStore((state) => state.setWarehouseError);
  const setFleet = useFleetStore((state) => state.setFleet);
  const setFleetError = useFleetStore((state) => state.setFleetError);
  const setCosts = useCostStore((state) => state.setCosts);
  const setCostError = useCostStore((state) => state.setCostError);

  const snapshot = useMemo(() => createMockData(), []);

  useEffect(() => {
    let cancelled = false;
    let persistTimer: number | undefined;

    function schedulePersist() {
      if (persistTimer != null) window.clearTimeout(persistTimer);
      persistTimer = window.setTimeout(() => {
        const current = {
          shipments: useShipmentStore.getState().shipments,
          warehouses: useWarehouseStore.getState().warehouses,
          fleet: useFleetStore.getState().fleet,
          costs: useCostStore.getState().costs,
          trackingEvents: useShipmentStore.getState().trackingEvents,
        };
        persistSnapshot(current).catch(() => undefined);
      }, 120);
    }

    const unsubs: Array<() => void> = [
      useShipmentStore.subscribe(() => schedulePersist()),
      useWarehouseStore.subscribe(() => schedulePersist()),
      useFleetStore.subscribe(() => schedulePersist()),
      useCostStore.subscribe(() => schedulePersist()),
    ];

    async function hydrate() {
      try {
        const cached = await readSnapshot();
        const data = cached ?? snapshot;

        setShipments(data.shipments);
        setTrackingEvents(data.trackingEvents);
        setWarehouses(data.warehouses);
        setFleet(data.fleet);
        setCosts(data.costs);

        if (!cached) await persistSnapshot(snapshot);
        if (!cancelled) {
          setShipmentError(undefined);
          setWarehouseError(undefined);
          setFleetError(undefined);
          setCostError(undefined);
        }
      } catch (cause) {
        const error: AppError = {
          code: 'INDEXEDDB_FAILED',
          message: '浏览器本地数据库不可用，当前使用内存中的模拟数据。',
          cause,
        };
        setShipmentError(error);
        setWarehouseError(error);
        setFleetError(error);
        setCostError(error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    hydrate();

    return () => {
      cancelled = true;
      unsubs.forEach((u) => u());
      if (persistTimer != null) window.clearTimeout(persistTimer);
    };
  }, [
    setCostError,
    setCosts,
    setFleet,
    setFleetError,
    setShipmentError,
    setShipments,
    setTrackingEvents,
    setWarehouseError,
    setWarehouses,
    snapshot,
  ]);

  return { loading };
}
