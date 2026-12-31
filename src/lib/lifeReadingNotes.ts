import type { VEDIC_NAKSHATRAS, VedicMoonSign } from './kundali';

// Original reflection prompts inspired by the Moon-sign chapter of Varāhamihira’s Bṛhat Jātaka.
export const moonSignNotes: Record<VedicMoonSign, { focus: string; reflection: string }> = {
  Aries: {
    focus: 'initiative and the pace of your decisions',
    reflection: 'Recall a time you acted before the plan was clear. For a choice you face now, test one small step you can reverse and set a time to decide what to do next.',
  },
  Taurus: {
    focus: 'steadiness and what’s worth keeping',
    reflection: 'Pick a routine that helped you through a busy week. Keep the part that worked and change one detail that made it harder to stick with.',
  },
  Gemini: {
    focus: 'curiosity and how you exchange ideas',
    reflection: 'Bring a question you keep asking to someone with firsthand experience. Write down one thing the conversation changes about your plan.',
  },
  Cancer: {
    focus: 'belonging, familiar places and trusted relationships',
    reflection: 'Think of a person or place where you feel at home. Identify one detail that creates that feeling and bring it into your week.',
  },
  Leo: {
    focus: 'generosity and the courage to be seen',
    reflection: 'Tell someone what you appreciate about work they rarely get credit for. When you share your own work, say what you hope people take from it.',
  },
  Virgo: {
    focus: 'craft and the details that make work useful',
    reflection: 'Take one instruction people regularly ask you to clarify. Rewrite it with a concrete example and see whether it answers the next question.',
  },
  Libra: {
    focus: 'reciprocity and how you negotiate shared decisions',
    reflection: 'In a shared decision, write down what each person is giving and what each hopes to gain. Ask whether both would accept the arrangement as written.',
  },
  Scorpio: {
    focus: 'privacy and what it takes to trust someone',
    reflection: 'Before a difficult conversation, decide what you’re ready to share. Choose one honest question you can ask without assuming you know the answer.',
  },
  Sagittarius: {
    focus: 'learning through exploration',
    reflection: 'Take an idea you’ve been reading about and test it by doing something small. Note what the experience taught you that was missing from the reading.',
  },
  Capricorn: {
    focus: 'responsibility and the pace of long-term work',
    reflection: 'Choose a responsibility that recurs each week. Give it a fixed time and a stopping point so it’s easier to keep doing it.',
  },
  Aquarius: {
    focus: 'friendship and endurance through changing circumstances',
    reflection: 'Think of a friend or group you want to stay close to as your routines change. Suggest a way to stay in touch that everyone can keep up.',
  },
  Pisces: {
    focus: 'learning and what nurtures close bonds',
    reflection: 'Set aside time to learn about something a person you care about enjoys. Ask them to show you one part they wish more people understood.',
  },
};

// Original reflection prompts inspired by the birth-star chapter of Varāhamihira’s Bṛhat Saṃhitā.
export const nakshatraNotes: Record<(typeof VEDIC_NAKSHATRAS)[number], string> = {
  Ashwini: 'Try the smallest hands-on version of an idea before you plan the full project.',
  Bharani: 'Choose one commitment you want to stand by. Say what you can deliver and when.',
  Krittika: 'Shorten a draft or a to-do list by removing one thing that doesn’t serve its purpose.',
  Rohini: 'Choose something to tend regularly, like a plant or a skill. Name the small sign of growth you’ll look for next week.',
  Mrigashira: 'Pick a subject you keep circling back to. Write one question about it you could answer through a visit or conversation.',
  Ardra: 'After a frustrating exchange, write down what actually happened and what you assumed before you respond.',
  Punarvasu: 'Revisit a project you set aside. Use what you already have and leave out one step that made the first attempt harder.',
  Pushya: 'Offer one form of practical help, such as a meal or a lift. Ask the person what would help most.',
  Ashlesha: 'Before saying yes to an unclear request, write down what it would commit you to. Ask for a detail you need to decide.',
  Magha: 'Ask an older relative or mentor about a practice they inherited. Choose one part you’d like to carry forward.',
  'Purva Phalguni': 'Give unhurried time to a shared pleasure, like a meal, a game, or making something together.',
  'Uttara Phalguni': 'Check in with someone you work with regularly. Agree on who will handle the next step and when you’ll check back.',
  Hasta: 'Make something with your hands or practise a small technique. See if you can show someone else how you did it.',
  Chitra: 'Redesign an object or page you use often. Change one visible detail and see whether it becomes easier to use.',
  Swati: 'Try your own approach to one part of a shared task. Show someone the result before committing to the rest.',
  Vishakha: 'When another person’s progress motivates you, name one milestone of your own and check your progress in a week.',
  Anuradha: 'Make a small plan with a friend who lives far away. Offer a date they can respond to.',
  Jyeshtha: 'Name one duty you’ve been handling alone. Ask someone you trust to take over one part and agree when to check in.',
  Mula: 'Trace a problem that keeps returning back to the earliest cause you can change. Try one fix there first.',
  'Purva Ashadha': 'Write down a cause or promise you care about. Name one action this week that would support it.',
  'Uttara Ashadha': 'Set a fair standard for a long project you share. Agree on how you’ll check that everyone can keep it.',
  Shravana: 'Ask someone to talk you through a skill they know. Repeat one step back in your own words and check what you missed.',
  Dhanishta: 'Give a group task a rhythm everyone can follow. Try a regular check-in where each person has a turn to speak.',
  Shatabhisha: 'Choose a concern you can observe directly. Keep notes for a week, then describe what you saw as plainly as you can.',
  'Purva Bhadrapada': 'Compare what a serious commitment costs in time and attention with the reason you took it on. Decide what you can give it now.',
  'Uttara Bhadrapada': 'Think of a problem that took time to settle. Tell someone what helped and give them space to decide what fits their situation.',
  Revati: 'Make a handoff easier for someone. Send the next step, who to contact, and one detail you wish someone had told you.',
};
