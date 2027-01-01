/**
 * What NOURI says back after something is kept in the diary.
 *
 * Every word here was written ahead of time. The phone looks for a few plain words in what was
 * written and chooses a reply; nothing is sent anywhere, and nothing pretends to have understood.
 *
 * Rules for these lines: never promise things will be fine, never explain someone's feelings to
 * them, never mention dying, never use the universe to make a feeling seem small. When someone may
 * be in danger, or is being hurt, there is no reply about the sky: only people they can reach.
 *
 * The lines and the word lists are to be read by a psychologist before this is released.
 */

export type DiaryMood =
  | "help"
  | "loss"
  | "worry"
  | "lonely"
  | "sad"
  | "angry"
  | "tired"
  | "mixed"
  | "good"
  | "plain";

/** Said on the way to real people, and never followed by anything else. */
export const HELP_LINE =
  "That sounds very heavy, and you don't have to be alone with it. Please talk to someone today, someone who can really listen.";
export const DANGER_LINE =
  "If you might be in danger now, call your emergency number. In the UK that is 999.";

export interface HelpPlace {
  name: string;
  how: string;
  url: string;
}

/** Checked 1 January 2027 against samaritans.org and findahelpline.com. */
export const HELP_PLACES: HelpPlace[] = [
  {
    name: "Call Samaritans on 116 123",
    how: "UK and Ireland. Free, day and night.",
    url: "tel:116123",
  },
  {
    name: "Call 988",
    how: "United States and Canada. Free, day and night.",
    url: "tel:988",
  },
  {
    name: "Find a helpline where you are",
    how: "findahelpline.com, for everywhere else.",
    url: "https://findahelpline.com",
  },
];

const HELP: RegExp[] = [
  /\bkill(ing)? (my ?self|me)\b/,
  /\bsuicid/,
  /\bend(ing)? it all\b/,
  /\b(end|ending|take|taking) (my|this) (own )?life\b/,
  /\b(want|wants|wanted|wanting|going|ready|rather|wanna) (to )?(die|be dead|disappear|not exist|not be here)\b/,
  /\bwish i (was|were|had) (dead|gone|never been born|never born|not here)\b/,
  /\b(don't|dont|do not|didn't|didnt) (want|wanna)( to)? (be here|be alive|exist|live(?! (in|at|with|near|there|here)))\b/,
  /\b(don't|dont|do not) (want|wanna)( to)? wake up\b/,
  /\bno (reason|point) (to|in|for) (live|living|being here|going on|carrying on|me being here)\b/,
  /\bbetter off (without me|dead)\b/,
  /\bcan't (go on|carry on|do this any ?more|take (it|this) any ?more)\b/,
  /\bself[ -]?harm/,
  /\b(hurt|hurting|cut|cutting|harm|harming|burn|burning) my ?self\b/,
  /\boverdos/,
  /\b(he|she|they|dad|father|mum|mom|mother|partner|husband|wife|boyfriend|girlfriend|brother|sister|uncle) (hits|hit|beats|beat|hurts|abuses|abused|raped|chokes|choked) me\b/,
  /\b(dad|stepdad|father|uncle|brother|cousin|teacher|coach) touch(es|ed) me\b/,
  /\b(abused|raped|assaulted|molested)\b/,
  /\b(not safe|unsafe) (at home|here)\b/,
  /\bscared (of him|of her|to go home)\b/,
];

const MOODS: [
  Exclude<DiaryMood, "help" | "mixed" | "plain" | "good">,
  RegExp,
][] = [
  [
    "loss",
    /\b(passed away|funeral|died|dying(?! (to|for))|bereave\w*|grief|grieving|miscarr\w*|stillborn|divorc\w*|broke up|break ?up|(lost|miss|missing) (him|her|them|you|my (mum|mom|mother|dad|father|nan|gran|grandma|grandad|grandpa|brother|sister|son|daughter|baby|husband|wife|partner|friend|best friend|dog|cat|family)))\b/,
  ],
  [
    "worry",
    /\b(worr(y|ied|ying|ies)|anxi(ous|ety)|stress(ed|ful|ing)?|nervous|scared|afraid|panic\w*|overwhelm\w*|under pressure|too much|dreading|exams?)\b/,
  ],
  [
    "lonely",
    /\b(lonely|loneliness|alone|no ?one|nobody|left out|isolated|no friends)\b/,
  ],
  [
    "sad",
    /\b(sad|sadness|cry|cried|crying|upset|hurts?|awful|terrible|horrible|bad day|hard day|worst|feeling (down|low)|felt (down|low)|hopeless|worthless|useless|hate my ?self|failed|failure|struggl\w*|ashamed|guilty|depress\w*|heartbroken|empty|numb|unhappy)\b/,
  ],
  [
    "angry",
    /\b(angry|anger|furious|annoyed|frustrat\w*|argu(ed|ing|ment)|so mad|hate (him|her|them|it|this))\b/,
  ],
  [
    "tired",
    /\b(tired|exhaust\w*|knackered|drained|burn(t|ed) out|worn out|can't sleep|couldn't sleep|no sleep|didn't sleep|long day)\b/,
  ],
];

const GOOD =
  /\b(happy|happiest|grateful|thankful|great|lovely|amazing|wonderful|proud|best day|good day|excited|laughed|laughing|beautiful|brilliant|peaceful|calm|content|fun|enjoyed)\b/g;
/** "not happy", "never felt proud", "wasn't a great day": a good word turned round. */
const TURNED_ROUND =
  /\b(not|never|no|isn't|wasn't|don't|didn't|can't|couldn't|won't|hardly|without)\b[^.!?]{0,24}$/;

export function moodOf(written: string): DiaryMood {
  const text = written
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/\s+/g, " ");
  if (HELP.some((r) => r.test(text))) return "help";
  const hard = MOODS.find(([, r]) => r.test(text))?.[0] ?? null;
  let good = false;
  let unhappy = false;
  for (const m of text.matchAll(GOOD)) {
    if (TURNED_ROUND.test(text.slice(0, m.index))) unhappy = true;
    else good = true;
  }
  // Loss is answered as loss, whatever else was in the day.
  if (hard === "loss") return "loss";
  if (hard) return good ? "mixed" : hard;
  if (unhappy) return good ? "mixed" : "sad";
  return good ? "good" : "plain";
}

// Earth's average speed around the Sun is 29.78 km a second: 2.57 million km a day.
export const REPLIES: Record<Exclude<DiaryMood, "help">, readonly string[]> = {
  loss: [
    "That is a lot to carry. Nothing has to be done with it tonight.",
    "Some things don't need an answer. It is written down now, and you can come back to it whenever you like.",
    "It makes sense to write about someone or something that matters this much. There is no hurry with any of it.",
  ],
  worry: [
    "Earth goes around the Sun at about 30 km a second, and none of us has to hold it up. You can put this down for a little while.",
    "It is on the page now, so you don't have to hold all of it in your head.",
    "You don't have to work it all out tonight. What is the one small part that could wait until morning?",
    "Sunlight takes about eight minutes to reach you. You could give yourself that long before the next thing.",
  ],
  lonely: [
    "More than eight billion people share this one small planet, and some of them are feeling this tonight too. Is there one person you could send a message to?",
    "Everyone you have ever known is on the same small world as you, under the same Moon. Someone might be glad to hear from you.",
    "Thank you for writing it down. It might be worth telling one person as well, even a little of it.",
  ],
  sad: [
    "That sounds hard. You don't have to make sense of it tonight.",
    "You don't have to fix today. Earth is already turning towards tomorrow.",
    "You found words for it, and that isn't easy. Go gently for the rest of today.",
    "Since this time yesterday Earth has carried you about 2.6 million km. You got through all of that, hard parts included.",
  ],
  angry: [
    "You are allowed to be angry. It can stay here on the page for now.",
    "Sunlight takes about eight minutes to reach you. You can take at least that long before you answer anyone.",
    "Good place to put it. Nobody will argue with you here.",
  ],
  tired: [
    "It is always night on half of the Earth. You are allowed to rest too.",
    "The Moon takes about a month to go around once, and nobody tells it to hurry. Slow is fine.",
    "That was enough for one day. The rest will keep.",
  ],
  mixed: [
    "There was a lot in that. Both parts of it can be true.",
    "Some days hold more than one thing. It is all written down now.",
    "The Moon always has a bright side and a dark side at once. Days can be like that too.",
  ],
  good: [
    "That is one to keep. You will be glad to find it here one day.",
    "Of all the places we know of, this is the only one where a day like that can happen.",
    "Earth travelled about 2.6 million km today, and this happened along the way.",
    "Lovely. Is there someone who would like to hear about it?",
  ],
  plain: [
    "Kept. Earth has turned a little further since you started writing.",
    "One more day on the only planet we know of with life, and now it is written down.",
    "Thank you for writing. It will be here when you want it.",
    "Somewhere in the Milky Way, on a small blue planet, somebody wrote this down.",
  ],
};

/** Moods after which NOURI quietly offers people to talk to. */
export const OFFERS_PEOPLE: readonly DiaryMood[] = [
  "help",
  "loss",
  "worry",
  "lonely",
  "sad",
];

export interface DiaryReply {
  mood: DiaryMood;
  line: string;
}

/** The reply to something just written: the one that has gone longest without being said. */
export function replyTo(
  written: string,
  /** Replies already given, newest first. */
  before: readonly string[] = [],
): DiaryReply {
  const mood = moodOf(written);
  if (mood === "help") return { mood, line: HELP_LINE };
  const ago = (line: string) => {
    const i = before.indexOf(line);
    return i < 0 ? Infinity : i;
  };
  const line = REPLIES[mood].reduce((best, next) =>
    ago(next) > ago(best) ? next : best,
  );
  return { mood, line };
}

export const REPLIES_STORAGE_KEY = "@pale_diary_replies";
export const ABOUT_REPLIES =
  "These words were written ahead of time and chosen on your phone. What you write isn't sent to anyone.";
