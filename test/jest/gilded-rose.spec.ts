import { Item, GildedRose } from '@/gilded-rose';

const AGED_BRIE = 'Aged Brie';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const CONJURED = 'Conjured Mana Cake';

function updateOnce(name: string, sellIn: number, quality: number): Item {
  const [item] = new GildedRose([new Item(name, sellIn, quality)]).updateQuality();
  return item;
}

describe('Gilded Rose', () => {
  it('returns an empty list when there are no items', () => {
    expect(new GildedRose().updateQuality()).toEqual([]);
  });

  it('updates every item of the inventory', () => {
    const items = new GildedRose([
      new Item('foo', 5, 10),
      new Item(AGED_BRIE, 5, 10),
    ]).updateQuality();

    expect(items.map(({ sellIn, quality }) => [sellIn, quality])).toEqual([
      [4, 9],
      [4, 11],
    ]);
  });

  describe('a normal item', () => {
    it('keeps its name', () => {
      expect(updateOnce('foo', 0, 0).name).toBe('foo');
    });

    it('loses 1 sellIn and 1 quality each day', () => {
      expect(updateOnce('foo', 10, 20)).toMatchObject({ sellIn: 9, quality: 19 });
    });

    it('loses quality twice as fast once the sell-by date has passed', () => {
      expect(updateOnce('foo', 0, 20)).toMatchObject({ sellIn: -1, quality: 18 });
      expect(updateOnce('foo', -5, 20)).toMatchObject({ sellIn: -6, quality: 18 });
    });

    it('never has a negative quality', () => {
      expect(updateOnce('foo', 5, 0).quality).toBe(0);
      expect(updateOnce('foo', 0, 1).quality).toBe(0);
    });
  });

  describe('Aged Brie', () => {
    it('gains 1 quality each day', () => {
      expect(updateOnce(AGED_BRIE, 2, 0)).toMatchObject({ sellIn: 1, quality: 1 });
    });

    it('gains 2 quality per day once the sell-by date has passed', () => {
      expect(updateOnce(AGED_BRIE, 0, 10)).toMatchObject({ sellIn: -1, quality: 12 });
    });

    it('never goes above 50 quality', () => {
      expect(updateOnce(AGED_BRIE, 5, 50).quality).toBe(50);
      expect(updateOnce(AGED_BRIE, 0, 49).quality).toBe(50);
    });
  });

  describe('Sulfuras', () => {
    it('never changes: no sell-by date and a fixed quality of 80', () => {
      expect(updateOnce(SULFURAS, 0, 80)).toMatchObject({ sellIn: 0, quality: 80 });
      expect(updateOnce(SULFURAS, -1, 80)).toMatchObject({ sellIn: -1, quality: 80 });
    });
  });

  describe('Backstage passes', () => {
    it('gain 1 quality when the concert is more than 10 days away', () => {
      expect(updateOnce(BACKSTAGE_PASSES, 11, 20)).toMatchObject({ sellIn: 10, quality: 21 });
    });

    it('gain 2 quality when the concert is 10 days away or less', () => {
      expect(updateOnce(BACKSTAGE_PASSES, 10, 20).quality).toBe(22);
      expect(updateOnce(BACKSTAGE_PASSES, 6, 20).quality).toBe(22);
    });

    it('gain 3 quality when the concert is 5 days away or less', () => {
      expect(updateOnce(BACKSTAGE_PASSES, 5, 20).quality).toBe(23);
      expect(updateOnce(BACKSTAGE_PASSES, 1, 20).quality).toBe(23);
    });

    it('drop to 0 quality after the concert', () => {
      expect(updateOnce(BACKSTAGE_PASSES, 0, 20)).toMatchObject({ sellIn: -1, quality: 0 });
    });

    it('never go above 50 quality', () => {
      expect(updateOnce(BACKSTAGE_PASSES, 5, 49).quality).toBe(50);
      expect(updateOnce(BACKSTAGE_PASSES, 10, 50).quality).toBe(50);
    });
  });

  describe('Conjured items', () => {
    it('lose 2 quality per day, twice as fast as normal items', () => {
      expect(updateOnce(CONJURED, 3, 6)).toMatchObject({ sellIn: 2, quality: 4 });
    });

    it('lose 4 quality per day once the sell-by date has passed', () => {
      expect(updateOnce(CONJURED, 0, 10)).toMatchObject({ sellIn: -1, quality: 6 });
    });

    it('never have a negative quality', () => {
      expect(updateOnce(CONJURED, 5, 1).quality).toBe(0);
      expect(updateOnce(CONJURED, 0, 3).quality).toBe(0);
    });

    it('are recognised by the "Conjured" prefix, whatever the product', () => {
      expect(updateOnce('Conjured Elixir of the Mongoose', 5, 10).quality).toBe(8);
    });
  });
});
