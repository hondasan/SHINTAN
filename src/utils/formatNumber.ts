const JAPANESE_UNITS: { unit: string; value: bigint }[] = [
  { unit: '無量大数', value: 10n ** 68n },
  { unit: '不可思議', value: 10n ** 64n },
  { unit: '那由他', value: 10n ** 60n },
  { unit: '阿僧祇', value: 10n ** 56n },
  { unit: '恒河沙', value: 10n ** 52n },
  { unit: '極', value: 10n ** 48n },
  { unit: '載', value: 10n ** 44n },
  { unit: '正', value: 10n ** 40n },
  { unit: '澗', value: 10n ** 36n },
  { unit: '溝', value: 10n ** 32n },
  { unit: '穣', value: 10n ** 28n },
  { unit: '𥝱', value: 10n ** 24n },
  { unit: '垓', value: 10n ** 20n },
  { unit: '京', value: 10n ** 16n },
  { unit: '兆', value: 10n ** 12n },
  { unit: '億', value: 10n ** 8n },
  { unit: '万', value: 10n ** 4n },
];

export function formatJapaneseDamage(value: bigint): string {
  const safe = value < 0n ? 0n : value;
  if (safe < 10_000n) {
    return safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  for (let i = 0; i < JAPANESE_UNITS.length; i++) {
    const { unit, value: unitValue } = JAPANESE_UNITS[i];
    if (safe >= unitValue) {
      const major = safe / unitValue;
      const remainder = safe % unitValue;
      const majorStr = major.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

      const nextUnit = JAPANESE_UNITS[i + 1];
      if (nextUnit) {
        const minor = remainder / nextUnit.value;
        if (minor > 0n) {
          const minorStr = minor.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          return `${majorStr}${unit}${minorStr}${nextUnit.unit}`;
        }
      } else {
        // 万の下（1〜9999）
        if (remainder > 0n) {
          const remStr = remainder.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          return `${majorStr}${unit}${remStr}`;
        }
      }
      return `${majorStr}${unit}`;
    }
  }

  return safe.toString();
}

export function formatBigIntExact(value: bigint): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export interface DamageTierInfo {
  tier: 0 | 1 | 2 | 3 | 4 | 5;
  label: string;
  subLabel: string;
  color: string;
  glow: string;
  scale: number;
}

export function getDamageTier(value: bigint): DamageTierInfo {
  if (value >= 10n ** 16n) {
    return {
      tier: 5,
      label: '次元崩壊',
      subLabel: '神域をも両断する創世の一撃',
      color: '#fff4d2',
      glow: '#ff52e5',
      scale: 1.35,
    };
  }
  if (value >= 10n ** 12n) {
    return {
      tier: 4,
      label: '天地両断',
      subLabel: '画面ごと荒神を真っ二つに断ち割った',
      color: '#ffe066',
      glow: '#ff6a00',
      scale: 1.24,
    };
  }
  if (value >= 10n ** 8n) {
    return {
      tier: 3,
      label: '神鎧破砕',
      subLabel: '荒神の神鎧が雷鳴と共に砕け散る',
      color: '#ffb84d',
      glow: '#d9381e',
      scale: 1.15,
    };
  }
  if (value >= 10n ** 6n) {
    return {
      tier: 2,
      label: '轟焔裂傷',
      subLabel: '深き傷痕から紅蓮の業火が噴き出す',
      color: '#ff9248',
      glow: '#c94020',
      scale: 1.06,
    };
  }
  if (value >= 1_000n) {
    return {
      tier: 1,
      label: '火花一閃',
      subLabel: '硬き神鎧に確かな斬撃を刻んだ',
      color: '#e8dfd1',
      glow: '#d4af37',
      scale: 1.0,
    };
  }
  return {
    tier: 0,
    label: '弾かれ',
    subLabel: '荒神は微動だにしない……',
    color: '#9c9286',
    glow: '#524b42',
    scale: 0.92,
  };
}

export function getUnitBadge(value: bigint): string {
  for (const { unit, value: unitValue } of JAPANESE_UNITS) {
    if (value >= unitValue) return unit;
  }
  return '桁';
}

export function formatDamageFromStr(damageStr: string): string {
  try {
    return formatJapaneseDamage(BigInt(damageStr || '0'));
  } catch {
    return '0';
  }
}
