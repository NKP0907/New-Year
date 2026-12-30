/**
 * Central personalization configuration for the New Year 2027 surprise.
 * Edit `PERSONAL` and `OUR_STORY_MESSAGES` below.
 */

export const PERSONAL = {
  HER_NAME: 'Neha',
  YOUR_NAME: 'Your Name',
  MEETING_DATE: '22 September 2026',
  NEW_YEAR: '2027',
  TIMEZONE: 'Asia/Kolkata',
  /** Exact midnight entering 2027 in India Standard Time (+05:30). */
  COUNTDOWN_TARGET_ISO: '2027-01-01T00:00:00+05:30',
} as const;

export interface StoryMessage {
  sender: 'her' | 'you';
  text: string;
}

/**
 * Editable chat milestones for Scene 2 ("Our Story").
 * Replace these placeholder lines with your own short, real milestones (under ~8 words each).
 */
export const OUR_STORY_MESSAGES: ReadonlyArray<StoryMessage> = [
  { sender: 'you', text: 'That first message on 22 September...' },
  { sender: 'her', text: 'And the wait for your first reply' },
  { sender: 'you', text: 'Bas thodi si baat shuru hui thi' },
  { sender: 'her', text: 'Phir baatein kab lambi ho gayi' },
  { sender: 'you', text: 'Late night chats became my favorite part' },
  { sender: 'her', text: 'Chhoti si hasi, bina wajah smile' },
  { sender: 'you', text: 'And somehow, here we are today' },
];

export const EXPERIENCE_COPY = {
  opening: {
    greeting: `Hey, ${PERSONAL.HER_NAME}...`,
    subtitle: 'I have a little surprise for you',
    ctaLabel: "Let's Go ✨",
  },
  ourStory: {
    subtitle: `Since ${PERSONAL.MEETING_DATE}`,
    tapHint: 'Tap anywhere to continue',
    nextLabel: 'Next',
  },
  wishStar: {
    prompt: 'Close your eyes, make a wish...',
    starHint: 'Tap the glowing star',
    messages: [
      'More happiness.',
      'More laughter.',
      'Sweet memories.',
      'Always together.',
    ],
    nextLabel: 'Continue',
  },
  withYou: {
    line: `I want to start ${PERSONAL.NEW_YEAR} with you.`,
    continueLabel: 'Continue',
  },
  finale: {
    helloTitle: `HELLO, ${PERSONAL.NEW_YEAR}!`,
    happyNewYear: `HAPPY NEW YEAR, ${PERSONAL.HER_NAME.toUpperCase()}! ❤️`,
    togetherLine: `Starting ${PERSONAL.NEW_YEAR} together.`,
    wishLine: 'Wishing you endless joy and sweet memories.',
    crossedLine: `From ${PERSONAL.MEETING_DATE} to today.`,
    closingLine: 'Keep smiling, always. ❤️',
    countdownPassedLabel: `Happy New Year ${PERSONAL.NEW_YEAR}!`,
    celebrateAgainLabel: 'Celebrate Again',
    continueLabel: 'Continue',
  },
  goodbye: {
    firstLine: 'But what happened on 30/12, and what you told me that day, hurts more than anything.',
    secondLine: 'So now, I think this is an official goodbye.',
    replayLabel: 'Watch Again ↻',
  },
} as const;
