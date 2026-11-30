import type { Extensions } from '../../../types';
import type { GarminPointOptions } from '../../GarminBuilder/models/GarminPoint';
import { GarminPoint } from '../../GarminBuilder/models/GarminPoint';

export interface StravaPointOptions extends GarminPointOptions {
  distance?: number;
  power?: number;
}

export class StravaPoint extends GarminPoint {
  public constructor(
    lat: number,
    lon: number,
    options: StravaPointOptions = {},
  ) {
    super(lat, lon, options);
    const { power, cad, distance } = options;

    this.extensions = {
      ...this.extensions,
      ...(typeof power === 'number' ? { power } : {}),
      ...(typeof cad === 'number' ? { cadence: cad } : {}),
      ...(typeof distance === 'number' ? { distance } : {}),
    } as Extensions;
  }
}
