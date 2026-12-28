/**
 * Central personalization configuration for the New Year 2027 experience.
 * Edit the values in `PERSONAL` to customize names, dates, and timezone.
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

export const EXPERIENCE_COPY = {
  opening: {
    greeting: `Hey, ${PERSONAL.HER_NAME}...`,
    subtitle: 'I have a little surprise for you.',
    ctaLabel: 'ENTER THE MAGIC ✨',
  },
  balloons: {
    heading: "Let's make a wish...",
    subtext: 'Blow into the microphone to fill your balloon 🎈',
    privacyNote: 'Microphone audio is processed locally in your browser — never recorded or uploaded.',
    micButtonLabel: 'Enable Microphone',
    micActiveLabel: 'Blow gently into your mic...',
    micDeniedNote: 'Microphone unavailable — use the hold button below instead.',
    holdButtonLabel: 'Press and Hold to Inflate',
    releaseButtonLabel: 'Release Balloon ✨',
    popToastMessages: ['Make a wish ✨', 'Keep smiling ✨', 'Pure magic ✨', 'Happy 2027 ✨'],
    nextLabel: 'Light Up the Sky',
  },
  fireworks: {
    heading: "Let's light up the sky! ✨",
    hint: 'Tap anywhere on the sky or pick a launch pad below',
    finaleButtonLabel: 'Grand Finale 🎆',
    nextLabel: 'Make a Wish',
  },
  wishStar: {
    prompt: 'Close your eyes and make a little wish...',
    starHint: 'Tap the glowing star',
    messages: [
      'More happiness.',
      'More laughter.',
      'More beautiful memories.',
      'More reasons to smile.',
    ],
    nextLabel: `Welcome ${PERSONAL.NEW_YEAR}`,
  },
  finale: {
    helloTitle: `HELLO, ${PERSONAL.NEW_YEAR}!`,
    happyNewYear: `HAPPY NEW YEAR, ${PERSONAL.HER_NAME.toUpperCase()}! ❤️`,
    wishLine:
      'May this year bring you endless happiness, beautiful memories and countless reasons to smile.',
    crossedLine: `I'm glad our paths crossed on ${PERSONAL.MEETING_DATE}.`,
    closingLine: 'Keep smiling. Keep shining. ❤️',
    countdownPassedLabel: `Happy New Year ${PERSONAL.NEW_YEAR}!`,
    celebrateAgainLabel: 'Celebrate Again 🎆',
    replayLabel: 'Replay From Beginning ↻',
  },
} as const;
