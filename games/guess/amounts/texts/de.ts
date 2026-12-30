/** The question and what is counted, for every scene in scenes.ts */
export const amountText = {
  geese: { text: 'Wie viele Gänse fliegen hier?', unit: 'Gänse' },
  sweets: { text: 'Wie viele Bonbons sind in dem Glas?', unit: 'Bonbons' },
  sheep: { text: 'Wie viele Schafe stehen auf der Wiese?', unit: 'Schafe' },
  lights: { text: 'Wie viele Lichter leuchten an dem Baum?', unit: 'Lichter' },
  fish: { text: 'Wie viele Fische schwimmen hier?', unit: 'Fische' },
  balloons: { text: 'Wie viele Luftballons sind das?', unit: 'Luftballons' },
};

/** Shown with the answer: something about counting and guessing or about the thing, at most 140 characters, with its source */
export const amountFacts: Record<keyof typeof amountText, string> = {
  // https://en.wikipedia.org/wiki/V_formation
  geese: 'Ziehende Gänse fliegen gern im V: Wahrscheinlich gibt der Flügelschlag der vorderen den hinteren etwas Auftrieb.',
  // https://en.wikipedia.org/wiki/Wisdom_of_the_crowd
  sweets: 'Viele zusammen schätzen gut: 1906 rieten 800 Leute, was ein Ochse wiegt. Die Mitte lag nur ein Prozent daneben.',
  // https://en.wikipedia.org/wiki/Yan_tan_tethera
  sheep: 'Hirten in Nordengland zählten „yan, tan, tethera“ bis 20, steckten einen Kiesel ein und fingen wieder von vorn an.',
  // https://en.wikipedia.org/wiki/Christmas_lights
  lights: 'Der erste Baum mit elektrischem Licht stand 1882 in New York: 80 Birnen, so groß wie Walnüsse. Vorher nahm man Kerzen.',
  // https://en.wikipedia.org/wiki/Shoaling_and_schooling
  fish: 'Im Schwarm hält jeder Fisch die anderen im Auge. Wird es dunkel, geraten die meisten Schwärme durcheinander.',
  // https://de.wikipedia.org/wiki/Luftballon
  balloons: 'Den ersten Gummiballon machte 1824 der Physiker Michael Faraday. Innen war Mehl, damit nichts zusammenklebt.',
};
