import { useEffect } from 'react';
import { io } from 'socket.io-client';

export const useSocketIoTracker = (driverIds = []) => {
  useEffect(() => {
    const socket = io('/', {
      transports: ['websocket'],
      path: '/socket.io',
    });

    socket.on('connect', () => {
      console.log('Socket.IO connected:', socket.id);
    });

    socket.on('driver-location-update', (data) => {
      window.dispatchEvent(
        new CustomEvent('driver-location-updated', {
          detail: data,
        })
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [driverIds]);
};

export const DriverLocation = ({ driverId, latitude, longitude }) => {
  useEffect(() => {
    if (!latitude || !longitude) return;
    window.dispatchEvent(
      new CustomEvent('driver-location-updated', {
        detail: { driverId, latitude, longitude },
      })
    );
  }, [driverId, latitude, longitude]);

  return null;
};
