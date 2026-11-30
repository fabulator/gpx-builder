import { create } from 'xmlbuilder2';
import { BaseBuilder } from '../builder/BaseBuilder';
import { Link, Route, Segment, Track } from '../builder/BaseBuilder/models';
import type { Point } from '../builder/BaseBuilder/models';
import { StravaBuilder } from '../builder/StravaBuilder';
import type { Extensions } from '../types';

type XmlNode = Record<string, unknown>;

const isNode = (value: unknown): value is XmlNode =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const getNodes = (source: unknown): XmlNode[] | undefined => {
  if (Array.isArray(source)) {
    return source.filter((item) => isNode(item));
  }
  if (isNode(source)) {
    return [source];
  }
  return undefined;
};

const toNumber = (value: unknown): number | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }
  return Number(value);
};

const toText = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

const toDate = (value: unknown): Date | undefined =>
  typeof value === 'string' && value !== '' ? new Date(value) : undefined;

const toLink = (value: unknown): Link | undefined => {
  const href = isNode(value) ? value['@href'] : undefined;
  return typeof href === 'string' ? new Link(href) : undefined;
};

const getPoint = (item: XmlNode): Point =>
  new StravaBuilder.MODELS.Point(Number(item['@lat']), Number(item['@lon']), {
    ageofdgpsdata: toNumber(item.ageofdgpsdata),
    cmt: toText(item.cmt),
    desc: toText(item.desc),
    dgpsid: toNumber(item.dgpsid),
    ele: toNumber(item.ele),
    extensions: isNode(item.extensions)
      ? (item.extensions as Extensions)
      : undefined,
    fix: toNumber(item.fix),
    geoidheight: toNumber(item.geoidheight),
    hdop: toNumber(item.hdop),
    link: toLink(item.link),
    magvar: toNumber(item.magvar),
    name: toText(item.name),
    pdop: toNumber(item.pdop),
    sat: toNumber(item.sat),
    src: toText(item.src),
    sym: toText(item.sym),
    time: toDate(item.time),
    type: toText(item.type),
    vdop: toNumber(item.vdop),
  });

const getPoints = (source: unknown): Point[] =>
  getNodes(source)?.map((item) => getPoint(item)) ?? [];

const getRoutes = (source: unknown): Route[] | undefined =>
  getNodes(source)?.map(
    (item) =>
      new Route({
        name: toText(item.name),
        rtept: getPoints(item.rtept),
      }),
  );

const getSegments = (source: unknown): Segment[] | undefined =>
  getNodes(source)?.map((item) => new Segment(getPoints(item.trkpt)));

const getTracks = (source: unknown): Track[] | undefined =>
  getNodes(source)?.map(
    (item) =>
      new Track(getSegments(item.trkseg), {
        name: toText(item.name),
      }),
  );

export const _experimentalParseGpx = (gpx: string): BaseBuilder => {
  const parsed: unknown = create(gpx).toObject();
  const root = isNode(parsed) ? parsed.gpx : undefined;

  if (!isNode(root)) {
    throw new Error('Invalid format.');
  }

  const gpxData = new BaseBuilder();

  const routes = getRoutes(root.rte);

  if (routes) {
    gpxData.setRoutes(routes);
  }

  const waypoints = getPoints(root.wpt);

  if (waypoints.length > 0) {
    gpxData.setWayPoints(waypoints);
  }

  const tracks = getTracks(root.trk);

  if (tracks) {
    gpxData.setTracks(tracks);
  }

  return gpxData;
};
