import type { VEDIC_NAKSHATRAS, VedicMoonSign } from './kundali';

type SignPortrait = {
  nature: string;
  work: string;
  connection: string;
  resources: string;
  underPressure: string;
};

// Original interpretations informed by Varāhamihira’s Bṛhat Jātaka, chapter 17.
export const signPortraits: Record<VedicMoonSign, SignPortrait> = {
  Aries: {
    nature: 'You may feel most like yourself when there is room to take the first step, especially when others are still weighing up the options.',
    work: 'You may work best with an outcome you can own, quick feedback, and room to change course once you see what happens.',
    connection: 'You may show interest by making the first move and feel close to people who tell you plainly where they stand.',
    resources: 'You may feel drawn to spending that lets you start something right away. Interest can cool once the challenge is familiar.',
    underPressure: 'When you feel stuck, you may move quickly just to regain momentum. A quick response can leave little room to notice what others are feeling.',
  },
  Taurus: {
    nature: 'Familiar places and steady rhythms may help you feel grounded. Once something has proved its worth, you tend to give it time to grow.',
    work: 'You may do your best work when you can improve a craft steadily and see a finished result worth keeping.',
    connection: 'You may read affection in dependable actions, such as someone remembering the small things you like or making time for you regularly.',
    resources: 'Good materials, familiar comforts, and purchases you can use for a long time may feel worth paying for.',
    underPressure: 'Sudden changes may send you back to familiar routines. It can take time to revise a decision once you have built your life around it.',
  },
  Gemini: {
    nature: 'You may come alive in conversation, moving easily between curiosity, humour, and a serious question when something catches your attention.',
    work: 'You may enjoy work that lets you ask questions, exchange ideas, and translate what you learn for different people.',
    connection: 'Playful exchanges and room to talk things through may matter to you. You often feel closer once you know how someone thinks.',
    resources: 'You may enjoy researching options and spending on things that teach you something or give you variety.',
    underPressure: 'You may talk through several possibilities in quick succession. That can uncover new options and make it harder to settle on one.',
  },
  Cancer: {
    nature: 'You may be warm and protective with people you trust, taking time to open up in unfamiliar company. You often show care by remembering what makes someone feel at home.',
    work: 'A team where people keep their word may bring out your best work. You may be especially good at noticing who needs support before they ask.',
    connection: 'You may look for steady signs of care, such as someone checking in after a hard day or following through on a small promise.',
    resources: 'You may put a high value on everyday security and use your resources to make life more comfortable for the people close to you.',
    underPressure: 'You may grow quiet when a conversation feels unsafe. Time and a familiar setting may make it easier to say what bothered you.',
  },
  Leo: {
    nature: 'You may be generous with encouragement and feel most engaged when you have something personal to contribute or share.',
    work: 'Work you can stand behind in public may bring out your energy. You may enjoy giving a project a voice and crediting people who helped shape it.',
    connection: 'You may show affection openly and feel close to people who notice the effort you put into making them feel welcome.',
    resources: 'You may value spending that makes a gathering memorable or supports a craft you take pride in.',
    underPressure: 'You may keep up a confident front when feedback feels personal. It can take a while to say how much something mattered to you.',
  },
  Virgo: {
    nature: 'You may notice small details that make someone’s day easier. Care can come through in the way you make things clearer, tidier, or more useful.',
    work: 'You may find satisfaction in improving a process, spotting an inconsistency, or building something people can use without extra explanation.',
    connection: 'You may show care by remembering what someone needs and following up with practical help. Advice can come to mind before reassurance does.',
    resources: 'You may want to know what you are paying for and whether it solves a real problem. A well-organised set of everyday essentials can feel satisfying.',
    underPressure: 'You may focus harder on what can be fixed. That can make a situation feel manageable and leave you carrying details others could handle.',
  },
  Libra: {
    nature: 'You may naturally hear more than one side of a situation and notice when a conversation gives one person less room than another.',
    work: 'You may enjoy roles where you can bring people to an agreement or make an experience feel thoughtful for everyone who uses it.',
    connection: 'You may feel closest when both people show interest and share decisions. You can spend time looking for the wording that will land well.',
    resources: 'You may care about fairness in a shared expense and be willing to spend on a well-made object or a thoughtful gift.',
    underPressure: 'You may delay a choice while weighing everyone’s needs. In tense situations, your own preference can be the last one you voice.',
  },
  Scorpio: {
    nature: 'You may take time to reveal how much something matters to you. Once your attention is engaged, you may follow a question further than most people expect.',
    work: 'You may do well where discretion and persistence matter, especially when you can investigate why a problem keeps returning.',
    connection: 'You may need time to observe whether someone is consistent. Trust can make room for more direct and candid conversations.',
    resources: 'You may want to understand the terms before sharing money or taking on an obligation. Keeping some resources private may feel reassuring.',
    underPressure: 'You may keep your reaction to yourself as you work out what changed. An unclear situation can take up a lot of your attention.',
  },
  Sagittarius: {
    nature: 'You may feel energised by new places, ideas, and conversations that give you room to revise how you see the world.',
    work: 'You may value work where you can see the wider purpose, learn from experience, and pass on what you have figured out.',
    connection: 'You may feel close to someone through a shared experience and value enough independence for each of you to bring back a new story.',
    resources: 'You may feel especially willing to spend on a trip, a class, or an experience that gives you a different perspective.',
    underPressure: 'You may look for a change of scene or a wider perspective. A blunt remark can come out while you are trying to clear the air.',
  },
  Capricorn: {
    nature: 'You may take pride in being someone people can rely on. You often reveal what matters through steady effort and promises you keep.',
    work: 'Defined responsibilities and visible milestones may suit you, especially when your effort builds a durable result over time.',
    connection: 'You may show affection by making a plan, keeping a promise, or taking a practical problem off someone’s hands.',
    resources: 'You may feel at ease when you understand future obligations and can see progress toward a long-term goal.',
    underPressure: 'You may take on one more responsibility before saying you are stretched. Pausing can feel harder than finishing the next task.',
  },
  Aquarius: {
    nature: 'You may be drawn to people with different perspectives and give yourself time to form a view of your own.',
    work: 'You may enjoy improving how a group works or testing an idea that solves a shared problem in an unexpected way.',
    connection: 'Friendship and personal space may help you feel close. You can show affection by taking someone’s unusual interests seriously.',
    resources: 'You may value tools that give you independence or can be shared. A new idea can be appealing when you see a real use for it.',
    underPressure: 'You may step back and try to understand how the situation fits together. People can read that distance as indifference while you are thinking.',
  },
  Pisces: {
    nature: 'You may be sensitive to the mood around you and quick to picture how a situation feels from another person’s side.',
    work: 'You may feel engaged when there is room for imagination or care, especially when a clear brief gives you something concrete to build on.',
    connection: 'You may feel close through shared music, stories, or conversations that give both people space to be honest about their feelings.',
    resources: 'You may be willing to give toward something that matters to you or spend on experiences you can share with someone.',
    underPressure: 'You may absorb other people’s worries before recognising your own. Quiet time can help you work out which feelings need your attention.',
  },
};

// Original interpretations informed by Varāhamihira’s Bṛhat Saṃhitā, chapter 101.
export const birthStarPortraits: Record<(typeof VEDIC_NAKSHATRAS)[number], string> = {
  Ashwini: 'You may be quick to learn by doing. Starting feels natural, and interest may fade once the problem becomes routine.',
  Bharani: 'You may take a promise seriously and keep going when it becomes inconvenient. You can be particular about who shares the responsibility.',
  Krittika: 'You may spot the one detail that weakens an otherwise sound idea. Your directness can bring clarity and catch people off guard.',
  Rohini: 'You may have a feel for making things more inviting and giving them the steady care they need to grow.',
  Mrigashira: 'One detail can send you looking for the rest of the story. You may stay curious after other people have already made up their minds.',
  Ardra: 'A frustrating situation may make you want to understand what went wrong. You can stay with questions other people would prefer to leave alone.',
  Punarvasu: 'You may be good at returning to something after a setback and finding a simpler way to begin again.',
  Pushya: 'You may see how much a meal, a lift, or an ordinary check-in matters. It can feel natural to take on a regular caring role.',
  Ashlesha: 'You may pick up on shifts in tone and notice what people leave unsaid. When a situation is unclear, impressions can turn into assumptions before you check them.',
  Magha: 'You may give weight to where you come from and to the people who have taught you. Handing on something they gave you may feel meaningful.',
  'Purva Phalguni': 'You may relax through good company, creative play, or a shared pleasure that gives everyone time to be themselves.',
  'Uttara Phalguni': 'You may take satisfaction in a partnership that gives both people something useful to build. Clear promises can make that trust easier.',
  Hasta: 'You may understand a skill best once you can try it yourself. Small improvements in technique can hold your attention for a long time.',
  Chitra: 'You may notice how the shape, layout, or finish changes the way people experience something. Making it fit your idea of it can feel deeply satisfying.',
  Swati: 'You may value the freedom to find your own way through a task. A flexible arrangement can make it easier to cooperate.',
  Vishakha: 'A clear aim may sharpen your focus, and someone else’s progress can give you energy. Comparison can also make your own progress harder to see.',
  Anuradha: 'You may keep a friendship going across distance or shifting routines by showing up in small, regular ways.',
  Jyeshtha: 'You may feel protective when a responsibility lands on you. It can be hard to set it down once people know they can turn to you.',
  Mula: 'You may keep asking what started a recurring problem. An explanation often feels useful once it gets down to something you can change.',
  'Purva Ashadha': 'You may speak with conviction when a principle or a close relationship is involved. A promise can matter long after the original moment has passed.',
  'Uttara Ashadha': 'You may feel satisfied by commitments that hold up over time and people who follow through even when the initial excitement has faded.',
  Shravana: 'You may remember what someone showed or told you and pick up a skill from listening to how an experienced person does it.',
  Dhanishta: 'You may have a feel for a group’s rhythm and notice when it is time to build momentum or give someone else a turn.',
  Shatabhisha: 'You may prefer to observe something for yourself and speak plainly about what you see. Some questions take you time to sort out in private.',
  'Purva Bhadrapada': 'When a commitment feels important, you may think hard about what it asks of you. That intensity can take a lot of your attention.',
  'Uttara Bhadrapada': 'You may be willing to sit with a difficulty until it settles. That patience can make it easier for people to tell you what they are still working through.',
  Revati: 'You may notice who needs a little guidance as things change. Remembering the next step for someone else can come naturally to you.',
};
