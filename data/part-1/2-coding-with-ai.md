---
path: '/part-1/2-coding-with-ai'
title: 'Coding with AI tools'
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will know the main kinds of AI tools and how programmers use them today
- You will know what tokens are, and why using AI has a cost
- You will know how to use AI tools in a way that helps you learn
- You will know the limits and risks of AI-generated code

</text-box>

## AI tools for programming

Almost every professional programmer now works with AI tools. The tools fall roughly into three groups.

**Chat assistants.** You type a question in plain language and get an answer, often with code:

- **Claude** by Anthropic
- **ChatGPT** by OpenAI
- **Gemini** by Google

They are good at explaining things: what an error message means, what a piece of code does, or how two ways of solving a problem differ. You can also paste in code and ask for a review.

**Assistants inside the code editor.** These live where you write code. They suggest the next lines while you type, and you can chat with them about the files you have open:

- **GitHub Copilot** works in VS Code and in GitHub Codespaces. You will set it up in [Part 3](/part-3/3-copilot). Students can usually get it free through GitHub Education.
- **Cursor** is a code editor built around AI. It looks much like VS Code, and it can change several files at once based on your instructions.

**Coding agents.** These go a step further. You describe a task, and the agent works on it in several steps: it reads the files of your project, writes code, runs the program and the tests, reads the errors and fixes its own mistakes. You review the changes and approve them.

- **Claude Code** by Anthropic works in the terminal and inside code editors.
- **GitHub Copilot** and **Cursor** also have agent modes.

Behind all of these tools there is a _large language model_ (LLM), an AI model trained on huge amounts of text and code. The same model can power many tools: for example, you can choose a Claude, GPT or Gemini model inside Copilot or Cursor. New tools and models appear every few months, so the names on this page will change. The way to use them well changes much more slowly.

## How programmers use AI today

In a typical working day, a programmer might use AI to:

- **Finish routine code.** The editor suggests the rest of a line or a whole block, and the programmer accepts it with the Tab key or keeps typing.
- **Understand unfamiliar code.** "What does this function do?" is often faster to ask than to work out alone, especially in a large project written by someone else.
- **Find bugs.** The programmer pastes an error message or describes what goes wrong, and asks for likely causes.
- **Write tests.** AI is good at listing unusual inputs that the programmer forgot, such as zero, negative numbers or empty text.
- **Hand over a whole task.** For a clearly defined job, such as "add a dark mode to the settings page", an agent writes the code across many files while the programmer does something else, and then reviews the result.
- **Review and document.** AI can comment on a change before a colleague reviews it, and draft commit messages and documentation.

The common thread is that **the programmer stays responsible**. In most companies every change, whoever or whatever wrote it, is read and tested by a person before it goes into use. The work is shifting from typing every line to describing clearly what is needed, and then reviewing and testing what comes back. Both of these need exactly the skills this course teaches.

You may hear the term _vibe coding_: building software by giving instructions to an AI without reading the code it produces. It can be fun for a quick experiment or a throwaway prototype. For anything that real people depend on, it is risky, because nobody knows what the code actually does.

## Tokens: what AI tools count

AI models don't read text letter by letter or word by word. They split it into _tokens_: short pieces of text, often a whole word or a part of one. As a rule of thumb, one token is about four characters, or three quarters of an English word. Code usually needs more tokens than ordinary text, because every bracket, symbol and indentation counts.

Tokens matter for three reasons.

**1. The context window.** A model can only take in a limited number of tokens at a time. This limit, the _context window_, has to hold everything: the instructions the tool gives the model, your whole conversation so far, any files you have added, and the answer. Modern models have room for hundreds of thousands of tokens, but long sessions still fill up. When that happens, the tool has to drop or summarise older parts, and the answers usually get worse.

**2. Cost.** AI companies charge by the token, usually as a price per million tokens. The tokens you send (input) and the tokens the model writes (output) are counted separately, and output usually costs several times more. Bigger and smarter models cost more per token than smaller, faster ones.

**3. Limits.** With a subscription, or a free account, you don't see a price for every question. Instead, you have a usage limit: after a certain amount of use, the tool tells you to wait a few hours or to upgrade. A company that gives its programmers AI tools pays for every token they use.

## Burning tokens

Using up tokens quickly is often called _burning tokens_. It happens more easily than you might think:

- **Long conversations.** The model doesn't remember your chat between messages. Each time you send a message, the tool sends the whole conversation so far again, so every new message costs more than the previous one. Many tools _cache_ the repeated part to make it cheaper, but it still fills up the context window.
- **Pasting too much.** A whole file or a thousand-line error log uses far more tokens than the ten lines that matter.
- **Agents working on their own.** An agent may read dozens of files, run the tests, fail, read more files and try again. One task can easily use hundreds of thousands of tokens, and an agent going round in circles keeps burning them until someone stops it.
- **Thinking models.** Some models "think" step by step before they answer. The thinking makes the answers better on hard problems, but it is made of tokens too.

This program estimates how much text a model reads during a long chat. You don't need to understand the code yet: by the end of Part 1 you'll be able to write programs like this yourself. Press **Try it** and change the numbers.

```python
words_per_message = 300   # your question and the answer, together
messages = 40             # messages in one long chat
tokens_per_word = 4 / 3   # one token is about 3/4 of a word

# Every message re-sends the whole chat so far: message 1 sends 300 words,
# message 2 sends 600, ... and message 40 sends 12,000.
total_words = words_per_message * messages * (messages + 1) / 2
total_tokens = int(total_words * tokens_per_word)

price_per_million = 3.0   # an example price for input tokens, in dollars
cost = total_tokens / 1_000_000 * price_per_million

print(f"Words in the chat: {words_per_message * messages}")
print(f"Tokens the model read: {total_tokens}")
print(f"Cost at the example price: {cost} dollars")
```

<sample-output>

Words in the chat: 12000
Tokens the model read: 328000
Cost at the example price: 0.984 dollars

</sample-output>

The chat itself was 12,000 words, but because the conversation was re-sent with every message, the model read about 328,000 tokens. A cost of one dollar sounds small, but a team of programmers running agents all day can use millions of tokens every hour.

Every token is also processed by powerful computers in a data centre, which use electricity and cooling water. Saving tokens saves money, waiting time and energy.

<text-box variant='hint' name='How to use fewer tokens'>

- **Start a new chat for a new topic**, instead of continuing one very long conversation.
- **Paste only what matters:** the error message and the few lines it points to, not the whole program.
- **Be specific.** A clear question gets a good answer the first time, instead of after five follow-ups.
- **Use a smaller, faster model** for simple questions, and save the most powerful one for hard problems.
- **Watch your agents.** If an agent keeps trying the same thing, stop it and give it better instructions.

</text-box>

## How to use AI in this course

AI tools are allowed in this course, as long as they help you learn instead of doing the learning for you. A useful rule: **use AI as a tutor, not as a ghostwriter.**

Good uses:

- **Explaining an error.** Paste the error message and the line it points to, and ask what it means.
- **Explaining code.** Ask "Explain this line by line" about an example you don't understand.
- **More practice.** Ask for a similar but easier exercise on the same topic.
- **Checking your understanding.** Explain a concept in your own words and ask the AI whether you got it right.

Not useful:

- **Pasting a practice task and copying the answer.** You get the points, but not the skill. The exam and real projects will show the difference.
- **Accepting code you can't read.** If you can't explain what each line does, you can't know whether the code is correct.

<text-box variant='hint' name='A good habit: predict, then run'>

Before you run any code, from this course or from an AI, try to predict what it will print. Then run it. If the result surprises you, you have found exactly the thing you need to learn next.

</text-box>

## Asking good questions

AI tools give much better answers when the question is specific. Compare these two prompts:

<sample-output>

my code doesnt work

</sample-output>

<sample-output>

I'm learning Python. This program should print the sum of two numbers the user types, but for 2 and 3 it prints 23 instead of 5. Here is my code: (code). Please explain what is wrong, but don't give me the fixed code yet.

</sample-output>

The second prompt says what you expected, what happened instead, shows the code, and asks the AI to explain rather than just fix. You'll learn why `2` and `3` can turn into `23` later in this part.

## Know the limits

- **AI makes mistakes, confidently.** It can invent functions that don't exist, misunderstand the task or give code that only works for one example. Always run and test the code.
- **AI doesn't know your situation.** It doesn't know which topics you have covered yet, so its solutions may use things you haven't learnt. Tell it what you know, for example "I only know `print`, `input`, variables and `if`".
- **Don't share private data.** Never paste passwords, access keys or other people's personal information into an AI tool.
- **Follow the rules of each assignment.** Some assignments and exams may not allow AI tools at all. When in doubt, ask your teacher.

<text-box variant='hint' name='Try it yourself'>

Open any AI chat assistant and ask it: "Explain in two sentences what the Python `print` command does." Then continue to the next sections and compare its answer with what you learn.

</text-box>
