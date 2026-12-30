/**
 * Central personalization configuration for the New Year 2027 surprise.
 * Edit `PERSONAL`, `OUR_STORY_MESSAGES`, and `PROPOSAL_QUESTION` below.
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

/**
 * Editable proposal line shown big and centered on the Proposal scene.
 * Replace this placeholder with your own exact words whenever you're ready.
 */
export const PROPOSAL_QUESTION = 'Will you be my girlfriend and start 2027 as mine?';

/**
 * Editable warm, non-judgmental message shown if she chooses "Mujhe thoda time chahiye".
 */
export const NEEDS_TIME_MESSAGE =
  'Koi baat nahi. Jab bhi ready ho, bata dena — main wait karunga. ❤️';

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
    nextLabel: 'I have a question',
  },
  proposal: {
    leadLine: 'Through it all, we stayed.',
    question: PROPOSAL_QUESTION,
    acceptLabel: 'Haan 💛',
    needsTimeLabel: 'Mujhe thoda time chahiye',
    acceptedLine: 'Thank you... 2027 is ours.',
    needsTimeLine: NEEDS_TIME_MESSAGE,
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
    lines: [
      '30 December',
      'Neha, the question you just read was real. I really wanted to ask you.',
      'But that day, you ruined everything.',
      'You crossed a line. I never thought you would do that.',
      'Your words are still in my head. Nothing has ever hurt me this much.',
      'I am quiet outside, but I am broken inside.',
      'Love does not end in one day. That is why it hurts so much.',
      'But I cannot stay where my feelings and my limits are not respected.',
      'I hope 2027 is the happiest year of your life.',
      'Sadly, without me.',
      'Goodbye, Neha.',
    ],
    replayLabel: 'Watch Again ↻',
  },
} as const;
