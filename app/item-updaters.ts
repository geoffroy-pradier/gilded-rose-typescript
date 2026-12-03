import type { Item } from './gilded-rose';

export const AGED_BRIE = 'Aged Brie';
export const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
export const SULFURAS = 'Sulfuras, Hand of Ragnaros';
export const CONJURED_PREFIX = 'Conjured';

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;

/** Applies one day of aging to an item, in place. */
export type ItemUpdater = (item: Item) => void;

function isExpired(item: Item): boolean {
  return item.sellIn < 0;
}

/** Raises quality, without ever pushing it above 50 (a higher value is left as is). */
function increaseQuality(item: Item, amount: number): void {
  if (item.quality < MAX_QUALITY) {
    item.quality = Math.min(MAX_QUALITY, item.quality + amount);
  }
}

/** Lowers quality, without ever pushing it below 0. */
function decreaseQuality(item: Item, amount: number): void {
  if (item.quality > MIN_QUALITY) {
    item.quality = Math.max(MIN_QUALITY, item.quality - amount);
  }
}

/** Loses `dailyLoss` quality per day, twice as much once the sell-by date has passed. */
function degradingBy(dailyLoss: number): ItemUpdater {
  return (item) => {
    item.sellIn -= 1;
    decreaseQuality(item, isExpired(item) ? dailyLoss * 2 : dailyLoss);
  };
}

const updateNormalItem = degradingBy(1);

/** Conjured items degrade twice as fast as normal items. */
const updateConjuredItem = degradingBy(2);

const updateAgedBrie: ItemUpdater = (item) => {
  item.sellIn -= 1;
  increaseQuality(item, isExpired(item) ? 2 : 1);
};

const updateBackstagePasses: ItemUpdater = (item) => {
  const daysBeforeConcert = item.sellIn;
  item.sellIn -= 1;

  if (isExpired(item)) {
    item.quality = 0;
  } else if (daysBeforeConcert <= 5) {
    increaseQuality(item, 3);
  } else if (daysBeforeConcert <= 10) {
    increaseQuality(item, 2);
  } else {
    increaseQuality(item, 1);
  }
};

/** Legendary item: never has to be sold and never changes. */
const updateSulfuras: ItemUpdater = () => {};

const UPDATERS_BY_NAME = new Map<string, ItemUpdater>([
  [AGED_BRIE, updateAgedBrie],
  [BACKSTAGE_PASSES, updateBackstagePasses],
  [SULFURAS, updateSulfuras],
]);

export function updaterFor(item: Item): ItemUpdater {
  const updater = UPDATERS_BY_NAME.get(item.name);
  if (updater) {
    return updater;
  }
  if (item.name.startsWith(CONJURED_PREFIX)) {
    return updateConjuredItem;
  }
  return updateNormalItem;
}
