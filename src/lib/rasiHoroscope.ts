import { getVedicMoonProfile, VEDIC_RASI_NAMES } from './kundali';
import { zodiacSigns } from './horoscope';

export const rasiSigns = VEDIC_RASI_NAMES.map((rasi, index) => ({
  rasi,
  sign: zodiacSigns[index].name,
  symbol: zodiacSigns[index].symbol,
}));

const indiaTimeZone = 'Asia/Kolkata';
const datePartsFormatter = new Intl.DateTimeFormat('en-GB', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: indiaTimeZone,
});
const dateLabelFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'full', timeZone: indiaTimeZone,
});

const themes = [
  {
    title: 'Start with yourself',
    reflection: 'Pay attention to what brings your energy back. A small adjustment to how you begin the day may give the rest of it more room.',
    prompt: 'What can you change about your own routine before asking more of yourself?',
  },
  {
    title: 'Choose what is worth keeping',
    reflection: 'Put your words and resources toward something you value. A pause before you spend, promise, or reply can make the choice clearer.',
    prompt: 'Which small commitment would reflect what matters most to you?',
  },
  {
    title: 'Take the first small step',
    reflection: 'A short message, a question, or a practical errand can move an idea forward. Look for the step that makes the next one easier.',
    prompt: 'Who could you reach out to with one clear question?',
  },
  {
    title: 'Make room to settle',
    reflection: 'Notice what helps you feel at home. A familiar routine or an honest conversation can make the day feel easier to handle.',
    prompt: 'What is one thing you can do to make your space feel more comfortable?',
  },
  {
    title: 'Make time to play',
    reflection: 'Follow an idea far enough to see what it becomes. Set aside a little time for something enjoyable without needing a useful outcome.',
    prompt: 'What would you try today if you could stay curious about the result?',
  },
  {
    title: 'Simplify the daily work',
    reflection: 'Put steady attention on one routine, loose end, or practical skill. A task that has been weighing on you may be easier when broken into parts.',
    prompt: 'Which task could become manageable if you split it into two steps?',
  },
  {
    title: 'Meet someone halfway',
    reflection: 'Give a conversation enough room for both people to finish their thought. A specific request can help you see what a fair arrangement would look like.',
    prompt: 'Where would it help to ask someone what they need from you?',
  },
  {
    title: 'Look beneath the surface',
    reflection: 'Give yourself time to notice what keeps coming up. Think through a shared concern in private or discuss it with someone you trust.',
    prompt: 'Which detail would help you understand a situation you have been avoiding?',
  },
  {
    title: 'Follow a question',
    reflection: 'Explore a different explanation, lesson, or point of view. A few minutes with an unfamiliar idea can change how you approach something familiar.',
    prompt: 'What is one thing you would like to understand better by the end of today?',
  },
  {
    title: 'Bring one priority into focus',
    reflection: 'Give the work you want to be known for a clear place in your day. Define the part you can finish and let that guide what you do first.',
    prompt: 'What would count as a useful piece of progress today?',
  },
  {
    title: 'Make a connection',
    reflection: 'Consider which friendships or groups give your plans more room to grow. A check-in or a shared idea can help you find common ground.',
    prompt: 'Who would enjoy hearing about something you are working toward?',
  },
  {
    title: 'Leave space for a quieter pace',
    reflection: 'Make a little room to rest, reflect, or close out what is unfinished. A simple ending can leave you with more attention for tomorrow.',
    prompt: 'What could you set aside or finish before the day ends?',
  },
] as const;

export function getRasiHoroscope(rasi: string, now: Date = new Date()) {
  const key = rasi.trim().toLowerCase();
  const natalIndex = rasiSigns.findIndex((entry) => entry.rasi.toLowerCase() === key || entry.sign.toLowerCase() === key);
  if (natalIndex < 0) throw new RangeError('Choose a valid Vedic Moon sign.');

  const parts = datePartsFormatter.formatToParts(now);
  const dateISO = ['year', 'month', 'day'].map((unit) => {
    const value = parts.find(({ type }) => type === unit)?.value;
    return value?.padStart(unit === 'year' ? 4 : 2, '0');
  }).join('-');
  // A fixed noon IST sample keeps the reflection stable for the entire calendar day.
  const transit = getVedicMoonProfile(new Date(`${dateISO}T12:00:00+05:30`));
  const transitIndex = VEDIC_RASI_NAMES.indexOf(transit.rasi);
  // Count the natal Moon sign as the first sign, following Brihat Samhita chapter 104.
  const house = (transitIndex - natalIndex + rasiSigns.length) % rasiSigns.length + 1;

  return {
    ...rasiSigns[natalIndex],
    dateISO,
    dateFormatted: dateLabelFormatter.format(now),
    transitRasi: transit.rasi,
    transitSign: transit.moonSign,
    house,
    ...themes[house - 1],
    basis: `The Moon is in ${transit.rasi} at noon IST. It is at position ${house} of 12, counting ${rasiSigns[natalIndex].rasi} as one.`,
  };
}
