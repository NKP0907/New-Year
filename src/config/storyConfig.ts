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
    subtitle: 'I made this for you, with my whole heart',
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
    leadLine: 'I had planned to ask you something.',
    questionLine: 'Neha, will you be my girlfriend and start 2027 with me?',
    afterLine: 'I meant every single word of it.',
    continueLabel: 'Continue',
  },
  finale: {
    helloTitle: `HELLO, ${PERSONAL.NEW_YEAR}!`,
    imaginedLine: 'This is how I imagined our midnight.',
    yesLine: 'Me saying it to you first. You saying yes.',
    waitingLine: 'Since 22 September 2026, I was waiting for this night.',
    thoughtLine: 'I really thought we would get here together.',
    countdownPassedLabel: `Happy New Year ${PERSONAL.NEW_YEAR}!`,
    celebrateAgainLabel: 'Celebrate Again',
    continueLabel: 'Then came 30/12...',
  },
  goodbye: {
    lines: [
      '30 December',
      'I had my heart ready for you. Then you crossed a line I never thought you would cross.',
      'What you told me that day hurts more than anything ever has. I keep hearing it again and again, wishing I had heard it wrong.',
      'I did not stop loving you in one day. That is exactly why it hurts this much.',
      'But I cannot stay where my heart and my boundaries are not safe. So I am going away from you.',
      'I hope 2027 is the happiest year of your life.',
      'Unfortunately, without me.',
      'Goodbye, Neha.',
    ],
    replayLabel: 'Watch Again ↻',
  },
} as const;
