'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMapEvents, useMap, Polygon, Circle, Popup } from 'react-leaflet';
import L from 'leaflet';

const CANADA_CENTER = [60, -96];
const CANADA_ZOOM = 4;
import { quizItems } from '../../lib/quiz/canada-geo-v1';
import { evaluateClick, findClickedRegion } from '../../lib/quiz/evaluate';
import { initSession, selectNextItem, recordAnswer, isComplete, getSessionStats } from '../../lib/quiz/scoring';
import { saveQuizProgress, saveQuizResult } from '../../lib/firestore';
import QuizPanel from './QuizPanel';
import QuizEndScreen from './QuizEndScreen';

const GEODATA_FILES = {
  provinces: '/geodata/canada-provinces.geojson',
  water: '/geodata/canada-bodies-of-water.geojson',
  rivers: '/geodata/canada-rivers.geojson',
};

function MapClickHandler({ onMapClick, disabled }) {
  useMapEvents({
    click: disabled ? undefined : (e) => onMapClick(e),
  });
  return null;
}

function MapRef({ mapRef }) {
  const map = useMap();
  useEffect(() => { mapRef.current = map; }, [map, mapRef]);
  return null;
}

export default function QuizMap({ quizId, studentCode }) {
  const [geodata, setGeodata] = useState({});
  const [geodataLoaded, setGeodataLoaded] = useState(false);
  const [progress, setProgress] = useState(null);
  const [currentItemId, setCurrentItemId] = useState(null);
  const [feedback, setFeedback] = useState(null); // { correct, message, clickedLatlng, highlightFeature }
  const [flash, setFlash] = useState(null); // 'correct' | 'incorrect'
  const [complete, setComplete] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [finalStats, setFinalStats] = useState(null);
  const lastItemIdRef = useRef(null);
  const mapRef = useRef(null);

  // Load geodata
  useEffect(() => {
    Promise.all(
      Object.entries(GEODATA_FILES).map(async ([key, url]) => {
        const res = await fetch(url);
        const data = await res.json();
        return [key, data];
      })
    ).then((entries) => {
      setGeodata(Object.fromEntries(entries));
      setGeodataLoaded(true);
    });
  }, []);

  // Load or init quiz progress
  useEffect(() => {
    if (!geodataLoaded) return;
    async function init() {
      // Always start fresh — quiz restarts when the page is loaded
      const prog = initSession(null);
      setProgress(prog);
      const next = selectNextItem(prog, null);
      setCurrentItemId(next);
    }
    init();
  }, [geodataLoaded, quizId, studentCode]);

  const currentItem = quizItems.find((i) => i.id === currentItemId);
  const stats = progress ? getSessionStats(progress) : { completed: 0, total: quizItems.length, correct: 0 };

  async function handleMapClick(e) {
    if (!currentItem || waiting) return;
    setWaiting(true);

    const result = evaluateClick(currentItem, e.latlng, geodata);
    const correct = result.correct;
    const newProgress = recordAnswer(progress, currentItemId, correct);
    setProgress(newProgress);

    if (studentCode) {
      await saveQuizProgress(studentCode, quizId, newProgress);
    }

    let message = '';
    if (correct) {
      message = `✅ Correct! ${currentItem.name}`;
      if (result.distanceKm != null) {
        message += ` (${Math.round(result.distanceKm)} km away)`;
      }
    } else {
      const clickedRegion = findClickedRegion(e.latlng, geodata);
      message = `❌ Incorrect${clickedRegion ? ` — that was ${clickedRegion}` : ''}. ${currentItem.name} is highlighted.`;
    }

    setFlash(correct ? 'correct' : 'incorrect');

    // Fly back to full Canada view so the highlighted answer is visible
    const map = mapRef.current;
    const needsFly = map && (map.getZoom() !== CANADA_ZOOM ||
      map.getCenter().distanceTo(L.latLng(CANADA_CENTER)) > 50000);

    function showFeedbackAndAdvance() {
      setFeedback({
        correct,
        message,
        clickedLatlng: correct ? [e.latlng.lat, e.latlng.lng] : (
          currentItem.type === 'point' ? currentItem.coordinates : [e.latlng.lat, e.latlng.lng]
        ),
      });

      const done = isComplete(newProgress);
      const delay = correct ? 1500 : 3000;

      setTimeout(async () => {
        setFlash(null);
        setFeedback(null);

        if (done) {
          const s = getSessionStats(newProgress);
          setFinalStats(s);
          setComplete(true);
          if (studentCode) {
            await saveQuizResult(studentCode, quizId, s.correct, s.total);
          }
        } else {
          const next = selectNextItem(newProgress, currentItemId);
          lastItemIdRef.current = currentItemId;
          setCurrentItemId(next);
        }
        setWaiting(false);
      }, delay);
    }

    if (needsFly) {
      map.once('moveend', showFeedbackAndAdvance);
      map.flyTo(CANADA_CENTER, CANADA_ZOOM, { duration: 0.8 });
    } else {
      showFeedbackAndAdvance();
    }
  }

  function handleTryAgain() {
    const fresh = initSession(null);
    setProgress(fresh);
    setCurrentItemId(selectNextItem(fresh, null));
    setComplete(false);
    setFinalStats(null);
    setFeedback(null);
    setFlash(null);
    setWaiting(false);
  }

  // Highlight correct answer feature for incorrect answers
  function getHighlightFeature() {
    if (!feedback || feedback.correct || !currentItem) return null;
    if (currentItem.type === 'point') return null;

    for (const dataset of Object.values(geodata)) {
      if (!dataset?.features) continue;
      const feat = dataset.features.find(
        (f) => f.properties?.name === currentItem.geojsonKey
      );
      if (feat) return feat;
    }
    return null;
  }

  const highlightFeature = getHighlightFeature();

  if (!geodataLoaded || !progress) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-slate-500">Loading quiz…</p>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-full">
      {/* Flash overlay */}
      {flash && <div className={flash === 'correct' ? 'quiz-flash-correct' : 'quiz-flash-incorrect'} />}

      {/* Quiz panel */}
      {!complete && (
        <QuizPanel currentItem={currentItem} stats={stats} />
      )}

      {/* End screen */}
      {complete && (
        <QuizEndScreen stats={finalStats || stats} onTryAgain={handleTryAgain} />
      )}

      <MapContainer
        center={CANADA_CENTER}
        zoom={CANADA_ZOOM}
        minZoom={3}
        maxZoom={7}
        className="w-full h-full"
        zoomControl={true}
      >
        <MapRef mapRef={mapRef} />
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
        />

        <MapClickHandler onMapClick={handleMapClick} disabled={waiting || complete} />

        {/* Province outlines */}
        {geodata.provinces && (
          <GeoJSON
            key="provinces"
            data={geodata.provinces}
            style={() => ({
              color: '#94a3b8',
              weight: 1.5,
              fillOpacity: 0,
            })}
          />
        )}

        {/* Highlight correct answer for incorrect response */}
        {highlightFeature && (
          <GeoJSON
            key={`highlight-${currentItemId}`}
            data={highlightFeature}
            style={() => ({
              color: '#f97316',
              weight: 3,
              fillColor: '#fed7aa',
              fillOpacity: 0.4,
            })}
          />
        )}

        {/* Show correct point for point items on incorrect answer */}
        {feedback && !feedback.correct && currentItem?.type === 'point' && (
          <Circle
            center={currentItem.coordinates}
            radius={currentItem.toleranceKm * 1000}
            pathOptions={{ color: '#f97316', fillColor: '#fed7aa', fillOpacity: 0.3, weight: 2 }}
          />
        )}

        {/* Feedback popup */}
        {feedback && (
          <Popup
            position={feedback.clickedLatlng}
            closeButton={false}
            autoClose={false}
          >
            <div className="text-sm font-medium py-1 px-2 max-w-xs">
              {feedback.message}
            </div>
          </Popup>
        )}
      </MapContainer>
    </div>
  );
}
