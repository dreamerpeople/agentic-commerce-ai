import React from "react";
import {
  Cloud,
  Sun,
  CloudRain,
  Wind,
  Compass,
  MapPin,
  CloudLightning,
  CloudSnow,
  CloudFog,
} from "lucide-react";

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface WeatherData {
  city: string;
  temperature: number;
  windspeed: number;
  winddirection: number;
  is_day: boolean;
  weathercode: number;
}

interface WeatherCardProps {
  data: WeatherData;
}

/* ─── Styles ─────────────────────────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@400;700&display=swap');

  .wc-root *, .wc-root *::before, .wc-root *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  /* ── Day theme ── */
  .wc-root.day {
    --bg-grad-1:    #3a7bd5;
    --bg-grad-2:    #00d2ff;
    --bg-grad-3:    #f9a825;
    --surface:      rgba(255,255,255,0.18);
    --surface2:     rgba(255,255,255,0.12);
    --border:       rgba(255,255,255,0.3);
    --text:         #ffffff;
    --text-sub:     rgba(255,255,255,0.75);
    --text-muted:   rgba(255,255,255,0.55);
    --badge-bg:     rgba(255,255,255,0.22);
    --orb-color:    rgba(255, 220, 100, 0.35);
    --orb-color2:   rgba(80, 180, 255, 0.25);
    --detail-bg:    rgba(255,255,255,0.1);
    --shimmer:      rgba(255,255,255,0.15);
  }

  /* ── Night theme ── */
  .wc-root.night {
    --bg-grad-1:    #0f0c29;
    --bg-grad-2:    #1a1a4e;
    --bg-grad-3:    #24243e;
    --surface:      rgba(255,255,255,0.07);
    --surface2:     rgba(255,255,255,0.05);
    --border:       rgba(255,255,255,0.1);
    --text:         #e8eef8;
    --text-sub:     rgba(200,215,245,0.8);
    --text-muted:   rgba(180,200,240,0.5);
    --badge-bg:     rgba(120,140,255,0.18);
    --orb-color:    rgba(100, 80, 200, 0.3);
    --orb-color2:   rgba(40, 160, 255, 0.18);
    --detail-bg:    rgba(255,255,255,0.06);
    --shimmer:      rgba(255,255,255,0.05);
  }

  /* ── Card shell ── */
  .wc-card {
    position: relative;
    width: 320px;
    border-radius: 28px;
    overflow: hidden;
    background: linear-gradient(145deg, var(--bg-grad-1), var(--bg-grad-2) 55%, var(--bg-grad-3));
    box-shadow:
      0 24px 64px rgba(0,0,0,0.35),
      0 4px 16px rgba(0,0,0,0.2),
      inset 0 1px 0 var(--border);
    padding: 24px;
    font-family: 'Outfit', sans-serif;
    color: var(--text);
    animation: wcReveal 0.5s cubic-bezier(0.23, 1, 0.32, 1) both;
  }

  @keyframes wcReveal {
    from { opacity: 0; transform: translateY(16px) scale(0.97); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  /* ── Orbs (decorative) ── */
  .wc-orb {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
    z-index: 0;
  }
  .wc-orb-1 {
    width: 200px; height: 200px;
    top: -60px; right: -50px;
    background: radial-gradient(circle, var(--orb-color) 0%, transparent 70%);
    animation: wcFloat 8s ease-in-out infinite;
  }
  .wc-orb-2 {
    width: 160px; height: 160px;
    bottom: -40px; left: -30px;
    background: radial-gradient(circle, var(--orb-color2) 0%, transparent 70%);
    animation: wcFloat 10s ease-in-out infinite reverse;
  }

  @keyframes wcFloat {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33%       { transform: translate(8px, -12px) scale(1.05); }
    66%       { transform: translate(-6px, 6px) scale(0.97); }
  }

  /* ── Shimmer top line ── */
  .wc-card::before {
    content: '';
    position: absolute;
    top: 0; left: 20%; right: 20%;
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--border), transparent);
    z-index: 1;
  }

  /* ── Header ── */
  .wc-header {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
  }

  .wc-location {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 13px;
    font-weight: 500;
    color: var(--text-sub);
    letter-spacing: 0.2px;
  }

  .wc-badge {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.4px;
    text-transform: uppercase;
    background: var(--badge-bg);
    border: 1px solid var(--border);
    border-radius: 99px;
    padding: 3px 10px;
    color: var(--text-sub);
    backdrop-filter: blur(8px);
  }

  /* ── Main section ── */
  .wc-main {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 28px;
  }

  /* ── Icon ── */
  .wc-icon-wrap {
    position: relative;
    width: 88px;
    height: 88px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .wc-icon-halo {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: var(--shimmer);
    border: 1px solid var(--border);
    animation: wcPulse 3s ease-in-out infinite;
  }

  @keyframes wcPulse {
    0%, 100% { transform: scale(1); opacity: 0.6; }
    50%       { transform: scale(1.08); opacity: 1; }
  }

  .wc-icon-wrap svg {
    width: 44px;
    height: 44px;
    position: relative;
    z-index: 1;
    filter: drop-shadow(0 2px 8px rgba(0,0,0,0.2));
  }

  /* per-icon colors */
  .wc-icon-wrap svg.sun    { color: #ffd54f; animation: wcSpin 20s linear infinite; }
  .wc-icon-wrap svg.cloud  { color: #e0e8f0; }
  .wc-icon-wrap svg.rain   { color: #90caf9; animation: wcDrip 1.5s ease-in-out infinite; }
  .wc-icon-wrap svg.snow   { color: #e1f5fe; animation: wcFloat 3s ease-in-out infinite; }
  .wc-icon-wrap svg.storm  { color: #fff176; animation: wcFlash 2s ease-in-out infinite; }
  .wc-icon-wrap svg.fog    { color: #cfd8dc; animation: wcFade 2.5s ease-in-out infinite; }
  .wc-icon-wrap svg.moon   { color: #b0bec5; }

  @keyframes wcSpin  { to { transform: rotate(360deg); } }
  @keyframes wcDrip  { 0%,100% { transform: translateY(0); } 50% { transform: translateY(3px); } }
  @keyframes wcFlash { 0%,100% { opacity: 1; } 50% { opacity: 0.6; } }
  @keyframes wcFade  { 0%,100% { opacity: 1; } 50% { opacity: 0.65; } }

  /* ── Temperature ── */
  .wc-temp-wrap {
    text-align: right;
  }

  .wc-temp {
    font-family: 'Playfair Display', serif;
    font-size: 72px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -2px;
    color: var(--text);
    text-shadow: 0 2px 16px rgba(0,0,0,0.15);
  }

  .wc-temp-unit {
    font-size: 28px;
    font-weight: 400;
    vertical-align: super;
    letter-spacing: 0;
    color: var(--text-sub);
    margin-left: 2px;
  }

  /* ── Divider ── */
  .wc-divider {
    position: relative;
    z-index: 2;
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--border) 30%, var(--border) 70%, transparent);
    margin-bottom: 20px;
  }

  /* ── Details grid ── */
  .wc-details {
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .wc-detail-item {
    display: flex;
    align-items: center;
    gap: 10px;
    background: var(--detail-bg);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 12px 14px;
    backdrop-filter: blur(8px);
    transition: background 0.2s, transform 0.2s;
    cursor: default;
  }

  .wc-detail-item:hover {
    background: var(--surface);
    transform: translateY(-2px);
  }

  .wc-detail-icon {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: var(--surface2);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: var(--text-sub);
  }

  .wc-detail-icon svg {
    width: 15px;
    height: 15px;
  }

  .wc-detail-content {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .wc-detail-label {
    font-size: 10px;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    color: var(--text-muted);
  }

  .wc-detail-value {
    font-size: 14px;
    font-weight: 600;
    color: var(--text);
    letter-spacing: -0.2px;
  }
`;

/* ─── Weather info map ───────────────────────────────────────────────────── */
const getWeatherInfo = (code: number, isDay: boolean) => {
  switch (code) {
    case 0:
      return { icon: <Sun className="sun" />, label: "Clear Sky" };
    case 1:
    case 2:
    case 3:
      return { icon: <Cloud className="cloud" />, label: "Partly Cloudy" };
    case 45:
    case 48:
      return { icon: <CloudFog className="fog" />, label: "Foggy" };
    case 51:
    case 53:
    case 55:
      return { icon: <CloudRain className="rain" />, label: "Drizzle" };
    case 61:
    case 63:
    case 65:
      return { icon: <CloudRain className="rain" />, label: "Rainy" };
    case 71:
    case 73:
    case 75:
      return { icon: <CloudSnow className="snow" />, label: "Snowfall" };
    case 95:
    case 96:
    case 99:
      return {
        icon: <CloudLightning className="storm" />,
        label: "Thunderstorm",
      };
    default:
      return {
        icon: isDay ? <Sun className="sun" /> : <Cloud className="moon" />,
        label: "Unknown",
      };
  }
};

/* ─── Component ──────────────────────────────────────────────────────────── */
export function WeatherCard({ data }: WeatherCardProps) {
  if (!data) return null;

  const { icon, label } = getWeatherInfo(data.weathercode, data.is_day);
  const theme = data.is_day ? "day" : "night";

  return (
    <>
      <style>{STYLES}</style>
      <div className={`wc-root ${theme}`}>
        <div className="wc-card">
          {/* Decorative orbs */}
          <div className="wc-orb wc-orb-1" />
          <div className="wc-orb wc-orb-2" />

          {/* Header */}
          <div className="wc-header">
            <div className="wc-location">
              <MapPin size={13} />
              <span>{data.city}</span>
            </div>
            <div className="wc-badge">{label}</div>
          </div>

          {/* Main — icon + temperature */}
          <div className="wc-main">
            <div className="wc-icon-wrap">
              <div className="wc-icon-halo" />
              {icon}
            </div>
            <div className="wc-temp-wrap">
              <div className="wc-temp">
                {Math.round(data.temperature)}
                <span className="wc-temp-unit">°C</span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="wc-divider" />

          {/* Detail tiles */}
          <div className="wc-details">
            <div className="wc-detail-item">
              <div className="wc-detail-icon">
                <Wind />
              </div>
              <div className="wc-detail-content">
                <span className="wc-detail-label">Wind</span>
                <span className="wc-detail-value">{data.windspeed} km/h</span>
              </div>
            </div>
            <div className="wc-detail-item">
              <div className="wc-detail-icon">
                <Compass
                  style={{
                    transform: `rotate(${data.winddirection}deg)`,
                    transition: "transform 0.6s ease",
                  }}
                />
              </div>
              <div className="wc-detail-content">
                <span className="wc-detail-label">Direction</span>
                <span className="wc-detail-value">{data.winddirection}°</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default WeatherCard;
