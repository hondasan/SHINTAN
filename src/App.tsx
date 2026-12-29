import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { EncyclopediaModal } from './components/EncyclopediaModal';
import { GachaScreen } from './components/GachaScreen';
import { HammerStage } from './components/HammerStage';
import { HeaderBar } from './components/HeaderBar';
import { ResultScreen } from './components/ResultScreen';
import { SharpenStage } from './components/SharpenStage';
import { SlashStage } from './components/SlashStage';
import { SmeltStage } from './components/SmeltStage';
import { TitleScreen } from './components/TitleScreen';
import { WeaponRevealModal } from './components/WeaponRevealModal';
import { ALL_MATERIALS } from './data/materials';
import { TITLE_BY_ID } from './data/titles';
import { ALL_WEAPONS } from './data/weapons';
import { preloadSceneAssets } from './graphics/assets';
import { resolveForgedWeapon } from './engine/forging';
import { loadSaveData, persistSaveData, recordGameRun } from './engine/storage';
import {
  ForgedWeapon,
  GamePhase,
  HammerResult,
  RolledMaterial,
  SaveData,
  SharpenResult,
  SlashResult,
  SmeltResult,
  TitleDefinition,
} from './types/game';

export function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [phase, setPhase] = useState<GamePhase>('title');
  const [runKey, setRunKey] = useState(0);

  // 現在の鍛造ラン状態
  const [material, setMaterial] = useState<RolledMaterial | null>(null);
  const [smelt, setSmelt] = useState<SmeltResult | null>(null);
  const [hammer, setHammer] = useState<HammerResult | null>(null);
  const [weapon, setWeapon] = useState<ForgedWeapon | null>(null);
  const [slash, setSlash] = useState<SlashResult | null>(null);
  const [newTitles, setNewTitles] = useState<TitleDefinition[]>([]);
  const [isNewBest, setIsNewBest] = useState(false);

  // 図鑑モーダル
  const [encyclopediaTab, setEncyclopediaTab] = useState<
    'weapons' | 'materials' | 'hof' | 'titles' | null
  >(null);

  useEffect(() => {
    preloadSceneAssets();
  }, []);

  useEffect(() => {
    soundEngine.setVolume(save.volume, save.muted);
  }, [save.volume, save.muted]);

  const startNewRun = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    soundEngine.stopForgeAmbience();
    setMaterial(null);
    setSmelt(null);
    setHammer(null);
    setWeapon(null);
    setSlash(null);
    setNewTitles([]);
    setIsNewBest(false);
    setRunKey((k) => k + 1);
    setPhase('gacha');
  }, []);

  const handleGoTitle = useCallback(() => {
    soundEngine.stopForgeAmbience();
    soundEngine.playUiClick();
    setPhase('title');
  }, []);

  const handleGachaDone = useCallback((rolled: RolledMaterial) => {
    setMaterial(rolled);
    setPhase('smelt');
  }, []);

  const handleSmeltDone = useCallback((res: SmeltResult) => {
    setSmelt(res);
    setPhase('hammer');
  }, []);

  const handleHammerDone = useCallback((res: HammerResult) => {
    setHammer(res);
    setPhase('sharpen');
  }, []);

  const handleSharpenDone = useCallback(
    (res: SharpenResult) => {
      if (!material || !smelt || !hammer) return;
      soundEngine.stopForgeAmbience();
      const discovered = new Set(Object.keys(save.discoveredWeapons));
      const forged = resolveForgedWeapon(material, smelt, hammer, res, discovered);
      setWeapon(forged);
      setPhase('reveal');
    },
    [material, smelt, hammer, save.discoveredWeapons]
  );

  const handleSlashDone = useCallback(
    (res: SlashResult) => {
      if (!weapon) return;
      setSlash(res);
      const recorded = recordGameRun(save, weapon, res);
      setSave(recorded.nextSave);
      setNewTitles(recorded.newlyUnlockedTitles);
      setIsNewBest(recorded.isNewBestDamage);
      if (recorded.newlyUnlockedTitles.length > 0) {
        soundEngine.playTitleUnlock();
      }
      setPhase('result');
    },
    [save, weapon]
  );

  const handleVolumeChange = (v: number) => {
    soundEngine.unlock();
    const next: SaveData = { ...save, volume: v, muted: v <= 0.001 };
    setSave(next);
    persistSaveData(next);
  };

  const handleToggleMute = () => {
    soundEngine.unlock();
    const next: SaveData = { ...save, muted: !save.muted };
    setSave(next);
    persistSaveData(next);
  };

  const handleEquipTitle = (titleId: string) => {
    soundEngine.playUiClick();
    const next: SaveData = { ...save, equippedTitleId: titleId };
    setSave(next);
    persistSaveData(next);
  };

  const equippedTitle = TITLE_BY_ID[save.equippedTitleId] ?? TITLE_BY_ID.apprentice;

  return (
    <div className="app-shell">
      <HeaderBar
        equippedTitle={equippedTitle}
        volume={save.volume}
        muted={save.muted}
        discoveredCount={Object.keys(save.discoveredWeapons).length}
        totalWeapons={ALL_WEAPONS.length}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
        onOpenEncyclopedia={(tab = 'weapons') => {
          soundEngine.unlock();
          soundEngine.playUiClick();
          setEncyclopediaTab(tab);
        }}
        onGoTitle={handleGoTitle}
        showReturnHome={phase !== 'title'}
      />

      {phase === 'title' && (
        <TitleScreen
          save={save}
          equippedTitle={equippedTitle}
          totalWeapons={ALL_WEAPONS.length}
          totalMaterials={ALL_MATERIALS.length}
          onStart={startNewRun}
          onOpenEncyclopedia={(tab) => setEncyclopediaTab(tab)}
        />
      )}

      {phase === 'gacha' && <GachaScreen key={`gacha_${runKey}`} onComplete={handleGachaDone} />}

      {phase === 'smelt' && material && (
        <SmeltStage key={`smelt_${runKey}`} material={material} onComplete={handleSmeltDone} />
      )}

      {phase === 'hammer' && material && smelt && (
        <HammerStage
          key={`hammer_${runKey}`}
          material={material}
          smelt={smelt}
          onComplete={handleHammerDone}
        />
      )}

      {phase === 'sharpen' && material && smelt && hammer && (
        <SharpenStage
          key={`sharpen_${runKey}`}
          material={material}
          smelt={smelt}
          hammer={hammer}
          onComplete={handleSharpenDone}
        />
      )}

      {phase === 'reveal' && weapon && (
        <WeaponRevealModal weapon={weapon} onProceedSlash={() => setPhase('slash')} />
      )}

      {phase === 'slash' && weapon && (
        <SlashStage key={`slash_${runKey}`} weapon={weapon} onComplete={handleSlashDone} />
      )}

      {phase === 'result' && weapon && slash && (
        <ResultScreen
          weapon={weapon}
          slash={slash}
          newlyUnlockedTitles={newTitles}
          isNewBestDamage={isNewBest}
          equippedTitle={equippedTitle}
          onForgeAgain={startNewRun}
          onOpenEncyclopedia={(tab) => setEncyclopediaTab(tab)}
        />
      )}

      {encyclopediaTab && (
        <EncyclopediaModal
          initialTab={encyclopediaTab}
          save={save}
          onEquipTitle={handleEquipTitle}
          onClose={() => setEncyclopediaTab(null)}
        />
      )}
    </div>
  );
}
