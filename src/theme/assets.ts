/* eslint-disable @typescript-eslint/no-require-imports */
export const odysseyAssets = {
  hopliteSea: require('../../assets/art/art_hoplite_sea.jpg'),
  torchTower: require('../../assets/art/art_torch_tower.jpg'),
  warriorLion: require('../../assets/art/art_warrior_lion.jpg'),
  mountedColumn: require('../../assets/art/art_mounted_column.jpg'),
  monumentPath: require('../../assets/art/art_monument_path.jpg'),
  ditherKnight: require('../../assets/art/art_dither_knight.jpg'),
  halftoneClouds: require('../../assets/art/art_halftone_clouds.jpg'),
  coastalLithograph: require('../../assets/art/bg_coastal_lithograph.jpg'),
  marbleArchway: require('../../assets/art/art_marble_archway.jpg'),
  appIcon: require('../../assets/icon.png'),
} as const;

export type OdysseyAssetKey = keyof typeof odysseyAssets;
