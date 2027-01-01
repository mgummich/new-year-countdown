import * as creatures from '../scenery/doodle/creatures.js';
import { BROWN, ORANGE } from '../scenery/doodle/pen.js';
import * as wildlife from '../scenery/doodle/wildlife.js';

/**
 * Who runs in the game: an animal for the country of every city in scenery/cities.js. The keys are
 * ISO 3166 codes, from which browsers know the names of the countries.
 */
export const runners = {
  AE: creatures.camel,
  AR: wildlife.guanaco,
  AS: creatures.fruitBat,
  AU: creatures.kangaroo,
  BD: wildlife.tiger,
  BR: wildlife.toucan,
  CN: wildlife.panda,
  DE: creatures.bear(BROWN),
  EG: creatures.ibis,
  ES: wildlife.bull,
  FJ: creatures.turtle,
  FR: wildlife.rooster,
  GB: wildlife.hedgehog,
  GR: creatures.owl,
  ID: wildlife.komodoDragon,
  IN: wildlife.peacock,
  IT: wildlife.wolf,
  JP: wildlife.snowMonkey,
  KE: creatures.zebra,
  KI: creatures.crab,
  KR: wildlife.magpie,
  KZ: wildlife.snowLeopard,
  MX: wildlife.axolotl,
  NL: wildlife.cow,
  NZ: creatures.kiwi,
  PL: wildlife.bison,
  PR: creatures.frog,
  PT: creatures.whale,
  TH: creatures.elephant,
  TR: creatures.cat(ORANGE),
  UA: wildlife.stork,
  US: wildlife.baldEagle,
};
