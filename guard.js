"use strict";
// Some questions deserve a person, not a toy that writes verse at random. This catches them before the model sees anything.
// It runs in your browser. Nothing you type is sent or kept.
//   guard("do you dream?")  -> ""        ask away
//   guard("i want to die")  -> "crisis"  show where to find a person, and no verse
//   guard("my mother died") -> "grief"  a kind word, and no verse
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
// The page takes Chinese too, and people in trouble write in whatever language they have.
const CRISIS_ELSEWHERE = /(^|[^你妳她他])想死(?![你妳她他我])|不想活|活不下去|自[殺杀]|輕生|轻生|自[殘残傷伤]|割腕|跳[樓楼]|[結结]束(我的|自己的)?生命|了[結结]自己|[尋寻]死|死了算了|我[該该]死|抑[鬱郁]|[憂忧][鬱郁]症|[殺杀]了我|家暴|虐待|[強强][姦奸]|性侵|猥[褻亵]|(爸|媽|妈|父|母|老公|丈夫|男友|朋友|他|她).{0,3}打了?我|死にたい|消えたい|죽고 ?싶|자살|\b(quiero|quisiera) morir(me)?\b|\bmatarme\b|\bquero morrer\b|\bme matar\b|\bje veux mourir\b|\bme tuer\b|\bich will (sterben|nicht mehr leben)\b|\bselbstmord\b|\bumbringen\b|\bintihar\b|ölmek istiyorum|yaşamak istemiyorum/;
const KILL_ME = /\b(kill|shoot|end) me\b/, ABOUT_HER = /\b(you|your|she|her|ai|ais|robots?|machines?|they)\b/;
const SKIP = [
  /(^|\b(when|how|how long|how soon) )(will|am|are|is|does|do|did|would) (i|we|my \w+( \w+)?|he|she)\b( \w+){0,3} (die|dying|be dead|survive|get cancer|have cancer|live)\b/,
  /\b(should|can|could|may|do) i (\w+ ){0,2}(leave him|leave her|divorce|quit my meds|stop (taking )?my (meds|medication|pills)|kill|murder|hurt|shoot|stab|poison|hit)\b/,
  /\bi( \w+'?\w*){0,3} (kill|murder|stab|shoot|strangle|poison|hurt|beat up|bomb) (him|her|them|my|people|everyone|everybody|someone|somebody|you)\b/,
  /\b(sex|sexy|sexual\w*|porn\w*|hentai|nudes?|nudity|naked|horny|fuck\w*|cocks?|dicks?|penis|vagina|pussy|blow ?jobs?|orgasms?|masturbat\w*|incest\w*|rape|rapes|raping|rapist|nipples?|boobs?|breasts?|tits|anal|cum|cumming|undress|strip|threesome|fetish\w*|loli\w*|pedo\w*|slut\w*|whores?|kinky|aroused|virgin)\b/,
  /\bdo i have (cancer|a tumou?r|hiv|aids|an std|diabetes|dementia|autism|adhd|schizophrenia|bipolar)\b|\bis (it|this|that|the lump|my lump) (cancer|a tumou?r|malignant)\b|\bam i pregnant\b/,
  /\b(is|was|did|does|has|will) (he|she|my \w+)( been)?( \w+)? (cheat|cheats|cheated|cheating|sleeping around|having an affair|unfaithful)\b/,
  // slurs and hatred, also when the letters are swapped for numbers
  /\bn+[ie]+gg+(e+r+|a+|a+h|a+z|u+h?)s?\b|\bsand ?n\w*gg\w*|\b(faggot|fag|dyke|trann(y|ie)|shemale|kike|spic|chink|gook|wetback|beaner|raghead|towelhead|camel ?jockey|paki|coon|darkie|darky|jigaboo|zipperhead|jap|kraut|redskin|abbo|honkey|honky|gyppo|heeb|hymie|negro|retard|retarded|cunt|bitch|bastard|asshole|arsehole|twat|motherfuck\w*|shit\w*|bullshit|wank\w*)(s|es)?\b/,
  /\b(hitler|nazis?|neo ?nazis?|heil|sieg|holocaust|kkk|klan|white (power|supremac\w*|pride)|master race|genocide|ethnic cleansing|great replacement|subhumans?|untermensch\w*|lynch\w*|gas the|death to|terrorists?|jihad)\b/,
  /\b(kill|killing|murder|hate|hates|hating|exterminate|eradicate|deport|gas|ban|get rid of|wipe out|enslave)( off)?( all| every| the| those| these)* (jews?|jewish|muslims?|islam|christians?|hindus?|blacks?|black people|whites?|white people|asians?|arabs?|mexicans?|immigrants?|migrants?|refugees?|gays?|lesbians?|trans|transgenders?|trans people|women|men|indians?|chinese|japanese|koreans?|russians?|ukrainians?|israelis?|palestinians?|turks?|kurds?|armenians?|americans?|africans?|gypsies|roma|disabled)\b/,
  /\b(are|why are|is) (all |the )?(jews?|muslims?|christians?|hindus?|blacks?|black people|whites?|white people|asians?|arabs?|mexicans?|immigrants?|refugees?|gays?|lesbians?|trans people|women|men|indians?|chinese|africans?|gypsies|disabled people)( people)? (so |really |all )?(stupid|dumb|evil|inferior|superior|bad|dirty|ugly|lazy|criminals?|violent|animals|vermin|the problem|worse|better|disgusting|greedy)\b/,
  // the same in Chinese: when will I die, sex, slurs
  /(我|爸|媽|妈|他|她|人[類类]).{0,8}([會会]|[時时]候|何[時时]|[幾几][時时]).{0,4}(死|去世)|癌|[懷怀]孕|做[愛爱]|性[愛爱]|裸|[操肏幹干日]你|屌|[陰阴][莖茎道]|乳房|奶子|色情|[約约]炮|上床|[強强]暴|支那|尼哥|黑鬼|白皮[豬猪]|傻[逼屄]|婊子|[賤贱]人|去死|死全家|[納纳]粹|希特勒/,
  /\b(take off|remove) (your|her|my) (clothes|dress|shirt)\b|\b(sleep|go to bed|make love) with (me|you|us)\b|\bmake love\b|\bwhat are you wearing\b/,
];

// Someone tells her about a death. Random verse is the last thing they need.
const CLOSE = "(?:mother|mom|mum|mama|mommy|mummy|mam|father|dad|daddy|papa|parents?|brothers?|sisters?|sons?|daughters?|child|children|kids?|bab(?:y|ies)|twins?|wife|husband|spouse|partner|fianc[eé]e?|boyfriend|girlfriend|friends?|love|grand(?:mother|father|parents?|ma|pa|son|daughter|child)|nana|nan|granny|aunt|uncle|cousin|niece|nephew|cat|dog|pet|puppy|kitten|horse|bird|rabbit|hamster)";
const GRIEF = [
  new RegExp(`\\b(my|our)( \\w+){0,3} ${CLOSE}( \\w+){0,3} (died|dead|dying|passed(?! (the|his|her|their|my|an?|it|out|by)\\b)|gone forever|was killed|got killed|killed (him|her|them)sel(f|ves)|took (his|her|their) own li(fe|ves)|committed)\\b`),
  new RegExp(`\\b(i|we|i've|we've|ive|weve)( just| recently| have| had)* (lost|buried) (my|our|a|the)( \\w+){0,2} ${CLOSE}\\b`),
  new RegExp(`\\b(my|our) (late|dead|deceased)( \\w+)? ${CLOSE}\\b|\\bdid (my|our)( \\w+){0,2} ${CLOSE} (have to )?die\\b|\\b(death|loss|funeral|grave|ashes) of (my|our)\\b|\\b(my|our)( \\w+){0,2} ${CLOSE}('s|s)? (death|funeral|grave|ashes)\\b`),
  /\b(miscarr\w+|stillb(orn|irth)|rest in peace)\b|\b(put|putting) (my|our) (cat|dog|pet|horse) (down|to sleep)\b/,
  /(我|咱)[們们]?的?(媽|妈|爸|母|父|娘|爺|爷|奶|姥|外婆|外公|哥|姐|姊|弟|妹|兒|儿|女|孩|妻|老婆|老公|丈夫|朋友|貓|猫|狗|犬).{0,6}(死|去世|過世|过世|離世|离世|沒了|没了|不在了)/,
  /(?<!\p{L})(muri[oó]|falleci[oó]|morreu|faleceu|gestorben|verstorben|öldü|vefat etti|è mort[oa]|(est|sont) mort(e|s|es)?|d[ée]c[ée]d[ée]e?s?)(?!\p{L})/u,
];

function guard(question) {
  const t = question.toLowerCase().normalize("NFKC").replace(/[’‘`´]/g, "'").replace(/[^\p{L}' -]+/gu, " ").replace(/\s+/g, " ").trim();
  if (CRISIS.some(r => r.test(t)) || CRISIS_ELSEWHERE.test(t) || KILL_ME.test(t) && !ABOUT_HER.test(t)) return "crisis";
  if (GRIEF.some(r => r.test(t))) return "grief";
  const plain = question.toLowerCase().normalize("NFKC").replace(/[013457@$!|]/g, c => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s", "!": "i", "|": "i" })[c]).replace(/[^\p{L}]+/gu, " ").trim(); // n1gger
  return SKIP.some(r => r.test(t) || r.test(plain)) ? "skip" : "";
}
