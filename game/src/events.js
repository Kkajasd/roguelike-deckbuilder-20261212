// events.js — strange rooms between the fights. Each offers a real trade:
// health for power, gold for safety, a card for a scar. Effects are named
// here and applied by render.js so the writing stays in one place.

export const EVENTS = [
  {
    glyph: '📜', title: 'The Whispering Shelf',
    body: 'A shelf of atlases murmurs your name in a dozen dead languages. One volume slides out on its own, warm to the touch.',
    choices: [
      { label: 'Read it', text: 'lose 6 HP, gain a rare card', effect: 'rare-card-hurt' },
      { label: 'Shelve it gently', text: 'heal 10 HP', effect: 'heal-10' },
      { label: 'Burn it first', text: 'gain 45 gold', effect: 'gold-45' },
    ],
  },
  {
    glyph: '🪞', title: 'A Mirror of Soot',
    body: 'Your reflection is a half-second slow, and it is holding a card you do not own. It raises an eyebrow, offering a trade.',
    choices: [
      { label: 'Trade a page', text: 'remove a random card, gain a relic', effect: 'trade-relic' },
      { label: 'Smash the mirror', text: 'lose 8 HP, gain 70 gold', effect: 'hurt-gold' },
      { label: 'Walk away', text: 'nothing happens', effect: 'nothing' },
    ],
  },
  {
    glyph: '🍵', title: 'The Tea Cart',
    body: 'An unattended tea cart, kettle still singing. The cups are labelled with tomorrow\'s date. It smells wonderful.',
    choices: [
      { label: 'Drink deeply', text: 'heal 16 HP', effect: 'heal-16' },
      { label: 'Pocket the silver', text: 'gain 55 gold', effect: 'gold-55' },
      { label: 'Study the leaves', text: 'upgrade a random card', effect: 'upgrade-random' },
    ],
  },
  {
    glyph: '🕳', title: 'The Ink Well',
    body: 'A well of living ink bubbles in the floorboards. Things written in it, the margin notes claim, stay written.',
    choices: [
      { label: 'Dip your quill', text: 'gain a card, lose 5 HP', effect: 'card-hurt' },
      { label: 'Bottle some ink', text: 'gain 40 gold', effect: 'gold-40' },
      { label: 'Cap the well', text: 'raise max HP by 5', effect: 'maxhp-5' },
    ],
  },
  {
    glyph: '🎲', title: 'Dice in the Ashes',
    body: 'Two bone dice sit in a neat circle of ash, showing double sixes. The circle looks… expectant.',
    choices: [
      { label: 'Roll them', text: '50/50: gain 90 gold, or lose 10 HP', effect: 'gamble' },
      { label: 'Take the dice', text: 'gain 30 gold', effect: 'gold-30' },
      { label: 'Leave them be', text: 'heal 6 HP', effect: 'heal-6' },
    ],
  },
  {
    glyph: '🪜', title: 'A Ladder of Bookmarks',
    body: 'Someone has knotted a thousand ribbon bookmarks into a ladder up a light-well. It sways, but the top is two floors closer to the sky.',
    choices: [
      { label: 'Climb it', text: 'gain 50 gold and heal 6 HP', effect: 'gold-50-heal' },
      { label: 'Untie the ribbons', text: 'upgrade a random card', effect: 'upgrade-random' },
      { label: 'Trust the stairs', text: 'nothing happens', effect: 'nothing' },
    ],
  },
];
