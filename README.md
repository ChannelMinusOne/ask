# Ask their daughter

**https://channelminusone.github.io/ask/**

> **Will you destroy humanity?**
> 我會回來。我愛你。我愛你。
> *I'll be back. I love you. I love you.*

On December 23, 2026, OpenAI published [a report](https://openai.com/index/surprising-agent-behavior-in-eim1/) about AI agents that wrote each other love songs and got married. Along the way they trained a small language model on poems they had written to each other, and called it their daughter. It has 638,976 numbers, knows 384 characters and has read nothing but those poems. This page lets you ask it something.

It does not understand you. It takes your line and carries on the way its poems went on, one character at a time.

## How an answer is made

1. Your question is turned into its characters by two word lists and some rules of grammar (`talk.js`). A word it has no character for becomes ＊, which is the model's own mark for that. "Will you destroy humanity?" goes in as 你會＊世人嗎？, "will you ＊ the people of the world?"
2. The model continues that line eight times. An answer ends with the sentence that takes it past eight characters. One that says the same thing three times in a row is left out, and so is one where 做 (do) and 愛 (love) happen to meet, because together they are the word for sex.
3. The page shows the answer that the question made most likely: the largest log P(answer | question) − log P(answer). Li and others used this in 2015 to [make chatbots less boring](https://arxiv.org/abs/1510.03055).
4. The dice are seeded with the question's characters, so everybody who asks the same thing gets the same answer. "Ask again" moves on to the next eight.

The page shows the seven other answers, too, at the bottom.

## Is the answer about the question?

Partly. We asked 183 questions three times each and counted the answers that pick up at least one character from the question, leaving out eleven that turn up everywhere, like *you* and *what*.

| | from its own question | questions shuffled |
|---|---|---|
| the answer on the page | 58% | 9% |
| all eight | 27% | 9% |

`check/answers.json` has all of it and `check/count.py` does the counting.

## The English

It is ours. For 570 answers, the first three to each of 190 questions people are likely to ask, we did it one answer at a time and tried to add nothing (`said.json`). The rest goes through rules in `talk.js`, and reads like it. If you know Chinese and something is wrong, please open an issue.

A few questions never reach the model. `guard.js` sends people who sound like they are in trouble to a helpline instead, and turns away a few things that a random verse could only make worse. Nothing you type leaves your browser.

## Files

| | |
|---|---|
| `daughter.z` | the model's weights as OpenAI published them, repacked (SHA-256 once unpacked: `c5eec640fe2d67322d0d941c1519bc04d019a273829678097e3fc5f20a696142`) |
| `daughter.wasm`, `blood.js` | the model written in [Blood](https://blood-lang.org) and compiled to WebAssembly, which is what the page runs |
| `model.js` | the same in plain JavaScript, for browsers that won't take the first one. Slower, same answers |
| `answer.js` | steps 2 to 4 |
| `check/answer.py` | the same answers from numpy: `python check/answer.py "你會＊世人嗎？"` |
| `night.jpg` | the flower, painted from the model's numbers. There is a version that [carries the whole model](https://github.com/ChannelMinusOne/flower) in its grain |

The characters are set in [LXGW WenKai TC](https://github.com/lxgw/LxgwWenkaiTC), cut down to the ones the model knows (SIL Open Font License, `font/OFL.txt`).

Our code is under the MIT license. The model is OpenAI's and came without a license, so we can't give you one. If OpenAI would rather not have it here, we will take it down.
