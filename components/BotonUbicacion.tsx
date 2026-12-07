"use client";

import { useState } from "react";

type Coordenadas = {
  lat: number;
  lng: number;
};

export function BotonUbicacion({
  onObtenerUbicacion,
}: {
  onObtenerUbicacion?: (texto: string) => void;
}) {
  const [coords, setCoords] = useState<Coordenadas | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  function obtenerUbicacion() {
    if (!("geolocation" in navigator)) {
      setError("Este navegador no soporta geolocalización.");
      return;
    }

    setCargando(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        const nuevaCoords = {
          lat: posicion.coords.latitude,
          lng: posicion.coords.longitude,
        };
        setCoords(nuevaCoords);
        setCargando(false);
        if (onObtenerUbicacion) {
          onObtenerUbicacion(
            `Ubicación: ${nuevaCoords.lat.toFixed(5)}, ${nuevaCoords.lng.toFixed(5)}`,
          );
        }
      },
      (err) => {
        setCargando(false);
        setError(`No se pudo obtener la ubicación: ${err.message}`);
      },
      { enableHighAccuracy: false, timeout: 20000, maximumAge: 60000 },
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={obtenerUbicacion}
        disabled={cargando}
        className="self-start rounded border px-3 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50"
      >
        {cargando ? "Obteniendo ubicación..." : "Obtener ubicación"}
      </button>
      {coords && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Latitud: {coords.lat.toFixed(5)} | Longitud:{" "}
          {coords.lng.toFixed(5)}
        </p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}