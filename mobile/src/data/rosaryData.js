/**
 * Rosary data and "today" logic — all in-app. No API calls.
 * Content from docs/interactive-daily-rosary-spec.md (USCCB / tradition).
 */

// --- Mystery sets (Latin rite weekday suggestion) ---
export const MYSTERY_SETS = [
  { id: 'joyful', name: 'The Joyful Mysteries', order: 1, weekdaySuggestions: [1, 6] }, // Mon, Sat
  { id: 'sorrowful', name: 'The Sorrowful Mysteries', order: 2, weekdaySuggestions: [2, 5] }, // Tue, Fri
  { id: 'glorious', name: 'The Glorious Mysteries', order: 3, weekdaySuggestions: [0, 3] }, // Sun, Wed
  { id: 'luminous', name: 'The Luminous Mysteries', order: 4, weekdaySuggestions: [4] }, // Thu
];

// --- Mysteries (5 per set): id, mysterySetId, order, name, scriptureRef, scriptureQuote, fruitOfMystery ---
export const MYSTERIES = [
  { id: 'joyful-1', mysterySetId: 'joyful', order: 1, name: 'The Annunciation', scriptureRef: 'Lk 1:26-38', scriptureQuote: 'Behold, I am the servant of the Lord.', fruitOfMystery: 'Humility', description: 'The angel Gabriel is sent to Mary; she gives her fiat, and the Word becomes flesh in her womb. We ponder God’s choice of a humble handmaid and her trusting yes.' },
  { id: 'joyful-2', mysterySetId: 'joyful', order: 2, name: 'The Visitation', scriptureRef: 'Lk 1:39-56', scriptureQuote: 'Most blessed are you among women, and blessed is the fruit of your womb.', fruitOfMystery: 'Love of Neighbor', description: 'Mary hastens to serve Elizabeth; John leaps in the womb and Mary sings the Magnificat. Charity and joy in the Holy Spirit fill this meeting of the two mothers.' },
  { id: 'joyful-3', mysterySetId: 'joyful', order: 3, name: 'The Nativity', scriptureRef: 'Lk 2:1-7', scriptureQuote: 'She gave birth to her firstborn son... and laid him in a manger.', fruitOfMystery: 'Poverty', description: 'Christ is born in Bethlehem and laid in a manger; shepherds are called to adore. God’s poverty and nearness to the lowly shine in the cold night.' },
  { id: 'joyful-4', mysterySetId: 'joyful', order: 4, name: 'The Presentation in the Temple', scriptureRef: 'Lk 2:22-24', scriptureQuote: 'Every male that opens the womb shall be consecrated to the Lord.', fruitOfMystery: 'Purity of Heart and Body', description: 'Mary and Joseph offer the Child according to the Law; Simeon and Anna proclaim salvation. The light of revelation is shown to Israel and the nations.' },
  { id: 'joyful-5', mysterySetId: 'joyful', order: 5, name: 'The Finding in the Temple', scriptureRef: 'Lk 2:41-52', scriptureQuote: "Did you not know that I must be in my Father's house?", fruitOfMystery: 'Devotion to Jesus', description: 'After three days, Mary and Joseph find the boy Jesus teaching in the temple. We meditate on Jesus’ obedience and Mary’s faithful, pondering heart.' },
  { id: 'sorrowful-1', mysterySetId: 'sorrowful', order: 1, name: 'The Agony in the Garden', scriptureRef: 'Mt 26:36-46', scriptureQuote: 'Not as I will, but as you will.', fruitOfMystery: "Obedience to God's Will", description: 'Jesus sweats blood and prays in Gethsemane, accepting the cup the Father gives. We unite our trials to His surrender and ask strength in temptation.' },
  { id: 'sorrowful-2', mysterySetId: 'sorrowful', order: 2, name: 'The Scourging at the Pillar', scriptureRef: 'Mt 27:26; Jn 19:1', scriptureQuote: 'He had Jesus scourged.', fruitOfMystery: 'Mortification', description: 'Christ is cruelly scourged though innocent. We consider sins of the flesh and our need for discipline, moved by love for the One who suffered for us.' },
  { id: 'sorrowful-3', mysterySetId: 'sorrowful', order: 3, name: 'The Crowning with Thorns', scriptureRef: 'Mt 27:27-31', scriptureQuote: 'Hail, King of the Jews!', fruitOfMystery: 'Courage', description: 'Soldiers mock Jesus as king with thorns and a reed scepter. We repent of pride and cowardice and honor Christ’s true kingship of truth and love.' },
  { id: 'sorrowful-4', mysterySetId: 'sorrowful', order: 4, name: 'The Carrying of the Cross', scriptureRef: 'Jn 19:17; Lk 23:26-32', scriptureQuote: 'They pressed into service a passer-by, Simon of Cyrene, to carry his cross.', fruitOfMystery: 'Patience', description: 'Jesus falls; Simon helps; Veronica wipes His face. We walk with Him, accepting daily crosses and serving those who suffer alongside us.' },
  { id: 'sorrowful-5', mysterySetId: 'sorrowful', order: 5, name: 'The Crucifixion and Death', scriptureRef: 'Jn 19:18-30; Lk 23:33-46', scriptureQuote: 'Father, into your hands I commend my spirit.', fruitOfMystery: 'Sorrow for Our Sins', description: 'Christ dies on the cross for our redemption; Mary stands at the foot. We gaze on His mercy, ask forgiveness, and trust His words of pardon and peace.' },
  { id: 'glorious-1', mysterySetId: 'glorious', order: 1, name: 'The Resurrection', scriptureRef: 'Lk 24:1-12; Jn 20:1-18', scriptureQuote: 'He is not here, but he has been raised.', fruitOfMystery: 'Faith', description: 'Jesus rises on the third day, conquering sin and death. The empty tomb is the pledge of our own resurrection and the joy of the Church.' },
  { id: 'glorious-2', mysterySetId: 'glorious', order: 2, name: 'The Ascension', scriptureRef: 'Acts 1:6-11; Mk 16:19', scriptureQuote: 'He was taken up into heaven and took his seat at the right hand of God.', fruitOfMystery: 'Hope', description: 'Christ ascends to the Father, promising the Spirit. Our humanity is brought into glory; we long for our true homeland and mission on earth.' },
  { id: 'glorious-3', mysterySetId: 'glorious', order: 3, name: 'The Descent of the Holy Spirit', scriptureRef: 'Acts 2:1-4', scriptureQuote: 'They were all filled with the holy Spirit.', fruitOfMystery: 'Wisdom', description: 'At Pentecost the Spirit fills Mary and the apostles. The Church is born to preach Christ to the world; we pray for the Spirit’s gifts in our lives.' },
  { id: 'glorious-4', mysterySetId: 'glorious', order: 4, name: 'The Assumption of Mary', scriptureRef: 'Tradition; cf. Lk 1:48-49; Rev 12', scriptureQuote: 'From now on will all ages call me blessed.', fruitOfMystery: 'Devotion to Mary', description: 'Mary is taken body and soul into heaven, the first fruits of redemption. We honor her as Mother and model, and trust in our own share in Christ’s victory.' },
  { id: 'glorious-5', mysterySetId: 'glorious', order: 5, name: 'The Coronation of Mary', scriptureRef: 'Rev 12:1', scriptureQuote: 'A woman clothed with the sun, with the moon under her feet.', fruitOfMystery: 'Grace of a Happy Death', description: 'Mary is crowned Queen beside her Son. We ask her intercession, especially at the hour of death, that we may be brought safely home to heaven.' },
  { id: 'luminous-1', mysterySetId: 'luminous', order: 1, name: 'The Baptism of Christ in the Jordan', scriptureRef: 'Mt 3:13-17; Mk 1:9-11', scriptureQuote: 'This is my beloved Son, with whom I am well pleased.', fruitOfMystery: 'Openness to the Holy Spirit', description: 'Jesus is baptized though sinless; the Spirit descends and the Father speaks. We recall our own baptism and call to sonship and mission.' },
  { id: 'luminous-2', mysterySetId: 'luminous', order: 2, name: 'The Wedding Feast at Cana', scriptureRef: 'Jn 2:1-12', scriptureQuote: 'Do whatever he tells you.', fruitOfMystery: 'To Jesus through Mary', description: 'At Mary’s intercession, Jesus turns water into wine, revealing His glory. We learn to obey His word and to bring every need to His Mother.' },
  { id: 'luminous-3', mysterySetId: 'luminous', order: 3, name: 'The Proclamation of the Kingdom of God', scriptureRef: 'Mk 1:14-15', scriptureQuote: 'The kingdom of God is at hand. Repent, and believe in the gospel.', fruitOfMystery: 'Conversion', description: 'Jesus preaches repentance and the nearness of God’s reign. We turn from sin, believe the gospel, and live as citizens of heaven already now.' },
  { id: 'luminous-4', mysterySetId: 'luminous', order: 4, name: 'The Transfiguration', scriptureRef: 'Mt 17:1-8; Lk 9:28-36', scriptureQuote: 'His face shone like the sun and his clothes became white as light.', fruitOfMystery: 'Desire for Holiness', description: 'On the mountain Jesus shows His divine glory to Peter, James, and John. We ask for a glimpse of His beauty to strengthen us for the cross.' },
  { id: 'luminous-5', mysterySetId: 'luminous', order: 5, name: 'The Institution of the Eucharist', scriptureRef: 'Mt 26:26-29; 1 Cor 11:23-26', scriptureQuote: 'Take and eat; this is my body.', fruitOfMystery: 'Adoration', description: 'At the Last Supper Christ gives His Body and Blood as food for the journey. We adore His Real Presence and thank Him for the sacrifice of the Mass.' },
];

/** Liturgical feast linked to each mystery (General Roman Calendar / US). */
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MYSTERY_FEAST = {
  'joyful-1': { feastName: 'Solemnity of the Annunciation', month: 3, day: 25 },
  'joyful-2': { feastName: 'Feast of the Visitation', month: 5, day: 31 },
  'joyful-3': { feastName: 'Solemnity of the Nativity of the Lord', month: 12, day: 25 },
  'joyful-4': { feastName: 'Feast of the Presentation of the Lord', month: 2, day: 2 },
  'joyful-5': {
    feastName: 'Holy Family',
    moveableNote:
      'Sunday within the Octave of Christmas (the Sunday after December 25; date varies each year)',
  },
  'sorrowful-1': {
    feastName: 'Holy Thursday',
    moveableNote:
      'Evening of Holy Thursday at the beginning of the Paschal Triduum (date varies each year)',
  },
  'sorrowful-2': {
    feastName: 'Good Friday',
    moveableNote: 'Friday of Holy Week (date varies each year)',
  },
  'sorrowful-3': {
    feastName: 'Good Friday',
    moveableNote: 'Friday of Holy Week (date varies each year)',
  },
  'sorrowful-4': {
    feastName: 'Good Friday',
    moveableNote: 'Friday of Holy Week (date varies each year)',
  },
  'sorrowful-5': {
    feastName: 'Good Friday',
    moveableNote: 'Friday of Holy Week (date varies each year)',
  },
  'glorious-1': {
    feastName: 'Easter Sunday',
    moveableNote:
      'First Sunday after the first full moon on or after March 21 (date varies each year)',
  },
  'glorious-2': {
    feastName: 'Ascension of the Lord',
    moveableNote:
      'Forty days after Easter — Thursday in the universal calendar; many U.S. dioceses observe the following Sunday (date varies)',
  },
  'glorious-3': {
    feastName: 'Pentecost Sunday',
    moveableNote: 'Fifty days after Easter (date varies each year)',
  },
  'glorious-4': {
    feastName: 'Solemnity of the Assumption of the Blessed Virgin Mary',
    month: 8,
    day: 15,
  },
  'glorious-5': { feastName: 'Queenship of the Blessed Virgin Mary', month: 8, day: 22 },
  'luminous-1': {
    feastName: 'Feast of the Baptism of the Lord',
    moveableNote: 'Sunday after the Epiphany (date varies each year)',
  },
  'luminous-2': {
    feastName: 'Second Sunday in Ordinary Time (Year C)',
    moveableNote:
      'When the Gospel of Cana is proclaimed; not a fixed calendar date (varies each year)',
  },
  'luminous-3': {
    feastName: 'Christ’s public ministry',
    moveableNote: 'Meditated throughout Ordinary Time; no single feast day on the calendar',
  },
  'luminous-4': { feastName: 'Feast of the Transfiguration of the Lord', month: 8, day: 6 },
  'luminous-5': {
    feastName: 'Holy Thursday & Corpus Christi',
    moveableNote:
      'Institution of the Eucharist at the Mass of the Lord’s Supper (Holy Thursday); Corpus Christi follows Trinity Sunday (dates vary)',
  },
};

/** @param {{ month?: number, day?: number }} feast */
export function formatMysteryFeastDate(feast) {
  if (!feast?.month || !feast?.day) return null;
  return `${MONTH_NAMES[feast.month - 1]} ${feast.day}`;
}

function withFeastObservance(mystery) {
  if (!mystery) return null;
  const feast = MYSTERY_FEAST[mystery.id] ?? null;
  if (!feast) return mystery;
  const feastDate = formatMysteryFeastDate(feast);
  return { ...mystery, feast, feastDate };
}

// --- Prayers (opening, decade, closing) — USCCB / tradition ---
export const PRAYERS = [
  { id: 'sign_of_the_cross', name: 'Sign of the Cross', type: 'opening', order: 1, text: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.' },
  { id: 'apostles_creed', name: "Apostles' Creed", type: 'opening', order: 2, text: "I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen." },
  { id: 'our_father', name: 'Our Father', type: 'opening', order: 3, text: 'Our Father, who art in heaven, hallowed be thy name; thy kingdom come, thy will be done on earth as it is in heaven. Give us this day our daily bread, and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.' },
  { id: 'hail_mary', name: 'Hail Mary', type: 'opening', order: 4, text: 'Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.' },
  { id: 'glory_be', name: 'Glory Be', type: 'opening', order: 5, text: 'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.' },
  { id: 'fatima_prayer', name: 'Fatima Prayer', type: 'decade', order: 6, text: 'O my Jesus, forgive us our sins, save us from the fires of hell; lead all souls to Heaven, especially those who have most need of thy mercy.', optional: true },
  { id: 'hail_holy_queen', name: 'Hail Holy Queen', type: 'closing', order: 7, text: 'Hail, holy Queen, mother of mercy, our life, our sweetness, and our hope. To you we cry, poor banished children of Eve; to you we send up our sighs, mourning and weeping in this valley of tears. Turn, then, most gracious advocate, your eyes of mercy toward us; and after this, our exile, show unto us the blessed fruit of your womb, Jesus. O clement, O loving, O sweet Virgin Mary.' },
  { id: 'rosary_dialogue', name: 'Pray for us, O holy Mother of God', type: 'closing', order: 8, text: 'V. Pray for us, O holy Mother of God.\nR. That we may be made worthy of the promises of Christ.' },
  { id: 'concluding_prayer', name: 'Concluding Prayer', type: 'closing', order: 9, text: 'Let us pray: O God, whose Only Begotten Son, by his life, Death, and Resurrection, has purchased for us the rewards of eternal life, grant, we beseech thee, that while meditating on these mysteries of the most holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.' },
];

/** About text for center-disc “tap for info” on Sign of the Cross steps. */
export const SIGN_OF_THE_CROSS_INFO = {
  id: 'sign_of_the_cross',
  title: 'Sign of the Cross',
  description:
    'The Sign of the Cross is a short prayer in words and gesture that professes faith in the Holy Trinity—Father, Son, and Holy Spirit—and recalls the cross on which Christ won our salvation. Catholics use it to begin and end prayer, to receive a blessing, and to mark sacred moments in the day.',
  howTo:
    'With your right hand, touch your forehead as you say “In the name of the Father,” your chest at “and of the Son,” your left shoulder at “and of the Holy Spirit,” then your right shoulder (in the Latin custom) as you finish. End with “Amen.” Some Eastern Catholic and Orthodox Christians touch right shoulder before left; both customs honor the same prayer.',
  inRosary:
    'The rosary opens and closes with the Sign of the Cross. It gathers your attention, unites the decades with the Trinity, and reminds you that every Hail Mary and mystery is prayed in Christ’s name.',
};

export function getSignOfTheCrossInfo() {
  return SIGN_OF_THE_CROSS_INFO;
}

const SET_IDS = ['joyful', 'sorrowful', 'glorious', 'luminous'];

/**
 * Suggested mystery set for a given date (weekday only; no API).
 * Mon/Sat → joyful, Tue/Fri → sorrowful, Wed/Sun → glorious, Thu → luminous.
 * @param {Date} [date] - Defaults to now
 * @returns {{ setId: string, set: object }}
 */
export function getRosaryForToday(date = new Date()) {
  const weekday = date.getDay(); // 0 Sun .. 6 Sat
  const set = MYSTERY_SETS.find((s) => s.weekdaySuggestions.includes(weekday));
  const setId = set ? set.id : 'glorious';
  return { setId, set: set || MYSTERY_SETS[2] };
}

export function getMysterySetById(id) {
  return MYSTERY_SETS.find((s) => s.id === id) || null;
}

export function getMysteriesBySetId(mysterySetId) {
  return MYSTERIES.filter((m) => m.mysterySetId === mysterySetId)
    .sort((a, b) => a.order - b.order)
    .map(withFeastObservance);
}

export function getMysteryById(id) {
  return withFeastObservance(MYSTERIES.find((m) => m.id === id) || null);
}

export function getPrayerById(id) {
  return PRAYERS.find((p) => p.id === id) || null;
}

export function getDecadeLabel(order) {
  const labels = ['The First Decade', 'The Second Decade', 'The Third Decade', 'The Fourth Decade', 'The Fifth Decade'];
  return labels[order - 1] || `Decade ${order}`;
}

/** Whether setId is a valid mystery set id */
export function isValidSetId(setId) {
  return SET_IDS.includes(setId);
}

// --- Bead sequence for interactive rosary (opening → 5 decades → closing) ---
const openingPrayerIds = ['sign_of_the_cross', 'apostles_creed', 'our_father', 'hail_mary', 'hail_mary', 'hail_mary', 'glory_be'];
const closingPrayerIds = ['hail_holy_queen', 'rosary_dialogue', 'concluding_prayer', 'sign_of_the_cross'];

/**
 * Build full sequence of "beads" (steps) for one rosary. Each step has prayerName, text, and optional decadeOrder, hailMaryInDecade, mystery.
 * @param {string} mysterySetId - joyful | sorrowful | glorious | luminous
 * @returns {{ steps: Array<{ prayerName: string, text: string, decadeOrder?: number, hailMaryInDecade?: number, mystery?: object }>, mysterySet: object }}
 */
export function buildRosarySteps(mysterySetId) {
  const mysterySet = getMysterySetById(mysterySetId) || MYSTERY_SETS[0];
  const mysteries = getMysteriesBySetId(mysterySetId);
  const steps = [];
  const getPrayer = (id) => PRAYERS.find((p) => p.id === id);

  // Opening: cross, creed, our father, 3 hail mary, glory be
  for (const id of openingPrayerIds) {
    const p = getPrayer(id);
    if (p) steps.push({ prayerName: p.name, text: p.text });
  }

  // Five decades: 1 Our Father + 10 Hail Mary + Glory Be + Fatima Prayer (after each decade)
  const ourFather = getPrayer('our_father');
  const hailMary = getPrayer('hail_mary');
  const gloryBe = getPrayer('glory_be');
  const fatimaPrayer = getPrayer('fatima_prayer');
  for (let d = 0; d < 5; d++) {
    const mystery = mysteries[d] || null;
    if (ourFather) steps.push({ prayerName: ourFather.name, text: ourFather.text, decadeOrder: d + 1, mystery });
    for (let h = 1; h <= 10; h++) {
      if (hailMary) steps.push({ prayerName: hailMary.name, text: hailMary.text, decadeOrder: d + 1, hailMaryInDecade: h, mystery });
    }
    if (gloryBe) steps.push({ prayerName: gloryBe.name, text: gloryBe.text, decadeOrder: d + 1, mystery });
    if (fatimaPrayer) {
      steps.push({
        prayerName: fatimaPrayer.name,
        text: fatimaPrayer.text,
        decadeOrder: d + 1,
        mystery,
      });
    }
  }

  // Closing
  for (const id of closingPrayerIds) {
    const p = getPrayer(id);
    if (p) steps.push({ prayerName: p.name, text: p.text });
  }

  return { steps, mysterySet };
}
