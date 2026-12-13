import { useEffect } from 'react';

export const GoogleMaps = ({ onMapReady }) => {
  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey || apiKey.includes('your_google_maps')) {
      return;
    }

    if (window.google) {
      onMapReady?.(window.google);
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.onload = () => onMapReady?.(window.google);
    document.head.appendChild(script);
  }, [onMapReady]);

  return (
    <div
      id="map"
      className="h-64 w-full rounded-2xl bg-gray-200"
      aria-label="Map placeholder"
    />
  );
};

export const PlaceSearch = ({ onPlaceSelect, inputRef, placeholder = 'Search location...' }) => {
  return (
    <input
      ref={inputRef}
      type="text"
      placeholder={placeholder}
      className="w-full rounded-xl border px-3 py-2"
      onChange={(event) => onPlaceSelect?.({ formatted_address: event.target.value })}
    />
  );
};

export const DirectionsRenderer = () => null;
