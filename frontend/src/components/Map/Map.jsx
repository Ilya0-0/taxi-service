import React, { useRef, useEffect, useState } from "react";

const YMap = ({
  isPanelHidden = false,
  startPoint = null,
  endPoint = null,
}) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const placemarksRef = useRef([]);
  const [isMapLoading, setIsMapLoading] = useState(true);
  const [startCoords, setStartCoords] = useState(null);
  const [endCoords, setEndCoords] = useState(null);
  const [error, setError] = useState(null);

  const defaultCoords = [55.1765, 30.2249];

  const geocodeAddress = async (address) => {
    if (!window.ymaps || !address) return null;

    try {
      const result = await window.ymaps.geocode(address);
      const coords = result.geoObjects.get(0)?.geometry.getCoordinates();
      if (!coords) {
        throw new Error("Адрес не найден");
      }
      return coords;
    } catch (err) {
      console.error(`Ошибка геокодирования для "${address}":`, err);
      return null;
    }
  };

  useEffect(() => {
    const initMap = () => {
      if (!window.ymaps || !mapRef.current) return;

      mapInstanceRef.current = new window.ymaps.Map(
        mapRef.current,
        {
          center: defaultCoords,
          zoom: 17,
        },
        {
          suppressMapOpenBlock: true,
        }
      );

      setIsMapLoading(false);
    };

    const maxAttempts = 10;
    let attempts = 0;

    const checkYmaps = setInterval(() => {
      if (typeof window.ymaps !== "undefined") {
        clearInterval(checkYmaps);
        window.ymaps.ready(initMap);
      } else if (attempts >= maxAttempts) {
        clearInterval(checkYmaps);
        setError(
          "Не удалось загрузить карту. Проверьте подключение к интернету."
        );
        setIsMapLoading(false);
      }
      attempts++;
    }, 500);

    return () => {
      clearInterval(checkYmaps);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const fetchCoordinates = async () => {
      setError(null);

      if (startPoint) {
        const startResult = await geocodeAddress(startPoint);
        if (startResult) {
          setStartCoords(startResult);
        } else {
          setStartCoords(defaultCoords);
          setError(
            `Не удалось найти начальную точку: "${startPoint}". Используется местоположение по умолчанию.`
          );
        }
      } else {
        setStartCoords(null);
      }

      if (endPoint) {
        const endResult = await geocodeAddress(endPoint);
        if (endResult) {
          setEndCoords(endResult);
        } else {
          setEndCoords(defaultCoords);
          setError((prev) =>
            prev
              ? `${prev} Не удалось найти конечную точку: "${endPoint}". Используется местоположение по умолчанию.`
              : `Не удалось найти конечную точку: "${endPoint}". Используется местоположение по умолчанию.`
          );
        }
      } else {
        setEndCoords(null);
      }
    };

    if (!isMapLoading && window.ymaps) {
      fetchCoordinates();
    }
  }, [startPoint, endPoint, isMapLoading]);

  useEffect(() => {
    if (mapInstanceRef.current && !isMapLoading) {
      mapInstanceRef.current.container.fitToViewport();
    }
  }, [isPanelHidden, isMapLoading]);

  useEffect(() => {
    if (!mapInstanceRef.current || !window.ymaps) return;

    placemarksRef.current.forEach((placemark) => {
      mapInstanceRef.current.geoObjects.remove(placemark);
    });
    placemarksRef.current = [];

    if (startCoords) {
      const startPlacemark = new window.ymaps.Placemark(
        startCoords,
        { balloonContent: startPoint },
        { preset: "islands#redCircleDotIcon" }
      );
      mapInstanceRef.current.geoObjects.add(startPlacemark);
      placemarksRef.current.push(startPlacemark);
    }

    if (endCoords) {
      const endPlacemark = new window.ymaps.Placemark(
        endCoords,
        { balloonContent: endPoint },
        { preset: "islands#blueCircleDotIcon" }
      );
      mapInstanceRef.current.geoObjects.add(endPlacemark);
      placemarksRef.current.push(endPlacemark);
    }

    if (startCoords || endCoords) {
      const bounds = [];
      if (startCoords) bounds.push(startCoords);
      if (endCoords) bounds.push(endCoords);

      if (bounds.length > 0 && window.ymaps.util && window.ymaps.util.bounds) {
        try {
          const mapBounds = window.ymaps.util.bounds.fromPoints(bounds);
          mapInstanceRef.current.setBounds(mapBounds, {
            checkZoomRange: true,
            zoomMargin: 50,
          });
        } catch (err) {
          console.error("Ошибка при установке границ карты:", err);
        }
      }
    }
  }, [startCoords, endCoords]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {isMapLoading && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: "rgba(255, 255, 255, 0.355)",
            zIndex: 10,
          }}
        >
          <p>Карта загружается...</p>
        </div>
      )}
      {error && (
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            background: "rgba(255, 0, 0, 0.8)",
            color: "white",
            padding: "5px 10px",
            borderRadius: 5,
            zIndex: 10,
          }}
        >
          <p>{error}</p>
        </div>
      )}
      <div ref={mapRef} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

export default YMap;
