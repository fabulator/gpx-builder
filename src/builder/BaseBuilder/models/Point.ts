import type { Extensions, WayPoint } from '../../../types';
import type { Link } from './Link';

export interface PointOptions {
  ageofdgpsdata?: number;
  cmt?: string;
  desc?: string;
  dgpsid?: number;
  ele?: number;
  extensions?: Extensions;
  fix?: number;
  geoidheight?: number;
  hdop?: number;
  link?: Link;
  magvar?: number;
  name?: string;
  pdop?: number;
  sat?: number;
  src?: string;
  sym?: string;
  time?: Date;
  type?: string;
  vdop?: number;
}

/**
 * Keeps only entries whose value is a number.
 */
const pickNumbers = <K extends string>(
  values: Record<K, number | undefined>,
): Partial<Record<K, number>> =>
  Object.fromEntries(
    Object.entries(values).filter(([, value]) => typeof value === 'number'),
  ) as Partial<Record<K, number>>;

/**
 * Keeps only entries whose value is a non-empty string.
 */
const pickStrings = <K extends string>(
  values: Record<K, string | undefined>,
): Partial<Record<K, string>> =>
  Object.fromEntries(
    Object.entries(values).filter(
      ([, value]) => typeof value === 'string' && value !== '',
    ),
  ) as Partial<Record<K, string>>;

export class Point {
  protected lat: number;

  protected lon: number;

  protected ele?: number;

  protected time?: Date;

  protected magvar?: number;

  protected geoidheight?: number;

  protected name?: string;

  protected cmt?: string;

  protected desc?: string;

  protected src?: string;

  protected link?: Link;

  protected sym?: string;

  protected type?: string;

  protected fix?: number;

  protected sat?: number;

  protected hdop?: number;

  protected vdop?: number;

  protected pdop?: number;

  protected ageofdgpsdata?: number;

  protected dgpsid?: number;

  protected extensions?: Extensions;

  /**
   * @see http://www.topografix.com/gpx/1/1/#type_wptType
   */
  public constructor(
    lat: number,
    lon: number,
    {
      ele,
      time,
      magvar,
      geoidheight,
      name,
      cmt,
      desc,
      src,
      link,
      sym,
      type,
      fix,
      sat,
      hdop,
      vdop,
      pdop,
      ageofdgpsdata,
      dgpsid,
      extensions,
    }: PointOptions = {},
  ) {
    this.lat = lat;
    this.lon = lon;
    this.ele = ele;
    this.time = time;
    this.magvar = magvar;
    this.geoidheight = geoidheight;
    this.name = name;
    this.cmt = cmt;
    this.desc = desc;
    this.src = src;
    this.link = link;
    this.sym = sym;
    this.type = type;
    this.fix = fix;
    this.sat = sat;
    this.hdop = hdop;
    this.vdop = vdop;
    this.pdop = pdop;
    this.ageofdgpsdata = ageofdgpsdata;
    this.dgpsid = dgpsid;
    this.extensions = extensions;
  }

  public toObject(): WayPoint {
    const { lat, lon, time, link, extensions } = this;

    // Key order matters – it is the order of elements in the GPX output.
    return {
      attributes: {
        lat,
        lon,
      },
      ...pickNumbers({ ele: this.ele }),
      ...(time instanceof Date ? { time } : {}),
      ...pickNumbers({ magvar: this.magvar, geoidheight: this.geoidheight }),
      ...pickStrings({
        name: this.name,
        cmt: this.cmt,
        desc: this.desc,
        src: this.src,
      }),
      ...(link ? { link: link.toObject() } : {}),
      ...pickStrings({ sym: this.sym, type: this.type }),
      ...pickNumbers({
        fix: this.fix,
        sat: this.sat,
        hdop: this.hdop,
        vdop: this.vdop,
        pdop: this.pdop,
        ageofdgpsdata: this.ageofdgpsdata,
        dgpsid: this.dgpsid,
      }),
      ...(extensions && Object.keys(extensions).length > 0
        ? { extensions }
        : {}),
    };
  }
}
