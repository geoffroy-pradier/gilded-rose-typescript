import { Item, GildedRose } from '@/gilded-rose';

/**
 * Golden master (approval) tests.
 *
 * The snapshots were recorded against the ORIGINAL legacy implementation, before any
 * refactoring. As long as they stay green, the observable behavior is unchanged.
 * A snapshot may only be updated on purpose, when a behavior change is intended.
 */
describe('Gilded Rose approval', () => {
  describe('30-day simulation (TextTest fixture)', () => {
    let output: string;
    let originalConsoleLog: typeof console.log;
    let originalArgv: string[];

    beforeEach(() => {
      output = '';
      originalConsoleLog = console.log;
      originalArgv = process.argv;
      console.log = (message?: string) => {
        output += (message ?? '') + '\n';
      };
    });

    afterEach(() => {
      console.log = originalConsoleLog;
      process.argv = originalArgv;
    });

    it('prints the same inventory as the original system over 30 days', () => {
      process.argv = ['<node>', '<script>', '30'];
      require('../golden-master-text-test.ts');

      expect(output).toMatchSnapshot();
    });
  });

  describe('every combination of name, sellIn and quality', () => {
    const names = [
      'foo',
      'Aged Brie',
      'Sulfuras, Hand of Ragnaros',
      'Backstage passes to a TAFKAL80ETC concert',
      'Conjured Mana Cake',
    ];
    const sellIns = [-1, 0, 1, 2, 5, 6, 7, 10, 11, 12];
    const qualities = [0, 1, 2, 3, 4, 48, 49, 50, 80];

    it('updates every combination exactly like the original system', () => {
      const lines: string[] = [];

      for (const name of names) {
        for (const sellIn of sellIns) {
          for (const quality of qualities) {
            const [item] = new GildedRose([new Item(name, sellIn, quality)]).updateQuality();
            lines.push(`${name}, ${sellIn}, ${quality} => ${item.sellIn}, ${item.quality}`);
          }
        }
      }

      expect(lines.join('\n')).toMatchSnapshot();
    });
  });
});
