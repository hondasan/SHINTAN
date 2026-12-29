import { Award, BookOpen, Volume2, VolumeX } from 'lucide-react';
import { TitleDefinition } from '../types/game';

interface HeaderBarProps {
  equippedTitle?: TitleDefinition;
  volume: number;
  muted: boolean;
  discoveredCount: number;
  totalWeapons: number;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  onOpenEncyclopedia: (tab?: 'weapons' | 'materials' | 'hof' | 'titles') => void;
  onGoTitle: () => void;
  showReturnHome: boolean;
}

export function HeaderBar({
  equippedTitle,
  volume,
  muted,
  discoveredCount,
  totalWeapons,
  onVolumeChange,
  onToggleMute,
  onOpenEncyclopedia,
  onGoTitle,
  showReturnHome,
}: HeaderBarProps) {
  return (
    <header className="header-bar">
      <div className="header-left">
        <button
          type="button"
          className="header-logo"
          onClick={onGoTitle}
          title={showReturnHome ? 'タイトルへ戻る' : '神鍛'}
        >
          <span className="header-logo-main">神鍛</span>
          <span className="header-logo-sub">SHINTAN</span>
        </button>

        {equippedTitle && (
          <button
            type="button"
            className="header-title-chip"
            onClick={() => onOpenEncyclopedia('titles')}
            title="称号を変更する"
          >
            <Award size={13} />
            <span>{equippedTitle.name}</span>
          </button>
        )}
      </div>

      <div className="header-right">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onOpenEncyclopedia('weapons')}
          title="図鑑・殿堂入り・称号"
        >
          <BookOpen size={16} />
          <span className="btn-label-desktop">
            図鑑 {discoveredCount}/{totalWeapons}
          </span>
        </button>

        <div className="volume-wrap">
          <button
            type="button"
            className="icon-btn square"
            onClick={onToggleMute}
            aria-label={muted ? '効果音をオン' : '効果音をミュート'}
            title={muted ? '効果音オン' : 'ミュート'}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <input
            type="range"
            className="volume-slider"
            min={0}
            max={1}
            step={0.02}
            value={muted ? 0 : volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            aria-label="効果音音量"
          />
        </div>
      </div>
    </header>
  );
}
