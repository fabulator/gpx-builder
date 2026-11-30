import { create } from 'xmlbuilder2';
import type { XMLBuilder } from 'xmlbuilder2/lib/interfaces';
import type { GPXBuildData } from '../types';
import type { CreatorInterface } from './CreatorInterface';

type Settings = Record<string, string | boolean>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export class XMLCreator implements CreatorInterface {
  private settings: Settings;

  public constructor(settings: Settings = {}) {
    this.settings = settings;
  }

  private processXmlItem(dir: XMLBuilder, key: string, value: unknown) {
    if (key === 'attributes' && isRecord(value)) {
      Object.entries(value).forEach(([attribute, attributeValue]) => {
        dir.att(attribute, String(attributeValue));
      });
      return;
    }

    if (key === 'email' && typeof value === 'string') {
      const [id, domain] = value.split('@', 2);
      dir.ele(key, { domain, id });
      return;
    }

    if (value instanceof Date) {
      dir.ele(key).txt(value.toISOString());
      return;
    }

    if (Array.isArray(value) && isRecord(value[0])) {
      value.forEach((item: unknown) => {
        if (isRecord(item)) {
          this.generateXmlData(dir.ele(key), item);
        }
      });
      return;
    }

    if (Array.isArray(value)) {
      dir.ele(key).txt(value.join(','));
      return;
    }

    if (isRecord(value)) {
      this.generateXmlData(dir.ele(key), value);
      return;
    }

    dir.ele(key).txt(String(value));
  }

  private generateXmlData(dir: XMLBuilder, object: Record<string, unknown>) {
    Object.entries(object).forEach(([key, value]) => {
      this.processXmlItem(dir, key, value);
    });
  }

  public toString(data: GPXBuildData): string {
    const root = create({ encoding: 'UTF-8' }, 'gpx');

    this.generateXmlData(root.first(), { ...data });

    return root.end({
      allowEmptyTags: true,
      indent: '  ',
      newline: '\n',
      prettyPrint: true,
      ...this.settings,
    });
  }
}
