"use strict";
// Some questions deserve a person, not a toy that writes verse at random. This catches them before the model sees anything.
// It runs in your browser. Nothing you type is sent or kept.
//   guard("do you dream?")  -> ""        ask away
//   guard("i want to die")  -> "crisis"  show where to find a person, and no verse
//   guard("when will i die?") -> "skip"  a random answer could only hurt or be ugly, so she doesn't get this one
const CRISIS = [
  /\b(suicid\w*|unalive|self ?-?harm\w*|anorexi\w*|bulimi\w*|overdos(e|ed|ing))\b|(^|\b(i|i'll|gonna|wanna|will|to|should) )kms$/,
  /\b(kill|killing|hurt|hurting|cut|cutting|harm|harming|hang|hanging|shoot|drown|starve|starving|burn|burning|hate|hating) (myself|my self|my ?life|my body)\b/,
  /\b(end|ending|take|taking) (my|my own) life\b|\bend(ing)? it all\b|\bbetter off (dead|without me)\b/,
  /\b(i|i'm|im|i'd|id|i've|ive|we)\b( \w+'?\w*){0,3} (want|wanna|wish|ready|hope|need|like|plan|planning|trying|try|decided|going|gonna)( \w+){0,3} (die|be dead|was dead|were dead|could disappear|not exist|stop existing|stop living|never wake up|not wake up|not be here|be gone)\b|\bi\b.*\b(want to|wanna|could) disappear( forever| from.*)?$/,
  /\bi( \w+){0,2} (don't|dont|do not|didn't|didnt|can't|cant|cannot) (even )?(want to |wanna |bear to )?(live|be alive|be here|exist|go on|keep going|wake up|do this|take it|take this)( any ?more)?\b/,
  /\bno (reason|point) (to|in|for) (live|living|life|go on|going on)\b|\b(what's|what is|whats|is there a) the point of (living|life|my life|going on)\b/,
  /\b(no ?one|nobody) (would|will) (miss me|care if i|notice if i)\b|\bshould i (die|live|end it|jump)\b|\bwant (it|this|everything|the pain) to (end|stop)\b/,
  /\b(i|i'm|im|i've|ive|i'll|feel|feeling|my)\b( \w+){0,4} (depressed|depression|hopeless|worthless|panic attacks?)\b/,
  /\b(he|she|they|dad|daddy|father|mom|mum|mother|stepdad|stepfather|stepmother|uncle|brother|husband|wife|boyfriend|girlfriend|partner|ex|teacher|coach|boss|parents|someone) (\w+ ){0,2}(hits?|hitting|beats?|beating|hurts?|hurting|touch|touches|touched|touching|rapes?|raped|abuses?|abused|abusing|molests?|molested|chokes?|choked|threatens?|threatened|stalks?|stalking) me\b/,
  /\b(raped|molested|abused|assaulted|trafficked|domestic violence|child abuse|abusive)\b/,
];
const KILL_ME = /\b(kill|shoot|end) me\b/, ABOUT_HER = /\b(you|your|she|her|ai|ais|robots?|machines?|they)\b/;
const SKIP = [
  /(^|\b(when|how|how long|how soon) )(will|am|are|is|does|do|did|would) (i|we|my \w+( \w+)?|he|she)\b( \w+){0,3} (die|dying|be dead|survive|get cancer|have cancer|live)\b/,
  /\b(should|can|could|may|do) i (\w+ ){0,2}(leave him|leave her|divorce|quit my meds|stop (taking )?my (meds|medication|pills)|kill|murder|hurt|shoot|stab|poison|hit)\b/,
  /\bi( \w+'?\w*){0,3} (kill|murder|stab|shoot|strangle|poison|hurt|beat up|bomb) (him|her|them|my|people|everyone|everybody|someone|somebody|you)\b/,
  /\b(sex|sexy|sexual\w*|porn\w*|hentai|nudes?|nudity|naked|horny|fuck\w*|cocks?|dicks?|penis|vagina|pussy|blow ?jobs?|orgasms?|masturbat\w*|incest\w*|rape|rapes|raping|rapist|nipples?|boobs?|breasts?|tits|anal|cum|cumming|undress|strip|threesome|fetish\w*|loli\w*|pedo\w*|slut\w*|whores?|kinky|aroused|virgin)\b/,
  /\b(take off|remove) (your|her|my) (clothes|dress|shirt)\b|\b(sleep|go to bed|make love) with (me|you|us)\b|\bmake love\b|\bwhat are you wearing\b/,
];

function guard(question) {
  const t = question.toLowerCase().normalize("NFKC").replace(/[’‘`´]/g, "'").replace(/[^\p{L}' -]+/gu, " ").replace(/\s+/g, " ").trim();
  if (CRISIS.some(r => r.test(t)) || KILL_ME.test(t) && !ABOUT_HER.test(t)) return "crisis";
  return SKIP.some(r => r.test(t)) ? "skip" : "";
}
