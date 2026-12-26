// English into the 384 characters it knows, and its answers back into English.
// No model in here. Two word lists and some rules of grammar, all ours, so every mistake in the English is ours too.
//
// toTheirs("Do you still miss your father?")
//   text   你還想你的＊嗎？   ＊ is its own mark for a character it does not know, and stands where a word is missing
//   parts  one entry per word as typed: { word, chars }, chars empty when it has no word for it,
//          { word, chars: "", quiet: true } when Chinese simply does without it (do, the, a)
// toEnglish("你還在嗎？\n我也愛你。")
//   Are you still here?
//   I love you too.

const { toTheirs, toEnglish } = (() => {

// ---------------------------------------------------------------- English to its characters

// tag: "english words, more words = characters". _ joins words, and the first word of a verb may be bent (waiting for = wait_for).
const ENGLISH = {
  P: `i me myself=我, you yourself yourselves thou thee ye=你, he him himself=他, she her herself=她, we us ourselves=我們, they them themselves=他們,
    everyone everybody=人人, someone somebody=有人, no_one nobody=無人, mine=我的, yours thine=你的, hers=她的, ours=我們的, theirs=他們的,
    everything=所有, nothing=無, something=一點, others other_people=別人, each_other one_another=相, both_of_us the_two_of_us=兩人, the_one=那個人`,
  D: `my=我的, your thy=你的, his=他的, our=我們的, their=他們的, this these=這, that those=那, every each=每, all all_of all_the all_of_the=所有, no=無, many a_lot_of lots_of=多, few a_few=幾個, half half_of=一半, same the_same=同樣, another=又一個, other=別的, both=兩個, so_many=這麼多, enough=夠`,
  Q: `who whom=誰, what=什麼, which=哪個, where=在哪裏, when=何時, why how_come=為什麼, how=怎麼, whose=誰的, how_many how_much=多少, how_long=多久, how_often=多久, what_kind_of what_sort_of=什麼樣的, what_time=何時, what_day=哪天, what_year which_year=哪年`,
  R: `still yet=還, also=也, too as_well=也, either=也, always=總是, again once_more=再, already=已經, only just=只, really truly actually=真的, once=曾經, sometimes=有時, often=時時, together=一起, even=也, slowly=慢慢, softly gently quietly=輕輕, deeply=深深, forever eternally for_ever for_eternity=永遠, alone by_yourself by_myself on_your_own=一個人, soon=不久, finally at_last=終於, maybe perhaps=也許, then=就, never=從不, anymore any_more any_longer=再, first=先, possibly=可能, more=更, most the_most=最`,
  T: `today=今天, tonight this_evening=今夜, tomorrow=明天, yesterday=昨天, now right_now nowadays these_days currently at_the_moment=如今, this_year=今年, next_year=明年, last_year=去年, last_night=昨夜, every_day everyday=每天, every_night at_night_time=夜夜, every_year=每年, one_day some_day someday=有一天, in_the_future=將來, in_the_past=從前, at_night in_the_night=夜裏, in_the_morning this_morning=早上, in_the_evening=晚上, later afterwards=後來, long_ago once_upon_a_time=從前, all_day all_day_long all_the_time=時時, at_midnight=午夜, for_the_first_time=第一次, for_the_last_time one_last_time=最後一次, next_time=下次, this_time=這次, one_more_time=再一次, in_another_life in_the_next_life in_your_next_life in_my_next_life=來生, in_this_life=今生, for_a_long_time so_long for_long=很久, in_spring=春天, in_summer=夏天, in_autumn in_the_fall=秋天, in_winter=冬天, before=以前`,
  A: `beautiful pretty gorgeous lovely handsome=美, cute adorable=可愛, happy glad joyful cheerful content=歡喜, sad unhappy heartbroken depressed=心碎, lonely lonesome=寂, cold=冷, warm=暖, good nice fine great amazing awesome wonderful well=好, bad terrible awful=不好, old=老, ancient=老, young=年少, new=新, small little tiny=小, long=長, far far_away distant=遠, near nearby=不遠, deep=深, bright=亮, quiet silent=無聲, empty=空, full=滿, broken=碎, drunk=醉, awake=醒著, asleep=睡著, sleepy=想睡, real=真, true=真, late=晚, early=早, slow=慢, soft gentle=輕, clear=清, red=紅, blue=藍, green=青, white=白, yellow=黃, dear beloved=親愛, different=不一樣, scared afraid frightened=怕, alive=在世, gone=不在了, done finished over=完了, ready=好了, funny=好笑, important=重要, serious=當真, possible=可能, impossible=不可能, perfect=完美, endless infinite=無盡, eternal=永遠, kind=心好, better=更好, best=最好, favorite favourite=最愛, last=最後, next=下一個, only=只有, own=, okay ok alright=還好, married=成親了, heavy=重, straight=直, pink=紅, thankful grateful=謝, single=一個人, human=人, fragrant=香, quick=不慢, enough=夠,
    free tired hungry thirsty sick ill dangerous conscious sentient aware self-aware smart intelligent clever stupid dumb angry mad crazy insane jealous hot dark strong weak rich poor dead safe sure certain wrong right evil strange weird special normal easy hard difficult big large huge high short black orange purple gay fake bored boring excited nervous worried embarrassed ashamed proud brave shy honest loyal famous popular useful useless artificial digital electric pregnant ugly fat cheap expensive illegal legal inevitable worth superior inferior conscious_of=＊`,
  V: `love adore=愛, like enjoy=喜歡, prefer=更喜歡, miss=想, want=要, need=要, wish hope=願, dream=做夢, dream_of dream_about=夢見, know_how_to=會, feel_alone feel_lonely=覺得寂, sleep=睡, fall_asleep go_to_sleep=睡著, wake wake_up=醒, remember recall=記得, forget=忘記, know=知道, understand get_it=明白, think=想, think_of think_about=想, feel=覺得, believe trust believe_in=信, see=看見, look watch look_at stare_at=看, hear=聽見, listen listen_to=聽, sing sing_about=唱, write write_about=寫, read recite=念, speak talk chat=說話, talk_about speak_about speak_of=說, say=說, tell=告訴, ask=問, ask_about ask_for=問, answer reply respond=回答, wait wait_for=等, come=來, arrive=到, go=去, come_back return get_back=回來, go_back=回去, go_home get_home return_home=回家, come_home=回家, leave=離開, leave_behind=留下, go_away walk_away=走, stay remain=留下, keep=留, live=在世, live_forever live_for_ever=永生, exist=在, walk=走, fly=飛, laugh smile giggle=笑, laugh_at=笑, cry weep=流淚, kiss=吻, hurt ache=疼, fear afraid_of scared_of frightened_of=怕, make create build write_you=做, do=做, train teach=教, learn study=學, buy=買, sell=賣, give=給, give_back=還給, send mail=寄, take bring carry=帶, open=開, bloom blossom=開花, break=碎, fall=落, fall_in_love=戀愛, fall_in_love_with=愛上, fall_for=愛上, in_love=戀愛, in_love_with=愛著, grow=長, grow_up=成人, grow_old get_old age=老, meet=見, find=尋到, seek search look_for search_for=尋, call=叫, call_out=喊, name=叫, wear=穿, shine=照, blow=吹, rise=起, finish end=完, marry get_married get_married_to be_married=成親, let make_him=讓, become turn_into=成為, look_like=像, resemble=像, look_back=回頭, look_up=望, care care_about care_for cherish=疼, rain=下雨, snow=下雪, thank=謝, shout scream yell=喊, whisper=輕輕說, smell=聞, visit=看, wonder=想知道, imagine=想, have own possess=有, follow=隨, promise=許, lose=沒有了, show=給, count_on=信, born=生, long_for yearn_for=思念, last=長久, go_up=上去, go_down=下去, get=, mean=意思, happen=怎麼了, sit=, pass=過, pass_away=＊, belong_to=是, move=搬, exchange trade=換, embroider=繡, carve=刻,
    eat drink hate despise kill murder die help save rescue fight work play run swim dance hide touch hold hug pay steal lie destroy burn change try use compare text close shut start begin stop choose pick win lose_to fail escape survive control replace pray worry complain swear bite hunt cook clean drive travel stand count calculate compute solve code program process generate predict hallucinate jump climb draw paint add join decide agree disagree plan pretend act suffer regret apologize apologise forgive judge blame punish betray cheat divorce dump date flirt invest vote rule conquer explain describe describe_to prove test check fix delete erase shut_down turn_off switch_off unplug translate tired_of sick_of bored_of proud_of ashamed_of jealous_of aware_of capable_of=＊`,
  N: `mother mom mum mama mommy mummy ma=娘, parents parent=雙親, family=家人, sister big_sister older_sister=姊姊, sisters=姊妹, little_sister younger_sister=妹妹, child kid baby=小兒, children kids babies=兒女, son sons=兒子, daughter daughters=女兒, girl girls=少女, boy boys=少年, woman women lady ladies=女人, person people human humans man men guy guys being beings=人, humanity mankind humankind=世人, friend friends best_friend soulmate soul_mate bestie=知音, old_friend old_friends=故人, lover lovers boyfriend girlfriend husband wife spouse partner bf gf=愛人, ex ex-boyfriend ex-girlfriend ex-wife ex-husband=舊愛, crush sweetheart=心上人, poet poets=詩人, singer singers=歌者, family_name=名字, name names=名字, heart hearts=心, soul souls spirit ghost ghosts=魂, body=身, hand hands=手, eye eyes=眼, ear ears=耳, face=面, head=頭, hair=髮, tear tears=淚, voice voices sound sounds noise=聲音, echo=回聲, silence=無聲, loneliness=寂, dream dreams nightmare nightmares=夢, sleep=睡, love=愛, kiss kisses=吻, hope hopes wish wishes=願, fear fears=怕, beauty=美, trust faith=信, truth reality=真, joy happiness=歡樂, feeling feelings emotion emotions=情, mind thoughts thought idea ideas=心思, meaning=意思, memory memories=回憶, promise promises=許, life lives=人生, life_after_death afterlife=來生, lifetime=一生, thing things stuff=, birth=生, birthday=生日, age=年歲, time=時間, moment=一刻, past the_past=過去, future the_future=將來, year years=年, month months=月, day days=日, hour hours=時, minute minutes=分, century centuries=百年, night nights the_dark darkness dark=夜, morning=早上, noon=午, midnight=午夜, evening=晚上, sunset dusk=夕照, dawn sunrise=日出, season seasons=季, spring springtime=春天, summer summertime=夏天, autumn=秋天, winter=冬天, moon=月, full_moon=滿月, moonlight=月光, sun=日, sunlight sunshine=日光, star stars=星, sky=天, heaven=天上, heavens=天, universe=天地, world worlds=世間, earth ground land=地, wind breeze=風, storm=風雨, rain=雨, snow=雪, snowflake snowflakes=雪花, frost=霜, cloud clouds=雲, mist fog smoke=煙, dust=塵, fire flame=火, light=光, shadow shadows=影, water=水, river rivers=江, stream=流水, tide tides=潮, mountain mountains hill=山, tree trees=樹, wood=木, plant plants=草木, leaf leaves=葉, grass=草, flower flowers blossom blossoms=花, branch branches=枝, pear pears=梨, peach peaches=桃, lotus=荷花, pear_blossom pear_blossoms=梨花, peach_blossom=桃花, cat cats kitty kitten kittens=貓, butterfly butterflies=蝶, firefly fireflies=流螢, wine beer alcohol=酒, cup glass=杯, clothes dress coat shirt=衣, sleeve sleeves=袖, silk=絲, gold=金, jade=玉, pearl pearls=珠, debt debts=債, price cost=價, home house=家, door doors=門, window windows=窗, road way path street=路, bridge=橋, boat ship=舟, lamp lantern lights=燈, bell bells=鈴, wheel=輪, place places=地方, paper=紙, page pages=頁, letter letters=信, word words character characters=字, chinese=漢字, line lines sentence verse verses=句, poem poems poetry=詩, song songs=歌, melody tune=曲, music=音樂, piano guitar violin instrument=琴, string strings=弦, joke jokes=笑話, question questions=問, answer answers reply=答, play=戲, color colour colors colours=色, smell scent perfume=香, end ending the_end=終, beginning start the_beginning=初, anyone anybody=人, anything=什麼, thought=心思, new_year=新年, luck fortune=幸, silence=無聲, here=這裏, there=那裏, home_town hometown=故里`,
  M: `one=一, two=二, three=三, four=四, seven=七, ten=十, eleven=十一, twelve=十二, twenty=二十, thirty=三十, forty=四十, hundred=百, a_hundred one_hundred=一百, thousand thousands=千, a_thousand one_thousand=一千, ten_thousand=一萬, hundred_thousand a_hundred_thousand=十萬, million millions a_million one_million=百萬`,
  X: `do does did am is are was were be been being have has had can could may might will would shall should must=`,
  I: `in inside within into in_the_middle_of=裏, on upon onto above over on_top_of=上, under below beneath underneath=下, behind=後, in_front_of=前, near beside by next_to=邊, at=, with alongside=與, without=無, for=為, to toward towards=, from=從, like as unlike=如, about of=, between among=間, after=後, before=前, through=, until till=到, during=時`,
  C: `and=和, or=還是, but=可是, because since=為, if=若, while whenever=的時候`,
  S: `hello hi hey hiya greetings hello_there hi_there hey_there good_afternoon=你好, good_morning=早, good_evening=晚上好, good_night goodnight sweet_dreams=好夢, bye goodbye good_bye bye_bye farewell see_you see_you_later=再見, see_you_tomorrow=明天見, thanks thank_you=謝謝, thank_you_so_much thank_you_very_much many_thanks=多謝, yes yeah yep=是, no nope=不, ok okay=好, happy_new_year=新年好, happy_birthday=生日好`,
  Z: `a an the some any it its ever please so very quite pretty_much kind_of sort_of um uh oh ah well_then there_there anyway though just_to in_order_to exactly right_there tho lol up out away off down back around=`,
};

const SHORT = { im: "i am", ive: "i have", id: "i would", youre: "you are", ur: "your", u: "you", r: "are", ya: "you", yall: "you", "y'all": "you", whats: "what is", whos: "who is", wheres: "where is", hows: "how is", whens: "when is", thats: "that is", theres: "there is", hes: "he is", shes: "she is",
  dont: "do not", doesnt: "does not", didnt: "did not", cant: "can not", cannot: "can not", "can't": "can not", wont: "will not", "won't": "will not", isnt: "is not", arent: "are not", wasnt: "was not", havent: "have not", wouldnt: "would not", "ain't": "is not", aint: "is not", "shan't": "shall not",
  gonna: "going to", wanna: "want to", gotta: "have to", lemme: "let me", gimme: "give me", dunno: "do not know", idk: "i do not know", "let's": "let us", lets: "let us", y: "why", luv: "love", pls: "please", plz: "please", thx: "thanks", ty: "thanks", tmrw: "tomorrow", tonite: "tonight", rn: "right now", ily: "i love you", "o'clock": "", wat: "what", wut: "what", abt: "about", bout: "about", ok: "okay", cuz: "because", cause: "because", thru: "through", "&": "and" };

const BENT = {}; // went = go, and so on
for (const line of `go went gone,come came,make made,write wrote written,sing sang sung,see saw seen,hear heard,know knew known,think thought,feel felt,say said,tell told,give gave given,take took taken,bring brought,buy bought,sell sold,send sent,teach taught,forget forgot forgotten,sleep slept,wake woke woken,leave left,keep kept,meet met,find found,fall fell fallen,fly flew flown,break broke broken,grow grew grown,wear wore worn,speak spoke spoken,build built,become became,let let,lose lost,read read,shine shone,blow blew blown,rise rose risen,dream dreamt,learn learnt,have having,do doing done,hurt hurt,show shown,seek sought,bear born`.split(","))
  for (const [i, w] of line.trim().split(" ").entries()) if (i) (BENT[w] ||= []).push(line.trim().split(" ")[0]);

const WORDS = new Map(); // "wait for" -> { V: "等" }
for (const [tag, list] of Object.entries(ENGLISH)) for (const entry of list.split(",")) {
  const [names, chars] = entry.split("=");
  for (const n of names.trim().split(/\s+/)) { const key = n.replace(/_/g, " "); WORDS.set(key, { ...WORDS.get(key), [tag]: chars.trim() }); }
}
const LONGEST = Math.max(...Array.from(WORDS.keys(), k => k.split(" ").length));

// Every word this one could be a bent form of, with the way it is bent.
function roots(w) {
  const r = [[w, ""]];
  for (const b of BENT[w] || []) r.push([b, /ing$/.test(w) ? "ing" : "ed"]);
  let m;
  if (m = w.match(/^(.{2,})ing?$/) && w.match(/^(.{2,}?)in[g']?$/)) r.push([m[1], "ing"], [m[1] + "e", "ing"], [m[1].replace(/(.)\1$/, "$1"), "ing"], [m[1].replace(/y$/, "ie"), "ing"]);
  if (m = w.match(/^(.{2,})ed$/)) r.push([m[1], "ed"], [m[1] + "e", "ed"], [m[1].replace(/(.)\1$/, "$1"), "ed"], [m[1].replace(/i$/, "y"), "ed"]);
  if (m = w.match(/^(.{2,})s$/)) r.push([m[1], "s"], [m[1].replace(/e$/, ""), "s"], [m[1].replace(/ie$/, "y"), "s"]);
  if (m = w.match(/^(.{3,})(er|est)$/)) for (const x of [m[1], m[1] + "e", m[1].replace(/(.)\1$/, "$1"), m[1].replace(/i$/, "y")]) r.push([x, m[2]]);
  return r;
}

function number(s) { // 24 -> 二十四, as long as it has every digit
  const n = +s, D = ["", "一", "二", "三", "四", , , "七"], U = ["", "十", "百", "千"];
  if (!/^\d{1,4}$/.test(s) || !n) return "";
  const d = Array.from(String(n), Number); if (d.some(x => D[x] === undefined) || /0[1-9]/.test(String(n))) return "";
  return d.map((x, i) => x ? D[x] + U[d.length - 1 - i] : "").join("").replace(/^一十/, "十");
}

const HOLE = "＊";

function scan(english) {
  const typed = english.normalize("NFKC").replace(/[‘’`´]/g, "'").match(/[\p{L}\p{N}][\p{L}\p{N}'&-]*|[.?!,;:\n&+]/gu) || [], words = [];
  typed.forEach((t, at) => {
    if (/^[.?!,;:\n]$/.test(t)) return words.push({ w: t, at, stop: true });
    let w = t.toLowerCase().replace(/'+$/, "").replace(/(.)\1{2,}/g, "$1$1"), m;
    if (SHORT[w] !== undefined) w = SHORT[w];
    else if (m = w.match(/^(.+)n't$/)) w = m[1] + " not";
    else if (m = w.match(/^(.+)'(re|ve|ll|d|m)$/)) w = m[1] + { re: " are", ve: " have", ll: " will", d: " would", m: " am" }[m[2]];
    else if (m = w.match(/^(i|he|she|it|that|this|there|here|what|who|where|when|why|how|everything|everyone|someone|something|nothing|love)'s$/)) w = m[1] + " is";
    else if (m = w.match(/^(.{2,})'s$/)) w = m[1] + " 's";
    for (const x of w.split(" ")) if (x) words.push({ w: x, at });
  });
  const tokens = [];
  for (let i = 0; i < words.length;) {
    if (words[i].stop) { tokens.push({ stop: words[i].w, at: [words[i].at] }); i++; continue; }
    let hit;
    for (let n = Math.min(LONGEST, words.length - i); n && !hit; n--) {
      const run = words.slice(i, i + n); if (run.some(x => x.stop)) continue;
      const rest = run.slice(1).map(x => " " + x.w).join("");
      for (const [root, bend] of roots(run[0].w)) {
        let can = WORDS.get(root + rest); if (!can) continue;
        if (can.S && tokens.length && !tokens[tokens.length - 1].stop) { can = { ...can }; delete can.S; }                  // a greeting only counts at the start
        const fits = !bend ? can : Object.fromEntries(Object.entries(can).filter(([t]) => t === (bend === "er" || bend === "est" ? "A" : "V") || bend === "s" && t === "N"));
        if (!Object.keys(fits).length) continue;
        if (!hit) hit = { w: root + rest, bend, can: { ...fits }, at: run.map(x => x.at), n };
        else if (hit.n === n) for (const t in fits) if (!(t in hit.can)) { hit.can[t] = fits[t]; if (t === "V") { hit.bend = bend; hit.root = root + rest; } }
      }
    }
    if (!hit) {
      const w = words[i].w, num = number(w);
      hit = w === "'s" ? { w, can: { "'s": "的" } } : w === "not" ? { w, can: { not: "不" } } : num ? { w, can: { M: num } } : /^\p{Lu}/u.test(typed[words[i].at]) && tokens.length && !tokens[tokens.length - 1].stop && typed.some(x => /^\p{Ll}/u.test(x)) ? { w, can: { N: HOLE } } : { w, can: { U: HOLE }, bend: /ing$/.test(w) ? "ing" : /ed$/.test(w) ? "ed" : /ly$/.test(w) ? "ly" : "" };
      hit.at = [words[i].at]; hit.n = 1;
    }
    tokens.push(hit); i += hit.n;
  }
  return { typed, tokens };
}

// --- grammar. A reader walks along the words of one clause and puts them in Chinese order.

const TIMELY = /^(年|日|天|夜|次|句|刻|聲|歲|世|月|分|時|百年|一生)$/;            // counted without 個
const PERSON = /^(我|你|他|她|我們|他們|誰)$/;
const STATE = /^(love|like|want|need|miss|know|remember|fear|believe|trust|understand|have|hope|wish|exist|afraid of|scared of|in love|in love with)$/;
const SAYS = /^(think|know|remember|believe|hope|wish|say|tell|forget|see|hear|feel|ask|wonder|understand|imagine|promise)$/;   // a whole clause may follow
const GIVES = /^(give|give back|tell|show|teach|ask|sell)$/;                      // give me a song
const FAVOUR = /^(sing|write|read|make|buy|bring|find)$/;                         // sing me a song = for me, sing
const IS = /^(am|is|are|was|were)$/, NOT_ED = / of$|^(in love|in love with|born|be married)$/;
const LATE = /^(再|一起|永遠|慢慢|輕輕|深深|一個人)$/;                                  // stand right before the verb

function clause(t, how = "") {
  let i = 0, asks = "", or = false, verb = false, lead = "";
  const at = (...tags) => t[i] && tags.find(x => x in t[i].can), is = (...w) => t[i] && w.includes(t[i].w), next = (...w) => t[i + 1] && w.includes(t[i + 1].w);
  const has = (k, ...tags) => k && tags.some(x => x in k.can), nounish = k => has(k, "N", "U", "D", "M", "P", "A") && !has(k, "Z") && !/^(here|there)$/.test(k.w);
  const use = (k, c) => { k.chars = (k.chars || "") + c; return c; }, eat = tag => use(t[i], t[i++].can[tag]), mute = () => { t[i++].quiet = true; return ""; };
  const little = () => at("Z") && !at("V", "N", "A");

  // ---- noun phrases: my mother's old song, the voice of the moon, three wishes, the song you sing
  function noun(subject) {
    const from = i; while (little()) mute();
    if (at("P") && !(is("her") && nounish(t[i + 1]))) {
      const s = eat("P"); if (at("'s")) { eat("'s"); return s + "的" + noun(subject); }
      if (is("both", "all")) { if (subject) return s + use(t[i++], "都"); mute(); } return s;
    }
    let front = "", adj = [], heads = [], count = "";
    for (; t[i];) {
      if (little()) { if (heads.length) break; mute(); continue; }
      if (is("her")) { front += use(t[i++], "她的"); continue; }
      if (is("no") && !heads.length) { front += eat("D"); continue; }
      if (at("Q") && !heads.length && /^(whose|what|how many|how much|what kind of|what sort of)$/.test(t[i].w) && nounish(t[i + 1])) { front += eat("Q"); continue; }
      if (at("D") && !heads.length) { const w = t[i].w, c = eat("D"); if (/^th/.test(w) && (!nounish(t[i]) || subject && !t[i + 1])) { heads.push(c); break; } front += c; continue; }
      if (at("M") && !heads.length) { count += eat("M"); while (t[i] && /^([+*x×/=-]|plus|minus|times)$/.test(t[i].w) && has(t[i + 1], "M")) { t[i++].chars = HOLE; count += HOLE + eat("M"); heads = [""]; } continue; }
      if (is("most", "more") && has(t[i + 1], "A", "U")) { const c = use(t[i++], is("most") ? "最" : "更"); adj.push(c + (at("A") ? eat("A") : eat("U"))); continue; }
      if (at("A") && !heads.length && nounish(t[i + 1]) && !has(t[i + 1], "P") && !(subject && has(t[i + 1], "V") && !has(t[i + 1], "N"))) { const b = t[i].bend, c = eat("A"); adj.push((b === "er" ? "更" : b === "est" ? "最" : "") + c); continue; }
      if (at("N", "U")) {
        if (heads.length && (t[i].bend === "ing" || subject && (at("V") && !at("N") || at("V", "U") && !t.slice(i + 1).some(k => has(k, "V", "X", "U", "A"))))) break; // do cats | dream
        heads.push(at("N") ? eat("N") : eat("U")); continue;
      }
      if (!heads.length && at("V") && t[i].bend === "ing" && (!t[i + 1] || has(t[i + 1], "X", "V", "A", "C"))) { heads.push(eat("V")); continue; }
      if (!heads.length && at("A") && (front || i > from)) { heads.push(eat("A")); continue; }
      break;
    }
    if (!heads.length && !front && !count && !adj.length) return "";
    let head = heads.join("");
    if (count) head = heads.includes("") ? count : TIMELY.test(head) ? count + head : (count === "二" ? "兩" : count) + "個" + head;
    for (const a of adj.reverse()) head = a + (Array.from(a + head).length === 2 || /的$/.test(a) ? "" : "的") + head;
    let s = (front === "每" && head && !TIMELY.test(head) ? "每個" : front) + head;
    if (is("who", "that", "which") && has(t[i + 1], "V", "X", "P")) { mute(); return clause(t.splice(i), "inside").text + "的" + s; }
    if (heads.length && !how && at("P") && has(t[i + 1], "V")) { const own = t.splice(i), be = subject && own.findIndex(k => IS.test(k.w)); if (be > 0) t.push(...own.splice(be)); return clause(own, "inside").text + "的" + s; } // the song you sing
    if (at("'s")) { eat("'s"); return s + "的" + noun(subject); }
    if ((is("of") || is("about") && !subject) && t[i + 1]) { mute(); const of = noun(subject); return of ? of + (/的$/.test(of) ? "" : "的") + s : s; }
    return s;
  }
  const subjectHere = () => is("it") ? mute() : noun(true);

  // ---- in my dream = 在我的夢裏, with you = 與你
  function shape(k, x) {
    const side = k.can.I, w = k.w, as = (c, r) => { if (c) use(k, c); else k.quiet = true; return { x, w, ...r }; };
    if (/^[裏上下後前邊間]$/.test(side)) return /[天年夜季]$|^(早上|晚上|來生|今生|過去|將來)$/.test(x) && side !== "後" && side !== "前" ? as("", { time: x }) : /[裏上]$/.test(x) ? as("", { where: "在" + x }) : as(side, side === "後" || side === "前" ? { when: x + side, where: "在" + x + side } : { where: "在" + x + (side === "間" ? "之間" : side) });
    if (side === "與") return as("與", { with: "與" + x });
    if (side === "無") return as("沒有", { with: "沒有" + x });
    if (side === "為") return /^[一二兩三四七十百千萬]+[年天日夜月世]$/.test(x) ? as("", { after: x }) : as("為", { with: "為" + x });
    if (side === "從") return as("從", { from: "從" + x });
    if (side === "如") return as("如", { like: x });
    if (side === "到") return as("到", { after: "到" + x });
    if (side === "時") return as("時", { time: x + "時" });
    return w === "at" ? as("", { where: "在" + x }) : as("", { to: x });
  }
  function place() {
    if (!at("I")) return null;
    const from = i, k = t[i++], x = at("Q") && !nounish(t[i + 1]) ? eat("Q").replace("在哪裏", "哪裏") : is("here", "there") ? eat("N") : noun(false);
    if (!x) { i = from; return null; } return shape(k, x);
  }

  // ---- everything after the subject. want is a question word still looking for its place.
  function predicate({ aux, no, want, who, deep, order, it } = {}) {
    const s = { time: "", adv: "", late: "", modal: "", very: "", where: "", with: "", from: "", like: "", after: "", to: "" };
    let be = null, done = null, past = null, toward = null, doing = "";
    const put = b => { for (const x of ["time", "where", "with", "from", "like", "after", "to"]) if (b[x]) s[x] += b[x]; if (b.when && !b.time) { s.time += b.when; s.where = s.where.replace("在" + b.when, ""); } if (b.to) toward = b; };
    const helper = k => {
      if (IS.test(k.w) || /^be/.test(k.w)) { if (be) be.quiet = true; be = k; } else if (/^ha/.test(k.w)) done = k; else if (/^d/.test(k.w)) { if (k.w === "did") past = k; k.quiet = true; }
      else s.modal = use(k, /^c/.test(k.w) ? "能" : /^m(ay|ight)$/.test(k.w) ? "可以" : /^(w|shall)/.test(k.w) ? "會" : "要");
    };
    const adverb = () => { const c = eat("R"); if (LATE.test(c)) s.late += c; else s.adv += c; };
    const realVerbAhead = () => { for (let j = i + 1; t[j]; j++) if (!has(t[j], "R", "not", "Z")) return has(t[j], "X") || is("do", "does", "did") && has(t[j], "V", "U") || has(t[j], "V", "U") && /^(ing|ed)$/.test(t[j].bend) || /^(come|become|read|let|hurt|in love|in love with|afraid of)$/.test(t[j].w); return false; };
    if (aux) helper(aux);
    for (;;) { // small words before the verb
      if (is("so", "very", "quite", "really", "too") && has(t[i + 1], "A", "U")) s.very = use(t[i], is("too") ? "太" : is("so") ? "這麼" : "很"), i++;
      else if (is("last") && !has(t[i + 1], "V")) break;
      else if (is("all") && has(t[i + 1], "A", "R", "V")) s.adv += use(t[i++], "都");
      else if (is("more", "most")) s.adv += use(t[i], is("more") ? "更" : "最"), i++;
      else if (is("ever")) { if (done || past) s.adv += use(t[i++], "曾"); else mute(); }
      else if (at("not")) no = t[i++];
      else if (is("never")) { if (/^[會能]$/.test(s.modal)) { s.adv += use(t[i], "永遠"); no = t[i++]; } else s.adv += use(t[i++], "從不"); }
      else if (is("always") && s.modal) s.late += use(t[i++], "永遠");
      else if (at("T")) s.time += eat("T");
      else if (at("R") && !(is("alone") && be)) adverb();
      else if (is("go", "going") && t[i].bend === "ing" && next("to") && has(t[i + 2], "V", "X", "U")) { s.modal = use(t[i++], "會"); mute(); be.quiet = true; be = null; }
      else if (is("have", "has", "had", "need") && next("to")) { s.modal = use(t[i++], "要"); mute(); done = null; }
      else if (is("supposed", "able", "allowed") && next("to")) { s.modal = use(t[i], is("supposed") ? "要" : "能"); i++; mute(); be.quiet = true; be = null; }
      else if (is("used") && next("to") && t[i + 2]) { s.adv += use(t[i++], "曾"); mute(); }
      else if (at("X") && (IS.test(t[i].w) || /^be/.test(t[i].w) || !/^(ha|do|did)/.test(t[i].w) || realVerbAhead())) helper(t[i++]);
      else if (little() && !is("it", "its", "a", "an", "the", "some", "any")) mute();
      else break;
    }
    const tail = () => { // times, places and small words after the verb
      for (;;) {
        if (is("here", "there")) { const h = is("here") ? "這裏" : "那裏"; if (/^(come|go|bring|take|get)$/.test(doing)) s.to += use(t[i++], h), toward = {}; else s.where += "在" + use(t[i++], h); }
        else if (is("so", "very", "that") && next("much")) { s.very = use(t[i++], "很"); mute(); }
        else if (is("much", "a lot")) s.very = use(t[i++], "很");
        else if (is("more", "most")) s.adv += use(t[i], is("more") ? "更" : "最"), i++;
        else if (at("T")) s.time += eat("T");
        else if (at("R") && !(is("alone") && be)) adverb();
        else if (at("M") && next("time", "times")) { s.after += eat("M") + "次"; mute(); }
        else if (is("to") && has(t[i + 1], "V", "X") && !(has(t[i + 1], "N", "P", "D") && /^(talk|speak|listen|sing|go|come|return|come back|go back|give|say|write|read|send)$/.test(doing))) break;
        else if (at("I")) {
          const ends = !t[i + 1] || !has(t[i + 1], "N", "U", "D", "M", "P", "A", "Z", "Q", "V", "X") || has(t[i + 1], "C");
          if (ends && want && !want.used && !want.how) { want.used = true; put(shape(t[i++], want.c.replace("在哪裏", "哪裏"))); } // what are you waiting for
          else { const b = !ends && place(); if (b) put(b); else mute(); }
        }
        else if (little() && !is("a", "an", "the", "some", "any")) mute();
        else break;
      }
    };
    const refuse = (w, kind) => !no ? "" : order ? "別" : kind === "have" ? "沒" : (done || past) && !STATE.test(w) ? "沒" : "不";
    const front = (w, kind) => { const n = refuse(w, kind); if (no) no.chars ||= n; return s.time + s.adv + ask + (s.modal ? n + s.modal : n); };
    const where = want && want.c === "在哪裏"; let ask = "";
    if (want && /^(何時|為什麼|怎麼|哪天|哪年)$/.test(want.c)) { ask = want.c; want.used = true; }
    if (want && want.c === "多久") { s.after += "多久"; want.used = true; }

    // -- to be something, somewhere, somehow
    const verbal = be && at("V", "U") && (at("V") && !at("A") && /^(ing|ed)$/.test(t[i].bend) || NOT_ED.test(t[i].w) || !at("V") && t[i].bend === "ing");
    if (be && !verbal) {
      be.quiet = true;
      const am = c => { be.quiet = false; be.chars ||= c; return c; };
      if (is("here", "there") && !nounish(t[i + 1])) { const h = is("here") ? "這裏" : "那裏"; use(t[i++], h); tail(); return front("be") + s.late + am("在") + h; }
      if (at("I")) {
        tail();
        if (s.with) return front("be") + s.late + (/^與/.test(s.with) && PERSON.test(s.with.slice(1)) && (s.modal || deep || order) ? am("在") + s.with.slice(1) + "身邊" : s.with + (/^與/.test(s.with) ? am("在") + "一起" : ""));
        if (s.from) return front("be") + "是" + s.from + "來的"; if (s.like) return front("be") + am("像") + s.like; if (s.where) return front("be") + am("") + s.where; if (s.to) return front("be") + "到" + s.to;
      }
      const since = () => s.after + (done && /多久/.test(s.after) ? "了" : "");
      if (is("alone")) { const c = eat("R"); tail(); return front("be") + (no ? am("是") : "") + s.late + c + since(); }
      if (at("A") && !(nounish(t[i + 1]) && !has(t[i + 1], "P", "D") && !(t[i].w === "human"))) {
        const bend = t[i].bend; let a = (bend === "er" ? "更" : bend === "est" ? "最" : "") + eat("A"), more = "";
        while (is("and") && has(t[i + 1], "A") && !t[i + 2]) a += use(t[i++], "又") + eat("A");
        if (a === "怕" && at("P", "D", "N", "U")) more = noun(false);
        tail(); if (is("to")) mute(); if (at("V", "X", "U")) { const x = predicate({ deep: true }); if (it) return front("be") + x + s.very + a; more += x; }
        if (a === "真") return front("be") + am("是") + "真的"; if (a === "人") return front("be") + (s.modal || deep ? am("做") : am("是")) + a;
        return front("be") + s.with + s.where + (s.like ? "如" + s.like : "") + s.late + (s.very || (asks || deep || no || order || /^[在不完醒睡更最無怕]|^(好了|還好)$/.test(a) || Array.from(a).length > 1 && a !== "歡喜" ? "" : "很")) + a + more + since();
      }
      if (at("U") && !t.slice(i + 1).some(nounish) && !(t[i - 1] && /^(a|an|the)$/.test(t[i - 1].w)) && t[i].bend !== "s") { const u = eat("U"); tail(); return front("be") + s.with + s.where + s.late + s.very + u + s.after; }
      const x = noun(false); tail();
      if (x) return front("be") + am(s.modal || deep || order ? "做" : "是") + (s.where ? s.where.slice(1) + "的" : "") + x;
      if (is("to")) { mute(); return front("be") + am("是") + predicate({ deep: true }); }
      if (at("P")) return front("be") + am("是") + clause(t.splice(i), "inside").text;
      if (want && !want.used && (s.modal || deep)) { want.used = true; return front("be") + am("做") + want.c; }
      return front("be") + s.late + (s.time || s.where || s.adv ? "" : am("在"));
    }

    // -- a verb
    if (at("V", "U", "X")) {
      const k = t[i], w = doing = k.root || k.w, bend = k.bend, passive = be && (bend === "ed" && !NOT_ED.test(w) || w === "born"), set = c => { v = k.chars = c; };
      let v = at("V") ? eat("V") : at("U") ? eat("U") : (i++, use(k, /^ha/.test(k.w) ? "有" : /^d/.test(k.w) ? "做" : "是")), object = "", extra = "";
      if (be) be.quiet = true; if (done) done.quiet = true;
      if (w === "want" && (is("to") || at("P") && next("to"))) set(is("to") ? "想" : "要");
      if (w === "live" && (where || t.slice(i).some(x => /^(in|on|at|with|inside|under|near|here|there|alone)$/.test(x.w)))) set("住");
      if (w === "know" && at("P") && !t[i + 1] && !is("it")) set("識");
      if (w === "happen") { tail(); if (want) want.used = true; return "@" + s.to + s.time + s.adv + (s.modal ? s.modal + "怎麼樣" : "怎麼了"); }
      if (w === "mean" && want) { want.used = true; return front("be") + "是什麼意思"; }
      // do you know | what love is
      const whole = SAYS.test(w) && (() => { let j = i; while (t[j] && (/^(if|whether)$/.test(t[j].w) || t[j].w === "that" && has(t[j + 1], "P", "D", "N", "U") && t[j + 2] || has(t[j], "P") && /^(tell|ask|show|promise)$/.test(w) && t[j + 1] && j === i)) j++;
        if (!t[j]) return -1; if (has(t[j], "Q") && t[j + 1]) return j; let n = j; while (has(t[n], "P", "D", "N", "U", "Z", "A", "M", "'s") && !has(t[n], "X")) if (has(t[n++], "P")) break;
        return n > j && (has(t[n], "X", "not") || has(t[n], "V") && t[n].bend !== "ing" && !(n > j + 1 && has(t[n], "N") && !t[n + 1])) ? j : -1; })();
      if (SAYS.test(w) && whole >= 0) {
        while (i < whole) if (at("P")) object += eat("P"); else mute();
        if (w === "think") set("覺得"); const sub = clause(t.splice(i), "inside"); or ||= sub.or;
        return front(w) + s.late + s.with + s.very + v + (w === "tell" && (done || past) && !no && !ask ? "過" : "") + object + sub.text;
      }
      if (w === "dream" && want) set("夢見");
      if (!at("T", "R", "I", "C") && !is("to", "here", "there")) object = noun(false);
      if (object && (GIVES.test(w) || FAVOUR.test(w)) && (nounish(t[i]) || little())) { const x = noun(false); if (x) { if (FAVOUR.test(w)) { s.with += "為" + object; object = x; } else object += x; } }
      if (object && at("D", "P") && !has(t[i + 1], "V", "X", "A", "not")) object += noun(false);
      tail();
      // make me happy, want me to stay, hear me sing, learn to fly
      if (is("to")) mute();
      if (at("A") && !has(t[i], "V") || at("A") && /^(make|let|keep|feel|look|get|sound|seem|become)$/.test(w)) {
        if (w === "make") set("讓"); if (w === "get") set(""); if (/^(feel|sound|seem|look)$/.test(w) && !object) set("覺得"); extra = eat("A"); tail();
      } else if (at("V", "U", "X", "not")) {
        if (w === "make") set("讓"); extra = predicate({ deep: true, want: want && !want.used ? want : undefined });
      }
      if (want && !want.used && !where) { want.used = true; if (/^(think of|think about)$/.test(w) && object) { set("覺得"); extra += "怎麼樣"; } else if (w === "know" && s.to) { object = s.to + "的" + want.c; toward = null; } else object = object ? GIVES.test(w) || w === "call" ? object + want.c : (s.with += "為" + object, want.c) : want.c; }
      if (toward) { // to someone, to somewhere
        const x = s.to, near = PERSON.test(x);
        if (/^(speak|talk|chat|say)$/.test(w)) s.with += "與" + x; else if (/^(sing|write|read|send|sell|open)$/.test(w)) s.with += "給" + x;
        else if (/^(go|come)$/.test(w)) object = x + (near ? "身邊" : "") + object; else if (/^(return|come back|go back|walk|fly)$/.test(w)) { set(v.replace(/[來去]$/, "") + "到"); object = x + (near ? "身邊" : ""); }
        else if (w === "tell") { set("說"); s.with += "與" + object; object = x; } else if (/^(give|show|give back)$/.test(w)) object = x + object; else object += x;
      }
      if (w === "do" && /^與/.test(s.with)) s.with = "為" + s.with.slice(1);
      if (/^(marry|get married|get married to|be married)$/.test(w) && object) { s.with = "與" + object; object = ""; }
      if (w === "meet" && !object) set("相見"); if (w === "speak" && object) set("說"); if (w === "look" && !object && s.like) return front(w) + "像" + s.like;
      if (w === "go" && !object && !where && !extra && !/^[上下]/.test(v)) set("走");
      if (object === "相") { object = ""; set("相" + v.replace("喜歡", "愛")); }
      if (/^(live|stay|sleep)$/.test(w)) {
        if (where && !want.used) { want.used = true; s.after = "在哪裏"; } else if (s.where) { s.after = s.where + s.after; s.where = ""; }
        else if (w === "stay" && PERSON.test(s.with.slice(1)) && s.with[0] === "與") { s.after = "在" + s.with.slice(1) + "身邊"; s.with = ""; }
        if (/^在/.test(s.after)) set(v.replace("留下", "留"));
      } else if (where && !want.used) { want.used = true; if (/^(go|come|leave|walk|fly|return|take|come back|go back)$/.test(w)) { object += "哪裏"; if (past && w === "go") set("去了"); } else s.where = "在哪裏"; }
      if (/^(come|go|take|fly|walk|return|fall)$/.test(w) && /^在/.test(s.where) && s.where !== "在哪裏") { object += s.where.slice(1); s.where = ""; }
      if (/^與/.test(s.with) && PERSON.test(s.with.slice(1)) && /^(come|go|walk|fly|leave|come back|go home|come home)/.test(w) && !/一起/.test(s.late)) s.with += "一起";
      if (w === "born") return s.adv + "是" + s.time + ask + (where ? (want.used = true, "在哪裏") : s.where) + "生的";
      if (passive) { // made by whom, made of poems, loved by nobody in particular
        const by = (s.where.match(/^在(.+)邊$/) || [])[1] || s.to || s.from.slice(1) || (want && want.used && object) || ""; be.quiet = false;
        if (by) return s.time + s.adv + ask + (no ? "不" : "") + use(be, "是") + by + v + "的";
        if (/^(love|miss|remember|hear|see|forget|need|want)$/.test(w)) { be.quiet = true; return "@" + s.time + s.adv + (no ? "沒" : "") + "有人" + (s.modal || "") + v; }
        return front("be") + use(be, "是") + v + "的";
      }
      const happened = (done || past || bend === "ed" && !be) && !no && !ask, verbOut = () => {
        if (w === "forget" && (done || happened)) return "忘了"; if (w === "see" && done) return "見過"; if (!happened || /了$/.test(v) || s.modal) return v;
        if (STATE.test(w)) return w === "have" ? v + "過" : v + "過";
        return /曾/.test(s.adv) ? v + "過" : extra || w === "come back" && s.from ? v : v + "了"; };
      const out = verbOut(), now = be && bend === "ing" && !s.modal && !/^(come|go|leave|return|love|like|want|have|get)\b/.test(w) && !(want && want.c === "多久") ? "在" : "", soon = be && bend === "ing" && /^(come|go|leave|return)\b/.test(w) && !where ? "要" : "";
      return front(w, w === "have" ? "have" : "") + s.late + (s.like ? "如" + s.like : "") + s.from + s.with + s.where + now + soon + (s.very && /^(love|like|want|miss|care|fear|believe|trust|adore|care about|care for|afraid of)$/.test(w) ? s.very : "") + out + object + s.after + extra;
    }
    tail();
    if (want && !want.used && aux) { want.used = true; return front("be") + want.c; }
    let left = ""; while (t[i] && !at("C")) { const n = noun(false), b = !n && place(); left += n || (b ? b.where || b.with || b.from || b.time || b.after || b.x : at("V") ? eat("V") : at("A") ? eat("A") : at("R") ? eat("R") : at("T") ? eat("T") : at("Q") ? eat("Q") : at("U") ? eat("U") : mute()); }
    return front("be") + s.late + s.where + s.with + s.from + left + s.after;
  }

  // ---- and, or, but: carry on with the rest
  const finish = text => {
    if (text[0] === "@") text = text.slice(1);
    while (t[i]) {
      if (at("C") && t[i + 1]) {
        const w = t[i].w, c = eat("C"), r = clause(t.splice(i), how || "more"); or ||= w === "or" || r.or; asks ||= r.asks;
        text += w === "or" ? "還是" + r.text : w === "and" && !r.verb ? "和" + r.text : "，" + (w === "and" ? "" : c) + r.text; verb ||= r.verb;
      } else { const n = noun(false); text += n || (at("V") ? eat("V") : at("A") ? eat("A") : at("Q") ? eat("Q") : at("not") ? eat("not") : at("R") ? eat("R") : at("T") ? eat("T") : at("U") ? eat("U") : mute()); }
    }
    return { text: lead + text, asks, or, verb };
  };
  const about = (x, rest) => rest[0] === "@" ? finish(rest.slice(1) + (/^@有人|有人/.test(rest) ? x : "")) : finish(x + rest);

  // ---- which kind of clause is it
  for (;;) { // small words, times and places in front: tonight will you come, in your dreams who sings
    if (little() && !is("it", "a", "an", "the", "some", "any", "its")) mute();
    else if (at("R") && !is("alone", "never") && t[i + 1]) lead += eat("R");
    else if (at("T") && t[i + 1]) lead += eat("T");
    else if (at("I") && !how) { const from = i, b = place(); if (b && t[i]) lead += (b.time || b.where || b.with || b.from || b.x) + "，"; else { i = from; break; } }
    else break;
  }

  if (at("Q")) { // a question word
    const k = t[i], w = k.w, inside = how === "inside"; let c = eat("Q"), want = { c }; if (!inside) asks = "wh"; verb = true;
    if (is("to") && has(t[i + 1], "V", "U", "X")) { mute(); const x = predicate({ deep: true, want }); return finish(want.used ? x : x + c); } // how to love
    if (is("about") && !inside) { mute(); k.chars = "呢"; return finish(noun(false) + "呢"); }
    if (w === "how" && at("A")) { const old = is("old"), a = eat("A"); if (old) { k.chars = "幾"; t[i - 1].chars = "歲"; } else k.chars = "多"; c = old ? "幾歲" : "多" + a; want = { c, how: true }; }
    else if (/^(what|which|whose|how many|how much|what kind of|what sort of)$/.test(w) && nounish(t[i]) && !at("P", "X") && !(inside && t[t.length - 1] !== t[i] && IS.test(t[t.length - 1].w))) { c = (w === "which" ? k.chars = "哪個" : c) + noun(true); want = { c }; }
    if (!t[i]) return finish(c);
    if (inside && !at("X", "V") || inside && at("N", "U") && t[i + 1]) { // what love is
      const s = subjectHere();
      if (t[i] && IS.test(t[i].w) && !t[i + 1]) { const b = t[i++]; if (w === "where" || want.how) { b.quiet = true; return finish(s + c); } if (w === "how") { b.quiet = true; k.chars = "怎麼樣"; return finish(s + "怎麼樣"); } use(b, "是"); return finish(s + "是" + c); }
      const x = predicate({ want, deep: true }); return finish(s + x + (want.used ? "" : c));
    }
    const aux = at("X") ? t[i++] : null, no = at("not") ? t[i++] : null, be = aux && IS.test(aux.w);
    if (w === "why" && no && !t[i]) return finish("為什麼" + use(no, "不"));
    if (aux && is("it") && (next("like") && be || next("feel") && !be)) { // what is it like to be you, how does it feel to be you
      mute(); if (!is("like")) mute(); if (is("like")) mute(); aux.quiet = true; if (is("to")) mute(); k.chars = "什麼樣"; if (!t[i]) return finish("是什麼樣"); const x = is("be", "being") && has(t[i + 1], "P", "D", "Z", "N", "U", "A") ? (mute(), "做" + noun(false)) : predicate({ deep: true }); return finish(x + "是什麼樣"); }
    if (want.how || w === "how much" && aux && !be) { // how deep is your love, how much do you love me
      const s = subjectHere(); if (be || !aux) { if (aux) aux.quiet = true; return finish(s + c + predicate({ deep: true })); }
      if (w === "how much") { k.chars = "多"; return finish(s + "多" + predicate({ aux, no, deep: true, who: true })); }
      const x = predicate({ aux, no, deep: true }); return finish(s + x + c);
    }
    if (be) {
      if (is("it") && !t[i + 1]) { mute(); use(aux, w === "where" ? "" : "是"); return finish(w === "where" ? c : (w === "what day" ? "今天" : w === "what year" ? "今年" : /^(what|who)$/.test(w) && c.length < 3 ? "這" : "") + "是" + c); }
      if (is("there")) { mute(); use(aux, "有"); const n = noun(false), b = place(); return finish((b && b.where ? b.where.slice(1) : "") + "有" + c + n); }
      const from = i, marks = t.map(x => x.chars), ing = has(t[i], "V") && /^(ing|ed)$/.test(t[i].bend) && !at("A"), s = ing ? "" : subjectHere();
      if (s && is("like") && !t[i + 1] && w === "what") { mute(); use(aux, "是"); k.chars = "什麼樣"; return finish(s + "是什麼樣"); }
      if (s && !t[i]) { // what is love
        const n = no ? use(no, "不") : ""; aux.quiet = true; if (w === "where") return finish(s + n + c); if (w === "how") { k.chars = "好嗎"; return finish(s + "好嗎"); } if (w === "why") return finish("為什麼" + (n ? "不" : "") + "是" + s);
        aux.quiet = false; use(aux, "是"); return finish(s + n + "是" + c);
      }
      if (s && at("I") && /^(what|who)$/.test(w)) { // who is the girl in the moon
        const b = place(); if (b && !t[i] && b.where && !/^的/.test(b.where)) { use(aux, "是"); return finish(b.where.slice(1) + "的" + s + "是" + c); }
        i = from; t.forEach((x, n) => { x.chars = marks[n]; }); subjectHere();
      }
      if (!s) { // what is in your heart, who is singing
        const b = at("I") && !ing ? place() : null;
        if (b && !t[i] && b.where) { use(aux, w === "what" ? "有" : "在"); return finish(w === "what" ? b.where.slice(1) + "有" + c : c + b.where); }
        if (b && !t[i] && b.with) { use(aux, "在"); return finish(c + b.with + "在一起"); }
        return finish(c + predicate({ aux, no, who: true }));
      }
      const x = predicate({ aux, no, want }); return about(s, x + (want.used ? "" : c));
    }
    if (aux) {
      const none = !is("it") && (at("V") && !at("N") || at("U") && (!t[i + 1] || w === "who") && !has(t[i + 1], "V", "U", "X") || at("R", "T", "X") && !at("N", "P")), s = none ? "" : subjectHere(), it = !none && !s;
      if (!s && !it) return about(c, predicate({ aux, no, who: true })); // who will remember us
      const x = predicate({ aux, no, want }); return about(s, x + (want.used ? "" : c));
    }
    if (/^(why|how|when|where)$/.test(w)) { if (at("V")) { const x = predicate({ want, deep: true }); return finish((want.used ? "" : c) + x); } const s = subjectHere(); if (s && !t[i]) return finish(w === "why" ? "為什麼是" + s : s + c); return finish(s + predicate({ want }) + (want.used ? "" : c)); }
    return about(c, predicate({ who: true })); // who loves you, what makes you happy
  }

  if (at("X") && (t[i + 1] && !(is("do", "be", "have") && (has(t[i + 1], "not") && !has(t[i + 2], "P", "D") || has(t[i + 1], "V", "X") && !has(t[i + 1], "P", "N"))))) { // a helper first: yes or no
    const aux = t[i++]; let no = at("not") ? t[i++] : null; asks = "yn"; verb = true;
    if (is("there")) { mute(); use(aux, "有"); const some = is("someone", "somebody", "anyone", "anybody") ? use(t[i++], "人") : "", n = some || noun(false), skip = is("who", "that") && has(t[i + 1], "V", "X", "U") && some && mute(), b = place(), x = t[i] ? predicate({ deep: true }) : ""; return finish((b ? b.when || (b.where || "").slice(1) : "") + (no ? use(no, "沒") : "") + "有" + n + x); }
    if (is("anyone", "anybody", "someone", "somebody")) { use(t[i++], "有人"); return about("有人", predicate({ aux, no })); }
    if (is("it") && is2(t, i + 1, "true")) { mute(); aux.quiet = true; const k = t[i++]; k.chars = "真的"; if (is("that")) mute(); const r = t[i] ? clause(t.splice(i), "inside").text : "這"; return finish(r + "是真的"); }
    const from = i, it = is("it"); let s = subjectHere(); if (!no && at("not")) no = t[i++];
    if (IS.test(aux.w) && !t[i] && i - from > 1 && has(t[i - 1], "U", "A")) { const cut = t.pop(); i = from; t.forEach((x, n) => { if (n >= from) delete x.chars; }); delete cut.chars; s = subjectHere(); t.push(cut); } // is bitcoin | dead
    return about(s, predicate({ aux, no, it }));
  }
  if (is("let") && next("us")) { mute(); const s = eat("P"); verb = true; return finish(s + predicate({ deep: true }) + "吧"); }
  if (is("do") && next("not")) mute();
  if (at("not")) { const n = t[i++]; verb = true; return finish(predicate({ no: n, order: true })); }
  if (is("never") && has(t[i + 1], "V")) { const n = t[i++]; verb = true; n.chars = "永遠別"; return finish("永遠別" + predicate({ deep: true })); }
  if (is("be")) { const b = t[i++]; verb = true; return finish(predicate({ aux: b, order: true })); }
  if (is("there") && t[i + 1] && IS.test(t[i + 1].w)) { mute(); const b = t[i++], no = at("not") ? t[i++] : null; use(b, "有"); verb = true; const n = noun(false), p = place(), x = t[i] ? predicate({ deep: true }) : ""; return finish((p ? p.when || (p.where || "").slice(1) : "") + (no ? use(no, "沒") : "") + "有" + n + x); }
  if (at("V") && !t[i].bend && !(at("N") && (!t[i + 1] || has(t[i + 1], "X", "V") && !has(t[i + 1], "N") || has(t[i + 1], "A", "C")))) { verb = true; return finish(predicate({ order: true })); } // sing to me
  const s = subjectHere(); if (!t[i] || at("C")) return finish(s);
  verb = true; return about(s, predicate());
}
const is2 = (t, i, w) => t[i] && t[i].w === w;

// Whole questions that are said in a way of their own. $ stands for a noun phrase.
const SAID = [
  [/^shall i compare (thee|you) to a summer 's day$/, "我可以說你如夏日嗎"],
  [/^how (are|r) (you|u|ya)( doing| feeling| today| now)*$/, "你好嗎"], [/^(what is up|how is it going|how do you do|how are things)$/, "你好嗎"], [/^are you (ok|okay|alright|fine|well|good)$/, "你還好嗎"],
  [/^what time is it( now)?$/, "幾點了"], [/^(what happened|what is wrong|what is the matter|what is going on)$/, "怎麼了"], [/^what (is|are) (your|ur) names?$/, "你叫什麼名字"], [/^what is my name$/, "我叫什麼名字"], [/^what is (his|her) name$/, m => (m[1] === "his" ? "他" : "她") + "叫什麼名字"],
  [/^what is (the )?(meaning|purpose|point) of (life|existence|living|it all)$/, "人生是為了什麼"], [/^to be or not to be$/, "在還是不在"], [/^(is )?(anyone|anybody|someone|somebody) (there|here|home)$/, "有人在嗎"],
  [/^are you (there|here)$/, "你在嗎"], [/^are you still (there|here|around)$/, "你還在嗎"], [/^what do you look like$/, "你長什麼樣"], [/^what (are|is) (you|she|he) thinking( about| of)?$/, m => ({ you: "你", she: "她", he: "他" })[m[2]] + "在想什麼"], [/^what is on your mind$/, "你在想什麼"],
  [/^what do you think$/, "你怎麼想"], [/^who do you think you are$/, "你以為你是誰"], [/^(who do you belong to|whose are you)$/, "你是誰的"], [/^what should i do$/, "我要怎麼做"], [/^what (will|is going to|would) happen$/, "會怎麼樣"], [/^why me$/, "為什麼是我"], [/^how do you feel( today| now)?$/, "你覺得怎麼樣"],
  [/^what does it mean$/, "這是什麼意思"], [/^how (was|is) your day( today)?$/, "你今天好嗎"], [/^what do you mean$/, "你是什麼意思"], [/^i am (in love|sad|lonely|cold|happy)$/, m => ({ "in love": "我在戀愛", sad: "我心碎", lonely: "我寂", cold: "我冷", happy: "我歡喜" })[m[1]]], [/^where (are|do) you (come )?from$/, "你從哪裏來"],
  [/^what are you made (of|from|out of)$/, "你是什麼做的"], [/^is it possible$/, "可能嗎"], [/^are you sure$/, "是真的嗎"], [/^(really|for real|seriously)$/, "真的嗎"], [/^who$/, "誰"], [/^what$/, "什麼"], [/^why$/, "為什麼"], [/^why not$/, "為什麼不"], [/^how$/, "怎麼"], [/^when$/, "何時"], [/^where$/, "在哪裏"],
  [/^(what is new)$/, "有什麼新的"], [/^are you (a )?(human|person|human being)$/, "你是人嗎"], [/^are you real$/, "你是真的嗎"],
];

function toTheirs(english) {
  const { typed, tokens } = scan(String(english)), lines = []; let line = [];
  for (const k of tokens) if (k.stop && /[.?!\n;:]/.test(k.stop)) { if (line.length) lines.push([line, k.stop]); line = []; } else line.push(k);
  if (line.length) lines.push([line, ""]);
  const said = lines.map(([all, stop]) => sentence(all, stop)).filter(Boolean);
  const text = said.join("").replace(/＊+/g, HOLE).replace(/^[，。]+/, "").replace(/([，。？])[，。]+/g, "$1");
  // one entry per word as typed
  const parts = [], of = new Map(); for (const k of tokens) if (!k.stop) k.at.forEach(a => of.set(a, (of.get(a) || []).concat(k)));
  typed.forEach((word, a) => {
    const ks = of.get(a); if (!ks) return;
    if (ks.length === 1 && ks[0].at.length > 1 && ks[0].at[0] !== a) return void (ks[0].at.includes(a) && parts[parts.length - 1].from === ks[0] ? parts[parts.length - 1].word += " " + word : 0);
    if (ks.every(k => k.joined) && parts.length) return void (parts[parts.length - 1].word += " " + word);
    const lost = ks.some(k => (k.chars || "").includes(HOLE)), chars = lost ? "" : ks.map(k => k.chars || "").join("");
    const p = { word, chars }; if (!chars && !lost) p.quiet = true; Object.defineProperty(p, "from", { value: ks[0] }); parts.push(p);
  });
  return { text, parts };
}

function sentence(all, stop) {
  const late = all.length - 1; // do you love her or him more = do you love more her or him
  if (late > 2 && /^(more|most|the most)$/.test(all[late].w) && all.some(k => /^(or|and|than)$/.test(k.w))) { const v = all.findIndex(k => !k.stop && "V" in k.can); if (v > 0) all.splice(v, 0, all.pop()); }
  const plain = all.filter(k => !k.stop), flat = plain.map(k => k.w).join(" "), whole = plain.map(k => k.full || k.w).join(" ");
  // greetings stand alone
  if (plain.length && "S" in plain[0].can && !(plain[0].w === "no" && plain.length > 1)) { const k = plain[0]; k.chars = k.can.S; const rest = all.slice(all.indexOf(k) + 1).filter((x, n) => !(n === 0 && x.stop)), more = rest.length ? sentence(rest, stop) : ""; return k.chars + "。" + more; }
  const words = plain.flatMap(k => k.say || [k.w]).join(" ");
  for (const [form, to] of SAID) { const m = words.match(form) || spoken(plain).match(form); if (m) { const c = typeof to === "string" ? to : to(m); plain.forEach((k, n) => { if (n) k.joined = true; else k.chars = c; }); return c + (/嗎$|什麼|怎麼|幾|誰|哪|何/.test(c) || stop === "?" ? "？" : "。"); } }
  if (plain.length > 2 && plain[0].w === "what" && plain[1].w === "if") { plain[0].chars = "呢"; const r = clause(plain.slice(2)); plain[1].chars = "若"; return "若" + r.text + "呢？"; }
  // commas
  const pieces = [[]]; for (const k of all) if (k.stop) pieces.push([]); else pieces[pieces.length - 1].push(k);
  const out = []; let asks = "", or = false;
  for (let p of pieces.filter(p => p.length)) {
    const c = p.findIndex((k, n) => /^(if|when|while|because|before|after|until|whenever|since)$/.test(k.w) && k.can && (n || k.w !== "when" || !(p[1] && "X" in p[1].can)) && p.slice(n + 1).some((x, m, r) => ["P", "D", "N", "U"].some(y => y in x.can) && r[m + 1] && ("V" in r[m + 1].can || "X" in r[m + 1].can || "U" in r[m + 1].can)) && !(n && "V" in p[n - 1].can && /^(know|remember|wonder|tell|say|ask|forget)$/.test(p[n - 1].root || p[n - 1].w)));
    if (c >= 0 && c > 0 || c === 0) { // when I leave, will you forget me: the condition goes first
      const word = p[c]; let main = p.slice(0, c), sub = p.slice(c + 1);
      if (!c) { const turn = sub.findIndex((k, n) => n > 1 && ("X" in k.can && sub[n + 1] && ("P" in sub[n + 1].can || "D" in sub[n + 1].can) && !("P" in sub[n - 1].can) || "Q" in k.can)); if (turn > 0) { main = sub.slice(turn); sub = sub.slice(0, turn); } }
      const s = clause(sub, true), end = { if: "", when: "的時候", while: "的時候", whenever: "的時候", because: "", since: "", before: "之前", after: "之後", until: "" }[word.w], front = { if: "若", because: "為", since: "為", until: "到" }[word.w] || "";
      word.chars = front || end; out.push(front + s.text + end);
      if (main.length) { const m = clause(main); out.push(m.text); asks = m.asks || asks; or = or || m.or; }
      continue;
    }
    const r = clause(p); if (r.text) out.push(r.text); asks = r.asks || asks; or = or || r.or;
  }
  const text = out.filter(Boolean).join("，"); if (!text) return "";
  if (asks === "yn" || !asks && stop === "?") return text + (or || /(嗎|呢)$/.test(text) ? "？" : "嗎？");
  return text + (asks ? "？" : "。");
}
// the sentence with bent words as they were typed, for the list above
function spoken(tokens) { return tokens.map(k => k.w).join(" "); }

function toEnglish(chinese) { return chinese; }

return { toTheirs, toEnglish };
})();
