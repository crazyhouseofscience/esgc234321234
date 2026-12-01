import React, { useEffect, useState } from 'react';
import { BookOpen, Info, Mountain, Eye, EyeOff, Route, Sun } from 'lucide-react';
import { LEARNING_MODULES } from '../simulation/engine';
import { MODULE_MAP_CONFIGS } from '../simulation/modulesMap';
import {
  MODULE_ES,
  NODE_ES,
  PATHWAY_ES,
  getLiveSceneCaptionText,
  translateRateText,
  type Language,
} from '../i18n/translations';
import { DynamicSceneEffects } from './DynamicSceneEffects';
import { NodeInfoModal } from './NodeInfoModal';
import type {
  LearningModuleId,
  SimulationMetrics,
  SimulationVariables,
} from '../types/simulation';

interface WatershedStageProps {
  activeModule: LearningModuleId;
  metrics: SimulationMetrics;
  variables: SimulationVariables;
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  showDescriptors: boolean;
  onToggleDescriptors: () => void;
  onOpenGuide?: () => void;
  language: Language;
}

interface PhotographicZoneLayer {
  id: string;
  opacity: number;
  maskImage: string;
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function getPhotographicZones(
  mod: LearningModuleId,
  m: SimulationMetrics,
  v: SimulationVariables
): PhotographicZoneLayer[] {
  if (mod === 'carbon') {
    const factorySmoke = clamp01(Math.pow(Math.max(0, v.fossilFuelEmissions - 0.5) / 10, 0.68));
    const forestLoss = clamp01(
      (Math.max(0, v.deforestationRate - 4) * 1.35 +
        Math.max(0, 60 - v.reforestationEffort) * 0.75 +
        Math.max(0, 75 - v.grasslandCover) * 0.45) /
        80
    );
    const oceanAcid = clamp01(
      Math.max(0, 8.19 - m.oceanPH) / 0.18 + Math.max(0, v.fossilFuelEmissions - 1.5) / 18
    );

    return [
      {
        id: 'carbon-sky-smog',
        opacity: factorySmoke,
        maskImage:
          'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.98) 46%, rgba(0,0,0,0) 76%)',
      },
      {
        id: 'carbon-forest-soil',
        opacity: forestLoss,
        maskImage:
          'radial-gradient(ellipse 68% 88% at 24% 62%, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 96%)',
      },
      {
        id: 'carbon-ocean-bleach',
        opacity: oceanAcid,
        maskImage:
          'radial-gradient(ellipse 56% 62% at 83% 74%, rgba(0,0,0,1) 52%, rgba(0,0,0,0) 96%)',
      },
    ];
  }

  if (mod === 'nitrogen') {
    const soilLeach = clamp01(
      Math.pow(
        (Math.max(0, v.syntheticFertilizer - 8) / 115) * 0.8 +
          (Math.max(0, v.livestockDensity - 14) / 80) * 0.65,
        0.72
      )
    );
    const wetlandLoss = clamp01(Math.max(0, 84 - v.wetlandBuffer) / 62);
    const estuaryBloom = clamp01(
      Math.max(0, m.algalBloomIndex - 10) / 48 +
        Math.max(0, v.syntheticFertilizer - 15) / 135 +
        Math.max(0, v.livestockDensity - 20) / 140 -
        Math.max(0, v.wetlandBuffer - 40) / 200
    );

    return [
      {
        id: 'nitrogen-soil-leach',
        opacity: soilLeach,
        maskImage:
          'radial-gradient(ellipse 62% 52% at 32% 83%, rgba(0,0,0,1) 52%, rgba(0,0,0,0) 96%)',
      },
      {
        id: 'nitrogen-wetland-drain',
        opacity: wetlandLoss,
        maskImage:
          'radial-gradient(ellipse 40% 54% at 62% 58%, rgba(0,0,0,1) 54%, rgba(0,0,0,0) 96%)',
      },
      {
        id: 'nitrogen-estuary-bloom',
        opacity: estuaryBloom,
        maskImage:
          'radial-gradient(ellipse 46% 54% at 86% 56%, rgba(0,0,0,1) 56%, rgba(0,0,0,0) 96%)',
      },
    ];
  }

  if (mod === 'phosphorus') {
    const quarry = clamp01(Math.pow(Math.max(0, v.phosphateMining - 2) / 26, 0.7));
    const erosion = clamp01(
      Math.max(0, 78 - v.erosionControl) / 62 + Math.max(0, v.deforestationRate - 6) / 85
    );
    const deltaBloom = clamp01(
      Math.max(0, v.wastewaterPhosphates - 5) / 68 +
        Math.max(0, 78 - v.erosionControl) / 120 +
        Math.max(0, m.algalBloomIndex - 10) / 48 +
        Math.max(0, v.phosphateMining - 4) / 70
    );

    return [
      {
        id: 'phosphorus-quarry',
        opacity: quarry,
        maskImage:
          'radial-gradient(ellipse 42% 82% at 16% 45%, rgba(0,0,0,1) 56%, rgba(0,0,0,0) 96%)',
      },
      {
        id: 'phosphorus-erosion',
        opacity: erosion,
        maskImage:
          'radial-gradient(ellipse 46% 64% at 50% 42%, rgba(0,0,0,1) 54%, rgba(0,0,0,0) 96%)',
      },
      {
        id: 'phosphorus-delta-bloom',
        opacity: deltaBloom,
        maskImage:
          'radial-gradient(ellipse 52% 76% at 84% 64%, rgba(0,0,0,1) 55%, rgba(0,0,0,0) 96%)',
      },
    ];
  }

  if (mod === 'water') {
    const snowMelt = clamp01(
      Math.max(0, 94 - m.snowpackVolume) / 48 + Math.max(0, v.solarForcing) / 2.2
    );
    const pavedFlood = clamp01(
      Math.pow(Math.max(0, v.imperviousSurface - 5) / 55, 0.7) +
        Math.max(0, 58 - v.reforestationEffort) / 85
    );
    const aquiferDrain = clamp01(
      Math.max(0, 90 - m.groundwaterTable) / 50 +
        Math.max(0, v.groundwaterExtraction - 10) / 78 +
        Math.max(0, v.imperviousSurface - 10) / 130
    );

    return [
      {
        id: 'water-snow-melt',
        opacity: snowMelt,
        maskImage:
          'radial-gradient(ellipse 52% 46% at 24% 28%, rgba(0,0,0,1) 54%, rgba(0,0,0,0) 96%)',
      },
      {
        id: 'water-urban-flood',
        opacity: pavedFlood,
        maskImage:
          'radial-gradient(ellipse 68% 52% at 46% 58%, rgba(0,0,0,1) 56%, rgba(0,0,0,0) 96%)',
      },
      {
        id: 'water-aquifer-drain',
        opacity: aquiferDrain,
        maskImage:
          'linear-gradient(0deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.98) 23%, rgba(0,0,0,0) 37%)',
      },
    ];
  }

  // Climate & Coupled Impact — 0.0 at baseline, dramatic full-scene shift across all drivers
  const warmingHaze = clamp01(
    Math.max(0, m.globalTempAnomaly - 0.1) / 1.9 +
      Math.max(0, v.fossilFuelEmissions - 0.6) / 12 +
      Math.max(0, v.solarForcing) / 3.0
  );
  const snowMelt = clamp01(
    Math.max(0, 94 - m.snowpackVolume) / 48 +
      Math.max(0, v.fossilFuelEmissions - 1.0) / 18 +
      Math.max(0, v.solarForcing) / 2.6
  );
  const forestLoss = clamp01(
    Math.max(0, v.deforestationRate - 4) / 62 + Math.max(0, 60 - v.reforestationEffort) / 55
  );
  const coastalBloom = clamp01(
    Math.max(0, v.syntheticFertilizer - 8) / 110 +
      Math.max(0, v.phosphateMining - 3) / 28 +
      Math.max(0, v.wastewaterPhosphates - 6) / 80 +
      Math.max(0, m.algalBloomIndex - 10) / 45
  );
  const aquiferDrain = clamp01(
    Math.max(0, v.imperviousSurface - 5) / 62 +
      Math.max(0, v.groundwaterExtraction - 10) / 80 +
      Math.max(0, 90 - m.groundwaterTable) / 50
  );

  return [
    {
      id: 'climate-sky-haze',
      opacity: warmingHaze,
      maskImage:
        'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.95) 38%, rgba(0,0,0,0) 62%)',
    },
    {
      id: 'climate-snow-melt',
      opacity: snowMelt,
      maskImage:
        'radial-gradient(ellipse 38% 42% at 18% 22%, rgba(0,0,0,1) 56%, rgba(0,0,0,0) 96%)',
    },
    {
      id: 'climate-forest-clear',
      opacity: forestLoss,
      maskImage:
        'radial-gradient(ellipse 44% 52% at 32% 48%, rgba(0,0,0,1) 54%, rgba(0,0,0,0) 96%)',
    },
    {
      id: 'climate-coastal-bloom',
      opacity: coastalBloom,
      maskImage:
        'radial-gradient(ellipse 58% 62% at 78% 58%, rgba(0,0,0,1) 56%, rgba(0,0,0,0) 96%)',
    },
    {
      id: 'climate-aquifer-drain',
      opacity: aquiferDrain,
      maskImage:
        'linear-gradient(0deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.97) 21%, rgba(0,0,0,0) 34%)',
    },
  ];
}

function getBackdropFilterStyle(
  mod: LearningModuleId,
  m: SimulationMetrics,
  v: SimulationVariables
): string {
  let sat = 1.04;
  let sepia = 0;
  let bright = 1.0;
  let contrast = 1.02;

  if (mod === 'carbon') {
    const greenBoost = (v.reforestationEffort + v.grasslandCover - 120) / 300;
    const haze = clamp01(v.fossilFuelEmissions / 16);
    const clear = clamp01(v.deforestationRate / 100);
    sat = Math.max(0.76, 1.04 + greenBoost - haze * 0.22 - clear * 0.14);
    sepia = haze * 0.34 + clear * 0.12;
    bright = 1.0 - haze * 0.08;
    contrast = 1.02 + haze * 0.1;
  } else if (mod === 'nitrogen') {
    const lush = (v.legumeCoverCrops + v.wetlandBuffer - 130) / 280;
    const overload = clamp01((v.syntheticFertilizer + v.livestockDensity * 1.5) / 260);
    sat = Math.max(0.84, 1.05 + lush);
    sepia = overload * 0.14;
    contrast = 1.02 + overload * 0.06;
  } else if (mod === 'phosphorus') {
    const green = (v.erosionControl - 70) / 240;
    const mud = clamp01((100 - v.erosionControl + v.phosphateMining * 2) / 170);
    sat = Math.max(0.84, 1.04 + green);
    sepia = mud * 0.16;
    contrast = 1.02 + mud * 0.06;
  } else if (mod === 'water') {
    const sun = clamp01((v.solarForcing + 0.5) / 3.0);
    bright = 0.92 + sun * 0.16;
    sat = Math.max(
      0.8,
      1.04 + (v.reforestationEffort - 50) / 300 - v.imperviousSurface / 280
    );
    sepia = Math.max(0, v.solarForcing / 14);
  } else {
    const warm = clamp01(m.globalTempAnomaly / 2.2 + v.fossilFuelEmissions / 18);
    sat = Math.max(0.8, 1.05 - warm * 0.22 + (v.reforestationEffort - 50) / 320);
    sepia = warm * 0.32;
    contrast = 1.02 + warm * 0.08;
  }

  return `saturate(${sat.toFixed(2)}) sepia(${sepia.toFixed(2)}) brightness(${bright.toFixed(2)}) contrast(${contrast.toFixed(2)})`;
}

function getLiveNodeMetricChip(
  nodeId: string,
  m: SimulationMetrics,
  v: SimulationVariables,
  isEs: boolean
): { text: string; tone: 'neutral' | 'good' | 'warn' | 'alert' } {
  const yr = isEs ? 'año' : 'yr';
  switch (nodeId) {
    case 'c_atmosphere':
      return {
        text: `CO₂: ${m.atmosphericCO2.toFixed(0)} ppm`,
        tone: m.atmosphericCO2 >= 420 ? 'alert' : m.atmosphericCO2 >= 340 ? 'warn' : 'good',
      };
    case 'c_forest':
      return {
        text: `C₆H₁₂O₆ · ${m.photosynthesisFlux.toFixed(0)} GtC/${yr}`,
        tone: m.photosynthesisFlux >= 115 ? 'good' : m.photosynthesisFlux >= 90 ? 'warn' : 'alert',
      };
    case 'c_animals':
      return {
        text: `${m.terrestrialBiomassC.toFixed(0)} GtC · ${isEs ? 'Tala' : 'Clear'} ${v.deforestationRate}%`,
        tone: v.deforestationRate >= 45 ? 'alert' : v.deforestationRate >= 20 ? 'warn' : 'neutral',
      };
    case 'c_soil':
      return {
        text: `${isEs ? 'Suelo' : 'Soil'}: ${m.soilOrganicC.toFixed(0)} GtC`,
        tone: v.grasslandCover >= 65 ? 'good' : v.grasslandCover < 35 ? 'warn' : 'neutral',
      };
    case 'c_fossil':
      return {
        text: `CO₂↑ ${v.fossilFuelEmissions.toFixed(1)} GtC/${yr}`,
        tone: v.fossilFuelEmissions >= 8 ? 'alert' : v.fossilFuelEmissions >= 3 ? 'warn' : 'good',
      };
    case 'c_ocean':
      return {
        text: `pH ${m.oceanPH.toFixed(2)} · ${m.oceanCarbonUptake.toFixed(1)} GtC/${yr}`,
        tone: m.oceanPH < 8.05 ? 'alert' : m.oceanPH < 8.13 ? 'warn' : 'good',
      };

    case 'n_atmosphere':
      return {
        text: `78% N₂ · N₂O: ${m.nitrousOxideFlux.toFixed(2)} Mt`,
        tone: m.nitrousOxideFlux >= 3.2 ? 'alert' : m.nitrousOxideFlux >= 2.0 ? 'warn' : 'good',
      };
    case 'n_legumes':
      return {
        text: `NH₄⁺: ${m.nFixationFlux.toFixed(0)} MtN/${yr}`,
        tone: v.legumeCoverCrops >= 50 ? 'good' : 'neutral',
      };
    case 'n_soil':
      return {
        text: `NO₃⁻: ${m.soilNitrate.toFixed(0)} mg/kg`,
        tone: m.soilNitrate >= 45 ? 'alert' : m.soilNitrate >= 25 ? 'warn' : 'good',
      };
    case 'n_animals':
      return {
        text: `${isEs ? 'Ganado' : 'Stock'} ${v.livestockDensity}% · ADN`,
        tone: v.livestockDensity >= 65 ? 'alert' : v.livestockDensity >= 35 ? 'warn' : 'neutral',
      };
    case 'n_wetland':
      return {
        text: `N₂↑: ${m.denitrificationFlux.toFixed(0)} MtN/${yr}`,
        tone: v.wetlandBuffer >= 60 ? 'good' : v.wetlandBuffer >= 35 ? 'warn' : 'alert',
      };
    case 'n_estuary':
      return {
        text: `NO₃⁻ ${m.aquaticNitrateLoad.toFixed(1)} mg/L · O₂ ${m.dissolvedOxygen.toFixed(1)}`,
        tone: m.aquaticNitrateLoad >= 5 ? 'alert' : m.aquaticNitrateLoad >= 2.8 ? 'warn' : 'good',
      };

    case 'p_rock':
      return {
        text: `PO₄³⁻: ${m.pWeatheringAndMiningFlux.toFixed(1)} MtP/${yr}`,
        tone: v.phosphateMining >= 20 ? 'alert' : v.phosphateMining >= 8 ? 'warn' : 'good',
      };
    case 'p_soil':
      return {
        text: `${isEs ? 'Escorr.' : 'Runoff'} ${m.pRunoffFlux.toFixed(1)} MtP/${yr}`,
        tone: v.erosionControl < 45 ? 'alert' : v.erosionControl < 65 ? 'warn' : 'good',
      };
    case 'p_life':
      return {
        text: `ADN/ATP · ${isEs ? 'Tala' : 'Clear'} ${v.deforestationRate}%`,
        tone: v.deforestationRate >= 45 ? 'warn' : 'good',
      };
    case 'p_estuary':
      return {
        text: `PO₄³⁻ ${m.reactivePhosphate.toFixed(0)} ug/L · ${isEs ? 'Algas' : 'Bloom'} ${m.algalBloomIndex.toFixed(0)}`,
        tone: m.reactivePhosphate >= 55 ? 'alert' : m.reactivePhosphate >= 30 ? 'warn' : 'good',
      };
    case 'p_sediment':
      return {
        text: `${m.sedimentPhosphatePool.toFixed(0)} MtP (0% ${isEs ? 'Gas' : 'Gas'})`,
        tone: 'neutral',
      };

    case 'w_clouds':
      return {
        text: `${isEs ? 'Lluvia' : 'Rain'} ${m.precipitationRate.toFixed(0)} · Evap ${m.evaporationFlux.toFixed(0)}`,
        tone: v.solarForcing >= 2.0 ? 'warn' : 'good',
      };
    case 'w_snow':
      return {
        text: `${isEs ? 'Nieve' : 'Snow'} ${m.snowpackVolume.toFixed(0)}% · Transp ${m.transpirationFlux.toFixed(0)}`,
        tone: m.snowpackVolume < 50 ? 'alert' : m.snowpackVolume < 75 ? 'warn' : 'good',
      };
    case 'w_valley':
      return {
        text: `${isEs ? 'Escorr.' : 'Runoff'} ${m.surfaceRunoff.toFixed(0)} · Inf ${m.infiltrationFlux.toFixed(0)}`,
        tone: v.imperviousSurface >= 50 ? 'alert' : v.imperviousSurface >= 25 ? 'warn' : 'good',
      };
    case 'w_aquifer':
      return {
        text: `${isEs ? 'Acuífero' : 'Aquifer'} ${m.groundwaterTable.toFixed(0)}%`,
        tone: m.groundwaterTable < 45 ? 'alert' : m.groundwaterTable < 70 ? 'warn' : 'good',
      };
    case 'w_ocean':
      return {
        text: `97% H₂O · Evap ${m.evaporationFlux.toFixed(0)} mm`,
        tone: 'neutral',
      };

    case 'cl_atmosphere':
      return {
        text: `CO₂ ${m.atmosphericCO2.toFixed(0)} ppm · ${m.globalTempAnomaly >= 0 ? '+' : ''}${m.globalTempAnomaly.toFixed(2)}°C`,
        tone: m.globalTempAnomaly >= 1.8 ? 'alert' : m.globalTempAnomaly >= 0.8 ? 'warn' : 'good',
      };
    case 'cl_snow':
      return {
        text: `${isEs ? 'Nieve' : 'Snow'} ${m.snowpackVolume.toFixed(0)}%`,
        tone: m.snowpackVolume < 50 ? 'alert' : m.snowpackVolume < 75 ? 'warn' : 'good',
      };
    case 'cl_forest':
      return {
        text: `${m.photosynthesisFlux.toFixed(0)} GtC/${yr} · ${m.terrestrialBiomassC.toFixed(0)} GtC`,
        tone: m.photosynthesisFlux < 95 ? 'alert' : m.photosynthesisFlux < 112 ? 'warn' : 'good',
      };
    case 'cl_farmland':
      return {
        text: `NO₃⁻ ${m.aquaticNitrateLoad.toFixed(1)} · PO₄³⁻ ${m.reactivePhosphate.toFixed(0)}`,
        tone: m.algalBloomIndex >= 45 ? 'alert' : m.algalBloomIndex >= 25 ? 'warn' : 'good',
      };
    case 'cl_estuary':
      return {
        text: `O₂ ${m.dissolvedOxygen.toFixed(1)} mg/L · pH ${m.oceanPH.toFixed(2)}`,
        tone: m.dissolvedOxygen < 4.5 ? 'alert' : m.dissolvedOxygen < 6.5 ? 'warn' : 'good',
      };
    default:
      return { text: '', tone: 'neutral' };
  }
}

export const WatershedStage: React.FC<WatershedStageProps> = ({
  activeModule,
  metrics,
  variables,
  selectedNodeId,
  onSelectNode,
  showDescriptors,
  onToggleDescriptors,
  onOpenGuide,
  language,
}) => {
  const [backdropError, setBackdropError] = useState(false);
  const [activePathwayId, setActivePathwayId] = useState<string | null>(null);
  const [inspectedModalNodeId, setInspectedModalNodeId] = useState<string | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    setBackdropError(false);
    setActivePathwayId(null);
    setInspectedModalNodeId(null);
  }, [activeModule]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const isEs = language === 'es';
  const moduleMeta =
    LEARNING_MODULES.find((m) => m.id === activeModule) ?? LEARNING_MODULES[0];
  const modEs = MODULE_ES[activeModule];
  const mapConfig = MODULE_MAP_CONFIGS[activeModule];

  const selectedNode =
    mapConfig.nodes.find((n) => n.id === selectedNodeId) ?? mapConfig.nodes[0];

  const inspectedModalNode =
    inspectedModalNodeId
      ? mapConfig.nodes.find((n) => n.id === inspectedModalNodeId) ?? null
      : null;

  const inspectedPathway =
    mapConfig.pathways.find((p) => p.id === activePathwayId) ?? null;

  const zoneLayers = getPhotographicZones(activeModule, metrics, variables);
  const backdropFilter = getBackdropFilterStyle(activeModule, metrics, variables);
  const liveSceneCaption = getLiveSceneCaptionText(activeModule, metrics, variables, language);

  return (
    <div className="flex flex-col flex-1 min-h-0 border border-slate-200 bg-white rounded-xl overflow-hidden shadow-xs">
      {/* Slim Single-Row Stage Header */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-slate-200 bg-slate-50/90 shrink-0">
        <div className="min-w-0 flex-1 text-sm font-bold text-slate-950 truncate">
          {moduleMeta.step}. {isEs ? modEs.title : moduleMeta.title}
          {showDescriptors && (
            <span className="hidden xl:inline font-medium text-xs text-slate-600">
              {' '}
              — {isEs ? modEs.coreQuestion : moduleMeta.coreQuestion}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenGuide && (
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-700" />
              <span>{isEs ? 'Guía del Ciclo' : 'Cycle Guide'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleDescriptors}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showDescriptors
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            {showDescriptors ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>
              {isEs
                ? `Etiquetas: ${showDescriptors ? 'Sí' : 'No'}`
                : `Labels: ${showDescriptors ? 'On' : 'Off'}`}
            </span>
          </button>
        </div>
      </div>

      {/* Maximized Multi-Layer Photorealistic Interactive Map Canvas */}
      <div className="relative flex-1 min-h-[340px] bg-slate-900 overflow-hidden select-none">
        {!backdropError ? (
          <>
            {/* Base Equilibrium Photograph */}
            <img
              src={mapConfig.backdropSrc}
              alt={mapConfig.backdropAlt}
              referrerPolicy="no-referrer"
              onError={() => setBackdropError(true)}
              className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-200"
              style={{ filter: backdropFilter }}
            />

            {/* Independent Zonal Photorealistic Transformation Layers */}
            {zoneLayers.map((zone) => (
              <img
                key={zone.id}
                src={mapConfig.perturbedSrc}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-all duration-200"
                style={{
                  opacity: zone.opacity,
                  maskImage: zone.maskImage,
                  WebkitMaskImage: zone.maskImage,
                  filter: backdropFilter,
                }}
              />
            ))}
          </>
        ) : (
          <div className="w-full h-full bg-gradient-to-b from-sky-200 via-emerald-100 to-slate-800 flex items-center justify-center">
            <div className="text-center text-slate-700">
              <Mountain className="w-10 h-10 mx-auto mb-2 opacity-60" />
              <p className="text-sm font-medium">{isEs ? modEs.title : moduleMeta.title}</p>
            </div>
          </div>
        )}

        {/* Subtle Animated Motion Accents (Smokestack wisps, N2 bubbles, Rain) */}
        <DynamicSceneEffects
          activeModule={activeModule}
          metrics={metrics}
          variables={variables}
          prefersReducedMotion={prefersReducedMotion}
        />

        {/* Compact Top-Left Live Visual State Pill */}
        <div className="absolute left-2.5 top-2 px-2.5 py-1 rounded-md bg-slate-950/85 border border-white/20 text-slate-100 text-[11px] font-semibold shadow-md pointer-events-none z-20 backdrop-blur-xs">
          {isEs ? 'Estado Visual:' : 'Visual State:'}{' '}
          <span className="text-sky-300">{liveSceneCaption}</span>
        </div>

        {/* High-Contrast SVG Directional Pathways & Traveling Molecule Beads */}
        <svg
          viewBox="0 0 1000 562"
          className="absolute inset-0 w-full h-full pointer-events-none"
          preserveAspectRatio="none"
        >
          <defs>
            {mapConfig.pathways.map((p) => (
              <marker
                key={`marker-${p.id}`}
                id={`arrow-${p.id}`}
                viewBox="0 0 10 10"
                refX="6.5"
                refY="5"
                markerUnits="strokeWidth"
                markerWidth="3.8"
                markerHeight="3.8"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 8.5 5 L 0 9 z" fill={p.color} stroke="#0f172a" strokeWidth="0.9" />
              </marker>
            ))}
          </defs>

          {mapConfig.pathways.map((p) => {
            const intensity = Math.max(0, Math.min(1.6, p.getRateNorm(metrics, variables)));
            const isDormant = intensity <= 0.04;
            const durSec = Math.max(0.45, Math.min(4.5, 1.15 / Math.max(0.24, intensity)));
            const speedBucket = Math.round(durSec * 6);
            const isHighlighted = activePathwayId === null || activePathwayId === p.id;

            const intensityOpacity = isDormant
              ? 0.22
              : Math.min(1, 0.34 + intensity * 0.6);
            const flowOpacity = isHighlighted
              ? intensityOpacity
              : Math.max(0.08, intensityOpacity * 0.22);
            const haloOpacity = isDormant
              ? 0.15
              : Math.min(0.88, 0.25 + intensity * 0.52);
            const strokeW = isDormant
              ? 1.6
              : Math.min(10.5, Math.max(2.2, 1.8 + intensity * 5.8));

            const particleCount = isDormant
              ? 0
              : intensity < 0.35
                ? 1
                : intensity < 0.75
                  ? 2
                  : intensity < 1.15
                    ? 4
                    : 5;
            const particleRadius = isDormant
              ? 0
              : Math.min(6.8, Math.max(3.6, 3.3 + intensity * 2.2));
            const particleOffsets = Array.from(
              { length: particleCount },
              (_, idx) => (idx * durSec) / particleCount
            );

            return (
              <g key={p.id}>
                <g
                  style={{
                    opacity: flowOpacity,
                    transition: 'opacity 180ms ease',
                  }}
                >
                  {/* High-contrast dark halo */}
                  <path
                    d={p.svgPath}
                    fill="none"
                    stroke={`rgba(15, 23, 42, ${haloOpacity.toFixed(2)})`}
                    strokeWidth={strokeW + 3.4}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-width 180ms ease, stroke 180ms ease' }}
                  />

                  {/* Main colored directional arrow shaft + scaled arrowhead */}
                  <path
                    d={p.svgPath}
                    fill="none"
                    stroke={p.color}
                    strokeWidth={strokeW}
                    strokeLinecap="round"
                    markerStart={p.bidirectional ? `url(#arrow-${p.id})` : undefined}
                    markerEnd={`url(#arrow-${p.id})`}
                    strokeDasharray={isDormant ? '6 8' : undefined}
                    style={{ transition: 'stroke-width 180ms ease' }}
                  />

                  {/* Animated inner pulse dashes showing flow velocity */}
                  {!isDormant && (
                    <path
                      d={p.svgPath}
                      fill="none"
                      stroke={p.particleColor}
                      strokeOpacity={0.78}
                      strokeWidth={Math.max(1.2, strokeW * 0.36)}
                      strokeLinecap="round"
                      className="animate-flow"
                      style={
                        {
                          '--flow-duration': `${durSec}s`,
                          strokeDasharray: '10 16',
                        } as React.CSSProperties
                      }
                    />
                  )}

                  {!prefersReducedMotion &&
                    particleOffsets.map((offsetSec, idx) => (
                      <circle
                        key={`${p.id}-bead-${speedBucket}-${idx}`}
                        r={particleRadius}
                        fill={p.particleColor}
                        stroke="#0f172a"
                        strokeWidth="1.2"
                      >
                        <animateMotion
                          dur={`${durSec}s`}
                          begin={`${offsetSec.toFixed(2)}s`}
                          repeatCount="indefinite"
                          path={p.svgPath}
                        />
                      </circle>
                    ))}
                </g>
              </g>
            );
          })}
        </svg>

        {/* Compact Pathway Badges Showing BOTH Process Name & Live Flow Amount */}
        {showDescriptors &&
          mapConfig.pathways.map((p) => {
            const isHighlighted = activePathwayId === null || activePathwayId === p.id;
            const isSelected = activePathwayId === p.id;
            const intensity = Math.max(0, Math.min(1.6, p.getRateNorm(metrics, variables)));
            const isDormant = intensity <= 0.04;
            const isSurge = intensity >= 0.95;
            const xPct = (p.labelX / 10).toFixed(1);
            const yPct = (p.labelY / 5.62).toFixed(1);
            const pTr = isEs ? PATHWAY_ES[p.id] : undefined;
            const rateDisplay = translateRateText(p.getRateText(metrics, variables), language);

            return (
              <button
                key={`label-${p.id}`}
                type="button"
                onMouseEnter={() => setActivePathwayId(p.id)}
                onMouseLeave={() => setActivePathwayId(null)}
                onClick={() =>
                  setActivePathwayId((prev) => (prev === p.id ? null : p.id))
                }
                style={{
                  left: `clamp(108px, ${xPct}%, calc(100% - 108px))`,
                  top: `clamp(38px, ${yPct}%, calc(100% - 22px))`,
                  borderColor: isSelected ? p.particleColor : p.color,
                  opacity: isHighlighted ? (isDormant ? 0.62 : 1) : 0.28,
                }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute px-2 py-0.5 rounded-md bg-slate-950/92 text-left border shadow-md transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'scale-105 z-30 ring-2 ring-white/80'
                    : isSurge
                      ? 'z-[25] ring-1 ring-white/35 hover:scale-105'
                      : 'hover:scale-105 z-20'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10.5px] sm:text-[11.5px] font-bold text-white leading-tight">
                  <span
                    className="rounded-full shrink-0 transition-all"
                    style={{
                      backgroundColor: p.particleColor,
                      width: isSurge ? '9px' : '7px',
                      height: isSurge ? '9px' : '7px',
                    }}
                  />
                  <span>
                    {p.stepNum}. {pTr?.processName ?? p.processName}
                  </span>
                  <span
                    className="font-mono font-semibold text-[10px] pl-1 border-l border-white/20"
                    style={{ color: isDormant ? '#94a3b8' : p.particleColor }}
                  >
                    {rateDisplay}
                  </span>
                </div>
                {isSelected && (
                  <div
                    className="text-[10px] font-mono font-semibold leading-tight mt-0.5 pl-3.5"
                    style={{ color: p.particleColor }}
                  >
                    {pTr?.fromLabel ?? p.fromLabel} {p.bidirectional ? '⇌' : '→'}{' '}
                    {pTr?.toLabel ?? p.toLabel}
                  </div>
                )}
              </button>
            );
          })}

        {/* Crisp Edge-Safe Reservoir Nodes with Live Gas/Amount Readout & Clickable Info-Hotspots */}
        {mapConfig.nodes.map((node) => {
          const isSelected = node.id === selectedNode.id;
          const nodeTr = isEs ? NODE_ES[node.id] : undefined;
          const nodeLabel = nodeTr?.label ?? node.label;
          const liveTag = getLiveNodeMetricChip(node.id, metrics, variables, isEs);
          const chipColorClass = isSelected
            ? liveTag.tone === 'alert'
              ? 'text-rose-300'
              : liveTag.tone === 'warn'
                ? 'text-amber-300'
                : liveTag.tone === 'good'
                  ? 'text-emerald-300'
                  : 'text-sky-300'
            : liveTag.tone === 'alert'
              ? 'text-rose-700'
              : liveTag.tone === 'warn'
                ? 'text-amber-700'
                : liveTag.tone === 'good'
                  ? 'text-emerald-700'
                  : 'text-slate-600';

          return (
            <div
              key={node.id}
              style={{
                left: `clamp(96px, ${node.xPercent}%, calc(100% - 96px))`,
                top: `clamp(40px, ${node.yPercent}%, calc(100% - 32px))`,
              }}
              className={`-translate-x-1/2 -translate-y-1/2 absolute flex items-center gap-1 rounded-md shadow-md border-2 transition-all whitespace-nowrap ${
                isSelected
                  ? 'bg-slate-950 text-white border-sky-300 ring-2 ring-sky-400/70 scale-105 z-30'
                  : liveTag.tone === 'alert'
                    ? 'bg-white/95 text-slate-950 border-rose-500/90 hover:bg-white hover:scale-105 z-20'
                    : 'bg-white/95 text-slate-950 border-slate-800/85 hover:bg-white hover:scale-105 z-20'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  if (isSelected) {
                    setInspectedModalNodeId(node.id);
                  } else {
                    onSelectNode(node.id);
                  }
                }}
                className="pl-2.5 pr-1 py-1 text-left cursor-pointer rounded-l-md"
              >
                <div className="text-xs sm:text-[13px] font-bold leading-tight">{nodeLabel}</div>
                {showDescriptors && (
                  <div
                    className={`text-[10.5px] sm:text-[11px] font-mono font-semibold leading-tight ${chipColorClass}`}
                  >
                    {liveTag.text || (nodeTr?.chemicalForm ?? node.chemicalForm)}
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectNode(node.id);
                  setInspectedModalNodeId(node.id);
                }}
                aria-label={
                  isEs
                    ? `Inspeccionar procesos en ${nodeLabel}`
                    : `Inspect biogeochemical processes at ${nodeLabel}`
                }
                title={
                  isEs
                    ? `Ver procesos biogeoquímicos en ${nodeLabel}`
                    : `Info hotspot: view ${nodeLabel} processes`
                }
                className={`mr-1.5 w-5 h-5 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-sky-500 text-white hover:bg-sky-400'
                    : 'bg-sky-100 text-sky-800 hover:bg-sky-600 hover:text-white'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}

        {showDescriptors && activeModule === 'phosphorus' && (
          <div className="absolute right-2.5 top-2 px-2.5 py-1 rounded-md bg-slate-950/90 border border-violet-400 text-violet-100 text-[11px] font-semibold shadow-md z-20">
            {isEs
              ? 'Sin Fase Gaseosa — Roca → Suelo → Vida → Océano → Sedimento'
              : 'No Gas Phase — Rock → Soil → Life → Ocean → Sediment'}
          </div>
        )}

        {showDescriptors && activeModule === 'water' && (
          <div className="absolute right-2.5 top-2 px-2.5 py-1 rounded-md bg-slate-950/90 border border-amber-300 text-amber-100 text-[11px] font-semibold flex items-center gap-1.5 shadow-md z-20">
            <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>
              {isEs
                ? 'El Sol evapora · La gravedad atrae lluvia/nieve'
                : 'Sun drives evaporation · Gravity pulls rain/snow'}
            </span>
          </div>
        )}

        {activeModule === 'climate' && metrics.algalBloomIndex >= 45 && (
          <div className="absolute right-2.5 top-2 px-2.5 py-1 rounded-md bg-rose-950/95 border border-rose-400 text-rose-100 text-[11px] font-semibold flex items-center gap-2 shadow-md z-20">
            <span className="font-mono font-bold text-rose-300">
              {isEs ? '▲ ALERTA DE HIPOXIA' : '▲ HYPOXIA ALERT'}
            </span>
            <span className="font-mono tabular-nums">
              {isEs ? 'O₂' : 'DO'}: {metrics.dissolvedOxygen.toFixed(2)} mg/L
            </span>
          </div>
        )}
      </div>

      {/* Slim Single-Row Route Strip + Compact Inspector Bar */}
      <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-200 space-y-1.5 shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 mr-1 shrink-0">
            <Route className="w-3.5 h-3.5 text-slate-500" />
            {isEs ? 'Rutas:' : 'Routes:'}
          </span>
          {mapConfig.pathways.map((p) => {
            const selected = activePathwayId === p.id;
            const intensity = Math.max(0, Math.min(1.5, p.getRateNorm(metrics, variables)));
            const isDormant = intensity <= 0.035;
            const pTr = isEs ? PATHWAY_ES[p.id] : undefined;
            return (
              <button
                key={p.id}
                type="button"
                onMouseEnter={() => setActivePathwayId(p.id)}
                onMouseLeave={() => setActivePathwayId(null)}
                onClick={() =>
                  setActivePathwayId((prev) => (prev === p.id ? null : p.id))
                }
                title={`${pTr?.fromLabel ?? p.fromLabel} ${p.bidirectional ? '⇌' : '→'} ${
                  pTr?.toLabel ?? p.toLabel
                } (${translateRateText(p.getRateText(metrics, variables), language)})`}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-slate-900 text-white border-slate-900'
                    : isDormant
                      ? 'bg-white/75 text-slate-500 border-slate-200 hover:border-slate-300'
                      : 'bg-white text-slate-800 border-slate-300 hover:border-slate-400'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0 transition-opacity"
                  style={{
                    backgroundColor: p.color,
                    opacity: isDormant ? 0.25 : Math.min(1, 0.35 + intensity * 0.65),
                  }}
                />
                <span>
                  {p.stepNum}. {pTr?.processName ?? p.processName}
                </span>
              </button>
            );
          })}
        </div>

        {showDescriptors && (
          <div className="text-xs text-slate-800 leading-snug bg-white px-2.5 py-1.5 rounded-md border border-slate-200 flex items-center justify-between gap-2">
            {inspectedPathway ? (
              <div className="truncate sm:whitespace-normal">
                <strong className="text-slate-950">
                  {inspectedPathway.stepNum}.{' '}
                  {(isEs ? PATHWAY_ES[inspectedPathway.id]?.processName : undefined) ??
                    inspectedPathway.processName}{' '}
                  (
                  {(isEs ? PATHWAY_ES[inspectedPathway.id]?.fromLabel : undefined) ??
                    inspectedPathway.fromLabel}{' '}
                  {inspectedPathway.bidirectional ? '⇌' : '→'}{' '}
                  {(isEs ? PATHWAY_ES[inspectedPathway.id]?.toLabel : undefined) ??
                    inspectedPathway.toLabel}{' '}
                  ·{' '}
                  {translateRateText(
                    inspectedPathway.getRateText(metrics, variables),
                    language
                  )}
                  ):
                </strong>{' '}
                {(isEs ? PATHWAY_ES[inspectedPathway.id]?.explanation : undefined) ??
                  inspectedPathway.explanation}{' '}
                <span className="font-mono font-semibold text-slate-700">
                  [
                  {(isEs ? PATHWAY_ES[inspectedPathway.id]?.chemicalChange : undefined) ??
                    inspectedPathway.chemicalChange}
                  ]
                </span>
              </div>
            ) : (
              <div className="truncate sm:whitespace-normal">
                <strong className="text-slate-950">
                  {(isEs ? NODE_ES[selectedNode.id]?.label : undefined) ?? selectedNode.label} (
                  {(isEs ? NODE_ES[selectedNode.id]?.chemicalForm : undefined) ??
                    selectedNode.chemicalForm}
                  ):
                </strong>{' '}
                {(isEs ? NODE_ES[selectedNode.id]?.summary : undefined) ?? selectedNode.summary}{' '}
                <span className="font-mono font-semibold text-slate-700">
                  [
                  {(isEs ? NODE_ES[selectedNode.id]?.equation : undefined) ??
                    selectedNode.equation}
                  ]
                </span>
              </div>
            )}
            <div className="flex items-center gap-2 shrink-0">
              {!inspectedPathway && (
                <button
                  type="button"
                  onClick={() => setInspectedModalNodeId(selectedNode.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 hover:text-sky-800 whitespace-nowrap cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5 text-sky-700" />
                  <span>{isEs ? 'Detalles del Nodo' : 'Node Details'}</span>
                </button>
              )}
              {onOpenGuide && (
                <button
                  type="button"
                  onClick={onOpenGuide}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900 whitespace-nowrap cursor-pointer"
                >
                  {isEs ? 'Guía Completa →' : 'Full Guide →'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <NodeInfoModal
        isOpen={Boolean(inspectedModalNode)}
        onClose={() => setInspectedModalNodeId(null)}
        activeModule={activeModule}
        node={inspectedModalNode}
        pathways={mapConfig.pathways}
        metrics={metrics}
        variables={variables}
        onOpenCycleSummary={onOpenGuide}
        language={language}
      />
    </div>
  );
};
