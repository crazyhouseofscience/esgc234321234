import React from 'react';
import type {
  LearningModuleId,
  SimulationMetrics,
  SimulationVariables,
} from '../types/simulation';

interface DynamicSceneEffectsProps {
  activeModule: LearningModuleId;
  metrics: SimulationMetrics;
  variables: SimulationVariables;
  prefersReducedMotion: boolean;
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

/**
 * Renders dramatic, real-time visual transformations & floating gas/chemical cues
 * synchronized directly with user sliders across all 5 modules.
 */
export const DynamicSceneEffects: React.FC<DynamicSceneEffectsProps> = ({
  activeModule,
  metrics,
  variables,
  prefersReducedMotion,
}) => {
  const anim = !prefersReducedMotion;

  // Carbon drivers
  const factoryNorm = clamp01(variables.fossilFuelEmissions / 15);
  const forestHealth = clamp01(
    (variables.reforestationEffort * 0.9 + (100 - variables.deforestationRate) * 0.45) / 115
  );
  const clearLoss = clamp01(
    (variables.deforestationRate * 1.1 + Math.max(0, 50 - variables.reforestationEffort) * 0.6) / 100
  );
  const grassNorm = clamp01(variables.grasslandCover / 100);
  const oceanAcidNorm = clamp01((8.2 - metrics.oceanPH) / 0.2 + variables.fossilFuelEmissions / 22);

  // Nitrogen drivers
  const cloverNorm = clamp01(variables.legumeCoverCrops / 100);
  const fertNorm = clamp01(variables.syntheticFertilizer / 150);
  const livestockNorm = clamp01(variables.livestockDensity / 100);
  const wetlandNorm = clamp01(variables.wetlandBuffer / 100);

  // Phosphorus drivers
  const miningNorm = clamp01(variables.phosphateMining / 32);
  const detergentNorm = clamp01(variables.wastewaterPhosphates / 80);
  const erosionRisk = clamp01(
    (85 - variables.erosionControl) / 72 + variables.deforestationRate / 110
  );
  const bufferHealth = clamp01(variables.erosionControl / 100);

  // Water drivers
  const solarNorm = clamp01((variables.solarForcing + 0.5) / 3.0);
  const precipNorm = clamp01((metrics.precipitationRate - 680) / 520);
  const transpireNorm = clamp01(variables.reforestationEffort / 100);
  const floodNorm = clamp01(variables.imperviousSurface / 72);
  const pumpNorm = clamp01(variables.groundwaterExtraction / 100);
  const aquiferFill = clamp01(metrics.groundwaterTable / 100);

  // Climate drivers
  const warmingNorm = clamp01(metrics.globalTempAnomaly / 2.2 + variables.fossilFuelEmissions / 18);
  const bloomNorm = clamp01((metrics.algalBloomIndex - 8) / 56);
  const hypoxiaNorm = clamp01((6.5 - metrics.dissolvedOxygen) / 3.8);

  return (
    <svg
      viewBox="0 0 1000 562"
      className="absolute inset-0 w-full h-full pointer-events-none"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="smogWarmGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#78350f" stopOpacity={warmingNorm * 0.45} />
          <stop offset="55%" stopColor="#d97706" stopOpacity={warmingNorm * 0.2} />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="sunBeamGrad" x1="1" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#fef08a" stopOpacity={0.55 * solarNorm} />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="algaeSheen" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4d7c0f" stopOpacity="0.72" />
          <stop offset="65%" stopColor="#84cc16" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#84cc16" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="hypoxiaGlow" cx="55%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#881337" stopOpacity="0.58" />
          <stop offset="65%" stopColor="#e11d48" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#e11d48" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ================= CARBON MODULE ================= */}
      {activeModule === 'carbon' && (
        <g>
          {/* Heavy atmospheric CO2 smog veil */}
          {factoryNorm > 0.03 && (
            <rect
              x="0"
              y="0"
              width="1000"
              height="360"
              fill="#78350f"
              opacity={factoryNorm * 0.34}
            />
          )}

          {/* Twin smokestack plumes + glowing furnace + floating CO2 gas molecules */}
          {factoryNorm > 0.02 && (
            <g>
              <rect
                x="490"
                y="264"
                width="18"
                height="12"
                rx="2"
                fill="#f97316"
                opacity={0.3 + factoryNorm * 0.7}
              />
              <rect
                x="514"
                y="267"
                width="15"
                height="10"
                rx="2"
                fill="#fbbf24"
                opacity={0.25 + factoryNorm * 0.7}
              />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <g key={`plume-${i}`} opacity={0.2 + factoryNorm * 0.75}>
                  <circle
                    cx={504 - i * 14}
                    cy={196 - i * 25}
                    r={7 + factoryNorm * 26 + i * 6}
                    fill={factoryNorm > 0.35 ? '#1c1917' : '#78716c'}
                    className={anim ? 'animate-smoke' : undefined}
                    style={
                      anim
                        ? ({
                            '--smoke-dur': `${Math.max(1.0, 3.0 - factoryNorm * 1.7)}s`,
                            animationDelay: `${i * 0.4}s`,
                          } as React.CSSProperties)
                        : undefined
                    }
                  />
                  <circle
                    cx={526 - i * 12}
                    cy={200 - i * 23}
                    r={6 + factoryNorm * 22 + i * 5}
                    fill={factoryNorm > 0.35 ? '#292524' : '#a8a29e'}
                    className={anim ? 'animate-smoke' : undefined}
                    style={
                      anim
                        ? ({
                            '--smoke-dur': `${Math.max(1.1, 3.2 - factoryNorm * 1.7)}s`,
                            animationDelay: `${i * 0.4 + 0.2}s`,
                          } as React.CSSProperties)
                        : undefined
                    }
                  />
                </g>
              ))}

              {/* Visible rising CO2 gas molecules above factory when emissions rise */}
              {factoryNorm > 0.14 &&
                [
                  { x: 470, y: 150 },
                  { x: 520, y: 120 },
                  { x: 440, y: 105 },
                  { x: 555, y: 148 },
                ]
                  .slice(0, Math.ceil(factoryNorm * 4))
                  .map((pt, idx) => (
                    <g
                      key={`co2-tag-${idx}`}
                      opacity={0.55 + factoryNorm * 0.45}
                      className={anim ? 'animate-smoke' : undefined}
                      style={
                        anim
                          ? ({
                              '--smoke-dur': `${Math.max(1.6, 3.4 - factoryNorm * 1.4)}s`,
                              animationDelay: `${idx * 0.5}s`,
                            } as React.CSSProperties)
                          : undefined
                      }
                    >
                      <rect
                        x={pt.x - 20}
                        y={pt.y - 10}
                        width="40"
                        height="18"
                        rx="9"
                        fill="#1c1917"
                        fillOpacity="0.82"
                        stroke="#fca5a5"
                        strokeWidth="1.2"
                      />
                      <text
                        x={pt.x}
                        y={pt.y + 3}
                        textAnchor="middle"
                        fill="#fecaca"
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        CO₂↑
                      </text>
                    </g>
                  ))}
            </g>
          )}

          {/* Forest canopy lush greenery / O2 shimmer when forested */}
          {forestHealth > 0.3 && (
            <g opacity={(forestHealth - 0.25) * 0.9}>
              <ellipse cx="145" cy="185" rx="135" ry="78" fill="#16a34a" opacity="0.24" />
              <ellipse cx="265" cy="195" rx="90" ry="62" fill="#22c55e" opacity="0.2" />
              {[72, 122, 178, 232, 286].map((cx, i) => (
                <g key={`o2-leaf-${cx}`}>
                  <circle
                    cx={cx}
                    cy={138 + (i % 2) * 32}
                    r={3.5 + forestHealth * 2.5}
                    fill="#bbf7d0"
                    opacity={0.85}
                  />
                  {forestHealth > 0.55 && i % 2 === 0 && (
                    <text
                      x={cx}
                      y={122 + (i % 2) * 32}
                      textAnchor="middle"
                      fill="#dcfce7"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      O₂
                    </text>
                  )}
                </g>
              ))}
            </g>
          )}

          {/* Land clearing / drought dust & wildfire heat stress on left slope */}
          {clearLoss > 0.12 && (
            <g opacity={clearLoss * 0.85}>
              <ellipse cx="170" cy="285" rx="165" ry="75" fill="#78350f" opacity={0.34} />
              {[85, 165, 245].map((ex, i) => (
                <circle
                  key={`ember-${ex}`}
                  cx={ex}
                  cy={240 + i * 25}
                  r={4 + clearLoss * 7}
                  fill="#fb923c"
                  opacity={0.55}
                  className={anim ? 'animate-smoke' : undefined}
                  style={anim ? { animationDelay: `${i * 0.5}s` } : undefined}
                />
              ))}
            </g>
          )}

          {/* Prairie grasslands & deep carbon-storing underground roots */}
          {grassNorm > 0.08 && (
            <g opacity={0.2 + grassNorm * 0.8}>
              {Array.from({ length: 20 }, (_, i) => {
                const gx = 28 + i * 20;
                const gy = 320 + Math.sin(i * 0.7) * 8;
                const h = 11 + grassNorm * 22 + (i % 3) * 4;
                return (
                  <g key={`grass-${gx}`} stroke="#a3e635" strokeWidth="2.3" strokeLinecap="round" fill="none">
                    <path d={`M ${gx} ${gy} Q ${gx - 4} ${gy - h * 0.6} ${gx - 7} ${gy - h}`} />
                    <path
                      d={`M ${gx + 4} ${gy + 2} Q ${gx + 6} ${gy - h * 0.55} ${gx + 9} ${gy - h * 0.92}`}
                      stroke="#bef264"
                    />
                  </g>
                );
              })}

              <ellipse cx="220" cy="430" rx="185" ry="56" fill="#422006" opacity={grassNorm * 0.42} />
              {Array.from({ length: 16 }, (_, i) => {
                const rx = 38 + i * 24;
                const depth = 38 + grassNorm * 86 + (i % 3) * 14;
                return (
                  <path
                    key={`root-${rx}`}
                    d={`M ${rx} 352 Q ${rx - 10} ${352 + depth * 0.45} ${rx + 8} ${352 + depth}`}
                    fill="none"
                    stroke="#d9f99d"
                    strokeWidth={1.3 + grassNorm * 1.4}
                    opacity={0.72}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          )}

          {/* Ocean surface acidification & coral bleaching overlay */}
          {oceanAcidNorm > 0.08 && (
            <g>
              <path
                d="M 585 362 Q 760 352 998 362 L 998 562 L 615 562 Z"
                fill="#cbd5e1"
                opacity={oceanAcidNorm * 0.44}
              />
              {[660, 735, 810, 885].map((bx, i) => (
                <g key={`co2-ocean-${bx}`}>
                  <circle
                    cx={bx}
                    cy={395 + (i % 2) * 28}
                    r={3.5 + oceanAcidNorm * 3.5}
                    fill="#fde68a"
                    opacity={oceanAcidNorm * 0.85}
                  />
                  {oceanAcidNorm > 0.3 && i % 2 === 0 && (
                    <text
                      x={bx}
                      y={422 + (i % 2) * 22}
                      textAnchor="middle"
                      fill="#fef08a"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="monospace"
                      opacity={oceanAcidNorm}
                    >
                      H₂CO₃
                    </text>
                  )}
                </g>
              ))}
            </g>
          )}
        </g>
      )}

      {/* ================= NITROGEN MODULE ================= */}
      {activeModule === 'nitrogen' && (
        <g>
          {/* Clover blossoms + symbiotic Rhizobia NH4+ root nodules */}
          {cloverNorm > 0.06 && (
            <g opacity={0.18 + cloverNorm * 0.82}>
              {[40, 82, 126, 172, 218, 266, 312, 360].map((fx, i) => (
                <g key={`clover-${fx}`}>
                  <circle
                    cx={fx}
                    cy={274 + (i % 3) * 24}
                    r={4 + cloverNorm * 3}
                    fill="#f472b6"
                    opacity={0.9}
                  />
                  <circle
                    cx={fx + 16}
                    cy={290 + ((i + 1) % 3) * 20}
                    r={3 + cloverNorm * 2.5}
                    fill="#fbcfe8"
                    opacity={0.85}
                  />
                </g>
              ))}
              {[64, 104, 144, 192, 242, 292, 336].map((nx, i) => (
                <g key={`nodule-${nx}`}>
                  <circle
                    cx={nx}
                    cy={410 + (i % 3) * 22}
                    r={4.5 + cloverNorm * 4.2}
                    fill="#34d399"
                    opacity={0.85}
                  />
                  <circle
                    cx={nx + 12}
                    cy={436 + (i % 2) * 18}
                    r={3.5 + cloverNorm * 3}
                    fill="#a7f3d0"
                    opacity={0.9}
                  />
                </g>
              ))}
            </g>
          )}

          {/* Missing clover cover: warm bare soil tint on left crop zone */}
          {cloverNorm < 0.45 && (
            <ellipse
              cx="210"
              cy="315"
              rx="230"
              ry="78"
              fill="#78350f"
              opacity={(0.45 - cloverNorm) * 0.85}
            />
          )}

          {/* Synthetic fertilizer granules + downward NO3- leaching streaks */}
          {fertNorm > 0.06 && (
            <g opacity={0.22 + fertNorm * 0.78}>
              {[70, 125, 180, 240, 300, 360, 415].map((lx, i) => (
                <g key={`leach-${lx}`}>
                  <line
                    x1={lx}
                    y1={368}
                    x2={lx + 8}
                    y2={402 + fertNorm * 105}
                    stroke="#facc15"
                    strokeWidth={2.4 + fertNorm * 3.2}
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                  />
                  <circle cx={lx} cy={360 + (i % 2) * 10} r={3 + fertNorm * 2.5} fill="#fef08a" />
                </g>
              ))}
              {fertNorm > 0.35 && (
                <text
                  x="245"
                  y="495"
                  textAnchor="middle"
                  fill="#fef08a"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  NO₃⁻ LEACHING ↓
                </text>
              )}
            </g>
          )}

          {/* Livestock manure / N2O greenhouse gas plumes */}
          {livestockNorm > 0.12 && (
            <g opacity={livestockNorm * 0.85}>
              {[330, 390, 445].map((px, i) => (
                <g key={`n2o-${px}`}>
                  <circle
                    cx={px}
                    cy={245 - i * 10}
                    r={7 + livestockNorm * 11}
                    fill="#fb923c"
                    className={anim ? 'animate-smoke' : undefined}
                    style={anim ? { animationDelay: `${i * 0.55}s` } : undefined}
                  />
                  {livestockNorm > 0.45 && i === 1 && (
                    <text
                      x={px}
                      y={215}
                      textAnchor="middle"
                      fill="#fed7aa"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      N₂O↑
                    </text>
                  )}
                </g>
              ))}
            </g>
          )}

          {/* Healthy riparian wetland reeds & N2 denitrification bubbles */}
          {wetlandNorm > 0.25 && (
            <g opacity={wetlandNorm * 0.95}>
              {[558, 584, 610, 644, 674, 706].map((rx, i) => (
                <path
                  key={`reed-${rx}`}
                  d={`M ${rx} ${352 + (i % 2) * 28} Q ${rx - 3} ${322 + (i % 2) * 28} ${rx + 2} ${308 + (i % 2) * 28}`}
                  stroke="#4ade80"
                  strokeWidth={2.8}
                  fill="none"
                  strokeLinecap="round"
                />
              ))}
              {[592, 626, 658, 692].map((bx, idx) => (
                <g key={`n2-${bx}`}>
                  <circle
                    cx={bx}
                    cy={298 - (idx % 2) * 14}
                    r={4 + wetlandNorm * 3}
                    fill="#5eead4"
                    className={anim ? 'animate-smoke' : undefined}
                    style={anim ? { animationDelay: `${idx * 0.45}s` } : undefined}
                  />
                  {wetlandNorm > 0.55 && idx % 2 === 0 && (
                    <text
                      x={bx}
                      y={274 - (idx % 2) * 14}
                      textAnchor="middle"
                      fill="#99f6e4"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      N₂↑
                    </text>
                  )}
                </g>
              ))}
            </g>
          )}

          {/* Dynamic emerald algal bloom sheen spreading across estuary */}
          {bloomNorm > 0.06 && (
            <g opacity={bloomNorm * 0.95}>
              <ellipse
                cx="875"
                cy="310"
                rx={85 + bloomNorm * 85}
                ry={38 + bloomNorm * 34}
                fill="url(#algaeSheen)"
              />
              <ellipse
                cx="705"
                cy="365"
                rx={55 + bloomNorm * 55}
                ry={25 + bloomNorm * 24}
                fill="url(#algaeSheen)"
              />
            </g>
          )}
        </g>
      )}

      {/* ================= PHOSPHORUS MODULE ================= */}
      {activeModule === 'phosphorus' && (
        <g>
          {/* Open-pit quarry dust clouds on left cliff */}
          {miningNorm > 0.06 && (
            <g opacity={miningNorm * 0.9}>
              {[80, 140, 200].map((qx, i) => (
                <ellipse
                  key={`dust-${qx}`}
                  cx={qx}
                  cy={142 + i * 38}
                  rx={40 + miningNorm * 44}
                  ry={16 + miningNorm * 16}
                  fill="#e7e5e4"
                  className={anim ? 'animate-smoke' : undefined}
                  style={anim ? { animationDelay: `${i * 0.55}s` } : undefined}
                />
              ))}
            </g>
          )}

          {/* Hillside green grass terrace buffer strips when erosion control is high */}
          {bufferHealth > 0.3 && (
            <g opacity={(bufferHealth - 0.25) * 0.92}>
              {[135, 175, 215, 255].map((ty, i) => (
                <path
                  key={`terrace-${ty}`}
                  d={`M ${355 + i * 18} ${ty} Q ${480 + i * 12} ${ty - 14} ${615 - i * 12} ${ty + 12}`}
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth={4 + bufferHealth * 3.5}
                  strokeLinecap="round"
                  opacity={0.65}
                />
              ))}
            </g>
          )}

          {/* Muddy waterfall & erosion runoff when erosion control is low or land cleared */}
          {erosionRisk > 0.1 && (
            <g opacity={erosionRisk * 0.9}>
              <path
                d="M 322 140 Q 385 245 480 415"
                fill="none"
                stroke="#a16207"
                strokeWidth={10 + erosionRisk * 18}
                strokeLinecap="round"
                opacity={0.65}
              />
              <ellipse
                cx="735"
                cy="300"
                rx={70 + erosionRisk * 55}
                ry={32 + erosionRisk * 22}
                fill="#92400e"
                opacity={0.44}
              />
            </g>
          )}

          {/* Detergent & wastewater white foam plume entering coastal delta */}
          {detergentNorm > 0.06 && (
            <g opacity={0.25 + detergentNorm * 0.75}>
              {[685, 718, 750, 782, 815].map((fx, i) => (
                <ellipse
                  key={`foam-${fx}`}
                  cx={fx}
                  cy={290 + Math.sin(i * 1.1) * 18}
                  rx={14 + detergentNorm * 22}
                  ry={6 + detergentNorm * 8}
                  fill="#f8fafc"
                  opacity={0.82}
                />
              ))}
            </g>
          )}

          {/* Coastal delta algal bloom & seafloor phosphate burial specks */}
          {(bloomNorm > 0.06 || detergentNorm > 0.12) && (
            <ellipse
              cx="855"
              cy="315"
              rx={85 + Math.max(bloomNorm, detergentNorm) * 85}
              ry={40 + Math.max(bloomNorm, detergentNorm) * 38}
              fill="url(#algaeSheen)"
            />
          )}
          {[715, 770, 825, 880, 935].map((sx, i) => (
            <circle
              key={`sed-${sx}`}
              cx={sx}
              cy={445 + (i % 3) * 20}
              r={3 + Math.max(miningNorm, detergentNorm) * 3.5}
              fill="#d8b4fe"
              opacity={0.45 + Math.max(miningNorm, detergentNorm) * 0.5}
            />
          ))}
        </g>
      )}

      {/* ================= WATER MODULE ================= */}
      {activeModule === 'water' && (
        <g>
          {/* Radiant golden sunbeams in top-right sky driven by Solar Heat */}
          {solarNorm > 0.08 && (
            <g opacity={0.2 + solarNorm * 0.8}>
              <polygon points="1000,0 740,220 855,260 1000,95" fill="url(#sunBeamGrad)" />
              <polygon points="1000,0 610,145 705,205 1000,40" fill="url(#sunBeamGrad)" />
              <circle
                cx="965"
                cy="24"
                r={24 + solarNorm * 20}
                fill="#fef08a"
                opacity={0.45 + solarNorm * 0.5}
              />
            </g>
          )}

          {/* Ocean evaporation H2O(g) vapor columns driven by solar forcing */}
          {solarNorm > 0.1 && (
            <g opacity={0.22 + solarNorm * 0.78}>
              {[775, 840, 905, 955].map((vx, i) => (
                <g key={`evap-${vx}`}>
                  <path
                    d={`M ${vx} 348 Q ${vx - 14} 280 ${vx + 10} 215 T ${vx} 140`}
                    fill="none"
                    stroke="#e0f2fe"
                    strokeWidth={3 + solarNorm * 4}
                    strokeLinecap="round"
                    className={anim ? 'animate-smoke' : undefined}
                    style={anim ? { animationDelay: `${i * 0.4}s` } : undefined}
                  />
                  {solarNorm > 0.45 && i % 2 === 0 && (
                    <text
                      x={vx}
                      y={195}
                      textAnchor="middle"
                      fill="#e0f2fe"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      H₂O↑
                    </text>
                  )}
                </g>
              ))}
            </g>
          )}

          {/* Falling rain streaks across mountain storm clouds */}
          {precipNorm > 0.06 && (
            <g opacity={0.22 + precipNorm * 0.78}>
              {[70, 120, 170, 220, 270, 320, 370, 420, 470, 520].map((rx, idx) => (
                <line
                  key={`rain-${rx}`}
                  x1={rx}
                  y1={80 + (idx % 3) * 16}
                  x2={rx - 12}
                  y2={132 + (idx % 3) * 16}
                  stroke="#e0f2fe"
                  strokeWidth={1.8 + precipNorm * 1.8}
                  className={anim ? 'animate-rain' : undefined}
                  style={
                    anim
                      ? ({
                          '--rain-dur': `${Math.max(0.45, 1.25 - precipNorm * 0.65)}s`,
                          animationDelay: `${idx * 0.1}s`,
                        } as React.CSSProperties)
                      : undefined
                  }
                />
              ))}
            </g>
          )}

          {/* Forest transpiration vapor plumes on left slope */}
          {transpireNorm > 0.2 && (
            <g opacity={transpireNorm * 0.85}>
              {[75, 130, 185, 240].map((tx, i) => (
                <ellipse
                  key={`transp-${tx}`}
                  cx={tx}
                  cy={245 - i * 8}
                  rx={14 + transpireNorm * 14}
                  ry={26 + transpireNorm * 26}
                  fill="#f0fdf4"
                  className={anim ? 'animate-smoke' : undefined}
                  style={anim ? { animationDelay: `${i * 0.45}s` } : undefined}
                />
              ))}
            </g>
          )}

          {/* Urban flood & muddy surge streaks along river valley */}
          {floodNorm > 0.1 && (
            <g opacity={floodNorm * 0.9}>
              <path
                d="M 215 280 Q 395 342 745 365"
                fill="none"
                stroke="#d97706"
                strokeWidth={8 + floodNorm * 18}
                strokeLinecap="round"
                opacity={0.62}
              />
              <ellipse
                cx="755"
                cy="368"
                rx={65 + floodNorm * 65}
                ry={26 + floodNorm * 24}
                fill="#b45309"
                opacity={0.5}
              />
            </g>
          )}

          {/* Underground aquifer glowing saturation vs well pumping draw shafts */}
          {aquiferFill > 0.3 && (
            <rect
              x="25"
              y="445"
              width="790"
              height="95"
              rx="18"
              fill="#0ea5e9"
              opacity={(aquiferFill - 0.25) * 0.3}
            />
          )}
          {pumpNorm > 0.12 && (
            <g opacity={0.3 + pumpNorm * 0.7}>
              {[230, 445, 625].map((wx) => (
                <g key={`pump-${wx}`}>
                  <line
                    x1={wx}
                    y1="365"
                    x2={wx}
                    y2="498"
                    stroke="#f97316"
                    strokeWidth={2.5 + pumpNorm * 2}
                    strokeDasharray="5 4"
                  />
                  <polygon points={`${wx},352 ${wx - 7},370 ${wx + 7},370`} fill="#fb923c" />
                </g>
              ))}
            </g>
          )}
        </g>
      )}

      {/* ================= CLIMATE IMPACT MODULE ================= */}
      {activeModule === 'climate' && (
        <g>
          {/* Global warming atmospheric heat band */}
          {warmingNorm > 0.05 && (
            <rect x="0" y="0" width="1000" height="365" fill="url(#smogWarmGlow)" />
          )}

          {/* Forest canopy green highlight when reforestation is high */}
          {transpireNorm > 0.4 && (
            <ellipse
              cx="275"
              cy="255"
              rx="165"
              ry="80"
              fill="#16a34a"
              opacity={(transpireNorm - 0.35) * 0.34}
            />
          )}

          {/* River & coastal bay algal bloom overlay */}
          {bloomNorm > 0.06 && (
            <g opacity={bloomNorm * 0.95}>
              <ellipse
                cx="595"
                cy="355"
                rx={80 + bloomNorm * 58}
                ry={28 + bloomNorm * 24}
                fill="url(#algaeSheen)"
              />
              <ellipse
                cx="835"
                cy="340"
                rx={105 + bloomNorm * 90}
                ry={60 + bloomNorm * 52}
                fill="url(#algaeSheen)"
              />
            </g>
          )}

          {/* Hypoxic dead-zone warning shimmer in bottom-right ocean */}
          {hypoxiaNorm > 0.08 && (
            <g>
              <ellipse
                cx="845"
                cy="415"
                rx={95 + hypoxiaNorm * 85}
                ry={52 + hypoxiaNorm * 45}
                fill="url(#hypoxiaGlow)"
              />
              {hypoxiaNorm > 0.45 && (
                <text
                  x="845"
                  y="422"
                  textAnchor="middle"
                  fill="#fecdd3"
                  fontSize="11"
                  fontWeight="800"
                  fontFamily="monospace"
                >
                  O₂ ↓↓ DEAD ZONE
                </text>
              )}
            </g>
          )}
        </g>
      )}
    </svg>
  );
};
