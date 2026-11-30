/**
 * Free everyday-English speaking lessons for migrants (docs/seo.md), rendered by
 * app/(marketing)/free-english-classes. Anyone can read, print and run them in a
 * class, with a tutor or with a friend; no account needed.
 *
 * Framework-free typed data. Writing rules: Australian English, plain words a
 * learner can follow, no invented numbers, prices or rules, nothing that reads as
 * medical, legal or tenancy advice, "course", never "module" (english-lessons.test.ts).
 */

export const ENGLISH_CLASSES_PATH = "/free-english-classes";

export type EnglishLevel = "Beginner" | "Pre-intermediate" | "Intermediate";

export type EnglishLesson = {
  slug: string;
  /** On-page h1. */
  title: string;
  /** <title> before the " | XINGO" suffix; the full title must stay ≤ 60 characters. */
  metaTitle: string;
  /** Meta description, 110–160 characters. */
  description: string;
  /** One sentence for lesson cards. */
  excerpt: string;
  level: EnglishLevel;
  /** Suggested class time, in minutes. */
  minutes: number;
  keywords: string[];
  /** "By the end you can …" goals. */
  goals: string[];
  /** Questions to talk about before the lesson. */
  warmUp: string[];
  phrases: Array<{ phrase: string; use: string }>;
  words: Array<{ word: string; meaning: string }>;
  dialogue: { title: string; lines: Array<{ speaker: string; text: string }> };
  /** Two role-play cards, one per partner. */
  rolePlay: { setting: string; a: { role: string; tasks: string[] }; b: { role: string; tasks: string[] } };
  /** Open questions to answer out loud, alone or in pairs. */
  speaking: string[];
  /** A short note about how this usually works in Australia. */
  tip: { title: string; text: string };
};

export const englishLessons: EnglishLesson[] = [
  {
    slug: "introduce-yourself",
    title: "Introduce yourself and make small talk",
    metaTitle: "Introduce Yourself in English: Free Lesson",
    description:
      "Free English speaking lesson for migrants: introduce yourself, say where you're from and keep a friendly chat going, with phrases, a dialogue and role-plays.",
    excerpt: "Say hello, talk about where you're from and what you do, and keep a friendly chat going.",
    level: "Beginner",
    minutes: 20,
    keywords: ["introduce yourself in english", "small talk english australia", "english conversation for beginners"],
    goals: [
      "Say your name, where you're from and how long you've lived here",
      "Ask someone simple questions about themselves",
      "Keep a short, friendly chat going and end it politely",
    ],
    warmUp: [
      "Where do you meet new people in your week?",
      "What do people in your country usually ask when they first meet?",
    ],
    phrases: [
      { phrase: "Hi, I'm … Nice to meet you.", use: "Meeting someone for the first time" },
      { phrase: "I'm from … I moved here … ago.", use: "Saying where you're from" },
      { phrase: "What do you do?", use: "Asking about someone's work or study" },
      { phrase: "How long have you lived around here?", use: "Asking about their neighbourhood" },
      { phrase: "Sorry, could you say that again?", use: "When you didn't catch something" },
      { phrase: "It was great to chat. See you soon!", use: "Ending the chat politely" },
    ],
    words: [
      { word: "neighbour", meaning: "a person who lives near you" },
      { word: "suburb", meaning: "the area of a city where you live" },
      { word: "mate", meaning: "friend (informal, very common in Australia)" },
      { word: "arvo", meaning: "afternoon (informal)" },
    ],
    dialogue: {
      title: "Meeting a neighbour",
      lines: [
        { speaker: "Kate", text: "Hi! I think you've just moved in next door. I'm Kate." },
        { speaker: "Amir", text: "Hi Kate, I'm Amir. Nice to meet you. Yes, we moved in last week." },
        { speaker: "Kate", text: "Welcome to the street! Where are you from?" },
        { speaker: "Amir", text: "I'm from Afghanistan. We've been in Australia for about a year." },
        { speaker: "Kate", text: "Oh, lovely. What do you do?" },
        { speaker: "Amir", text: "I'm a mechanic. I'm looking for work at the moment. And you?" },
        { speaker: "Kate", text: "I'm a nurse at the local hospital. If you need anything, just knock." },
        { speaker: "Amir", text: "Thank you, that's very kind. It was great to chat." },
      ],
    },
    rolePlay: {
      setting: "Two people meet for the first time at a community barbecue.",
      a: {
        role: "You're new to the suburb.",
        tasks: ["Say hello and your name", "Say where you're from and when you arrived", "Ask one question about the suburb", "End the chat politely"],
      },
      b: {
        role: "You've lived in the suburb for years.",
        tasks: ["Welcome the new person", "Ask what they do", "Suggest one good place nearby (a park, shop or library)", "Say goodbye"],
      },
    },
    speaking: [
      "Tell me about yourself in three or four sentences.",
      "What do you like about the area where you live?",
      "What was the hardest thing about your first month in Australia?",
    ],
    tip: {
      title: "Small talk in Australia",
      text: "Australians often start with easy topics: the weather, the weekend, sport or the local area. People usually use first names, even with a manager or a doctor's receptionist. \"How are you going?\" just means \"How are you?\" Reply \"Good, thanks. You?\"",
    },
  },
  {
    slug: "doctor-appointment",
    title: "English for the doctor: booking and talking to a GP",
    metaTitle: "English for the Doctor: Free GP Lesson",
    description:
      "Free English lesson for migrants: book a GP appointment, describe your symptoms and check you understand the doctor, with useful phrases and a dialogue.",
    excerpt: "Book an appointment, describe how you feel and check you understand what the doctor says.",
    level: "Beginner",
    minutes: 25,
    keywords: ["english for the doctor", "describe symptoms in english", "book a gp appointment english"],
    goals: [
      "Book an appointment at a medical centre",
      "Describe where it hurts and for how long",
      "Ask the doctor to explain or repeat something",
    ],
    warmUp: ["When did you last see a doctor? How did you book?", "What's hard about talking to a doctor in English?"],
    phrases: [
      { phrase: "I'd like to make an appointment, please.", use: "Booking on the phone or at reception" },
      { phrase: "Is there anything available today?", use: "Asking for the earliest time" },
      { phrase: "I've had a … for three days.", use: "Saying how long you've been sick" },
      { phrase: "It hurts here, when I …", use: "Showing where and when it hurts" },
      { phrase: "Could you explain that more simply, please?", use: "When the doctor uses hard words" },
      { phrase: "How often should I take it?", use: "Checking medicine instructions" },
      { phrase: "Can I have an interpreter, please?", use: "When you need help in your language" },
    ],
    words: [
      { word: "GP", meaning: "general practitioner, your family doctor" },
      { word: "symptom", meaning: "a sign you're sick, like a cough or fever" },
      { word: "prescription", meaning: "a paper or e-script from the doctor for medicine" },
      { word: "referral", meaning: "a letter so you can see a specialist" },
      { word: "Medicare card", meaning: "the card many people show at the doctor" },
    ],
    dialogue: {
      title: "At the GP",
      lines: [
        { speaker: "Doctor", text: "Hi, come in. What brings you in today?" },
        { speaker: "Mei", text: "I've had a sore throat and a cough for four days." },
        { speaker: "Doctor", text: "Any fever?" },
        { speaker: "Mei", text: "Yes, a little, at night. And it hurts when I swallow." },
        { speaker: "Doctor", text: "OK. I'll have a look. It looks like a virus, so antibiotics won't help. Rest and drink plenty of water." },
        { speaker: "Mei", text: "Sorry, could you explain what a virus is, please?" },
        { speaker: "Doctor", text: "Of course. It's a kind of infection that usually gets better on its own in a week or so." },
        { speaker: "Mei", text: "OK. When should I come back?" },
        { speaker: "Doctor", text: "If it's not better in a week, or if you feel worse, book another appointment." },
      ],
    },
    rolePlay: {
      setting: "A patient visits a GP. Choose a symptom: a headache, a sore back or a rash.",
      a: {
        role: "You're the patient.",
        tasks: ["Say what's wrong and how long you've had it", "Show where it hurts", "Ask one question about what to do", "Check when to come back"],
      },
      b: {
        role: "You're the doctor.",
        tasks: ["Ask what brings them in", "Ask two questions about the symptom", "Give simple advice", "Tell them when to come back"],
      },
    },
    speaking: [
      "Describe the last time you were sick. What happened?",
      "How is seeing a doctor here different from in your country?",
      "What would you say if you didn't understand the doctor?",
    ],
    tip: {
      title: "Use a free interpreter",
      text: "When it really matters, you don't have to manage in English. Many health services can book a free interpreter for you, so ask when you book. In an emergency, call 000.",
    },
  },
  {
    slug: "shopping-and-returns",
    title: "Shopping English: prices, sizes and returns",
    metaTitle: "Shopping English: Free Lesson on Returns",
    description:
      "Free English lesson for migrants: ask for prices and sizes, pay at the checkout and return something that doesn't work, with phrases and role-plays.",
    excerpt: "Ask for help in a shop, pay at the checkout and return something that's broken or the wrong size.",
    level: "Beginner",
    minutes: 20,
    keywords: ["shopping english", "english for returning an item", "english at the supermarket"],
    goals: ["Ask where something is and how much it costs", "Ask for a different size or colour", "Explain a problem and ask for a refund or exchange"],
    warmUp: ["Where do you usually shop?", "Have you ever had to return something? What happened?"],
    phrases: [
      { phrase: "Excuse me, where can I find …?", use: "Asking for help in a shop" },
      { phrase: "How much is this?", use: "Asking the price" },
      { phrase: "Do you have this in a bigger size?", use: "Asking for another size or colour" },
      { phrase: "Can I pay by card?", use: "At the checkout" },
      { phrase: "I bought this last week, but it doesn't work.", use: "Explaining a problem" },
      { phrase: "Could I get a refund or swap it, please?", use: "Asking for your money back or an exchange" },
    ],
    words: [
      { word: "receipt", meaning: "the paper or email that shows what you paid" },
      { word: "refund", meaning: "getting your money back" },
      { word: "exchange", meaning: "swapping an item for another one" },
      { word: "on special", meaning: "cheaper than usual for a short time" },
      { word: "checkout", meaning: "where you pay" },
    ],
    dialogue: {
      title: "Returning a kettle",
      lines: [
        { speaker: "Staff", text: "Hi there, how can I help?" },
        { speaker: "Joseph", text: "Hi. I bought this kettle on Saturday, but it doesn't turn on." },
        { speaker: "Staff", text: "Oh, sorry about that. Do you have the receipt?" },
        { speaker: "Joseph", text: "Yes, here it is." },
        { speaker: "Staff", text: "Thanks. Would you like a refund or a new one?" },
        { speaker: "Joseph", text: "A new one, please." },
        { speaker: "Staff", text: "No worries. I'll grab one from the back. Let's test it before you go." },
        { speaker: "Joseph", text: "Great, thank you." },
      ],
    },
    rolePlay: {
      setting: "A customer returns a jacket to a clothes shop.",
      a: {
        role: "You're the customer. The jacket is too small, and the zip is broken.",
        tasks: ["Greet the staff member", "Explain both problems", "Ask for a bigger size", "If there isn't one, ask for a refund"],
      },
      b: {
        role: "You work in the shop.",
        tasks: ["Ask how you can help", "Ask for the receipt", "Say the bigger size is sold out", "Offer a refund or another jacket"],
      },
    },
    speaking: ["Describe something you bought recently. Are you happy with it?", "What do you do if a shop won't help you?", "Is shopping here cheaper or more expensive than in your country?"],
    tip: {
      title: "Keep your receipt",
      text: "Shops usually ask for a receipt or other proof of purchase before a refund or exchange. If something is faulty, explain the problem calmly and ask what they can do. Consumer Affairs or Fair Trading in your state has more information.",
    },
  },
  {
    slug: "renting-a-home",
    title: "Renting a home: inspections and repairs in English",
    metaTitle: "Renting English: Inspections and Repairs",
    description:
      "Free English lesson for migrants renting in Australia: ask questions at an inspection and report a repair to your agent, with phrases and role-plays.",
    excerpt: "Ask the right questions at an inspection and report a repair clearly to your agent or landlord.",
    level: "Pre-intermediate",
    minutes: 30,
    keywords: ["english for renting", "rental inspection questions", "report a repair to real estate agent"],
    goals: ["Ask useful questions when you look at a rental", "Describe a problem in your home clearly", "Ask when something will be fixed"],
    warmUp: ["What's important to you in a home?", "Have you ever had something break at home? Who fixed it?"],
    phrases: [
      { phrase: "How much is the rent per week?", use: "Asking about the rent" },
      { phrase: "When is it available from?", use: "Asking about the move-in date" },
      { phrase: "Are pets allowed?", use: "Asking about rules" },
      { phrase: "I'm calling to report a problem with …", use: "Starting a repair request" },
      { phrase: "It started on … and it's getting worse.", use: "Saying when it began" },
      { phrase: "When can someone come to fix it?", use: "Asking for a time" },
      { phrase: "Could you confirm that by email, please?", use: "Getting it in writing" },
    ],
    words: [
      { word: "lease", meaning: "the rental agreement you sign" },
      { word: "bond", meaning: "money you pay at the start, kept safe until you move out" },
      { word: "property manager", meaning: "the person at the real estate agency who looks after the home" },
      { word: "condition report", meaning: "a form that records the state of the home when you move in" },
      { word: "leaking", meaning: "water coming out where it shouldn't" },
    ],
    dialogue: {
      title: "Reporting a leak",
      lines: [
        { speaker: "Agent", text: "Good morning, Harbour Real Estate, this is Sam." },
        { speaker: "Fatima", text: "Hi Sam, I'm Fatima from 12 Rose Street. I'm calling to report a problem with the kitchen tap." },
        { speaker: "Agent", text: "Sure. What's happening?" },
        { speaker: "Fatima", text: "It's leaking under the sink. It started on Monday and it's getting worse." },
        { speaker: "Agent", text: "Thanks for letting us know. I'll ask the plumber to call you." },
        { speaker: "Fatima", text: "When can someone come to fix it?" },
        { speaker: "Agent", text: "Probably Thursday or Friday. They'll ring you first." },
        { speaker: "Fatima", text: "OK. Could you confirm that by email, please?" },
        { speaker: "Agent", text: "Of course. I'll send it through this morning." },
      ],
    },
    rolePlay: {
      setting: "A tenant calls the property manager about a broken heater in winter.",
      a: {
        role: "You're the tenant.",
        tasks: ["Say who you are and your address", "Describe the problem and when it started", "Ask when it will be fixed", "Ask them to confirm by email"],
      },
      b: {
        role: "You're the property manager.",
        tasks: ["Answer the phone", "Ask two questions about the problem", "Say when a technician can come", "Agree to send an email"],
      },
    },
    speaking: ["Describe your home. What do you like about it?", "What would you check before you sign a lease?", "Tell a partner about a problem you had at home and how you solved it."],
    tip: {
      title: "Put it in writing",
      text: "After a phone call about a repair, a short email to your agent keeps a record. Each state has a tenancy service or tenants' advice line with free information about renting.",
    },
  },
  {
    slug: "phone-calls",
    title: "Making phone calls in English: enquiries and appointments",
    metaTitle: "Phone Calls in English: Free Practice Lesson",
    description:
      "Free English lesson for migrants: make and change appointments, spell your name, leave a message and handle a busy phone line, with phrases and role-plays.",
    excerpt: "Phone calls are hard without faces. Practise spelling your name, changing a time and leaving a message.",
    level: "Pre-intermediate",
    minutes: 25,
    keywords: ["phone calls in english", "english phone conversation practice", "leave a voicemail in english"],
    goals: ["Start a call and say why you're calling", "Spell your name and give your number clearly", "Change an appointment and leave a message"],
    warmUp: ["Who do you call in English? Who do you avoid calling?", "Why are phone calls harder than talking face to face?"],
    phrases: [
      { phrase: "Hi, I'm calling about …", use: "Saying why you're calling" },
      { phrase: "My name is … That's spelt …", use: "Spelling your name" },
      { phrase: "Could you speak a bit more slowly, please?", use: "When they talk fast" },
      { phrase: "I need to change my appointment on …", use: "Moving a booking" },
      { phrase: "Can I leave a message?", use: "When the person isn't there" },
      { phrase: "Just to check, that's Tuesday at 10?", use: "Repeating details to be sure" },
    ],
    words: [
      { word: "on hold", meaning: "waiting on the phone line" },
      { word: "voicemail", meaning: "a recorded message you leave" },
      { word: "reschedule", meaning: "move to a new time" },
      { word: "reference number", meaning: "a number they give you for your case" },
    ],
    dialogue: {
      title: "Changing an appointment",
      lines: [
        { speaker: "Receptionist", text: "Good afternoon, Northside Dental." },
        { speaker: "Luis", text: "Hi, I'm calling about my appointment on Wednesday. I need to change it." },
        { speaker: "Receptionist", text: "No problem. What's your name?" },
        { speaker: "Luis", text: "Luis Moreno. That's L-U-I-S, Moreno, M-O-R-E-N-O." },
        { speaker: "Receptionist", text: "Thanks, Luis. I can do Friday at 9:30 or Monday at 2." },
        { speaker: "Luis", text: "Sorry, could you speak a bit more slowly, please?" },
        { speaker: "Receptionist", text: "Sure. Friday at nine thirty, or Monday at two." },
        { speaker: "Luis", text: "Friday, please. Just to check, that's Friday at nine thirty?" },
        { speaker: "Receptionist", text: "That's right. See you then." },
      ],
    },
    rolePlay: {
      setting: "Sit back to back so you can't see each other, like a real phone call.",
      a: {
        role: "You're calling your child's swimming school to cancel Saturday's lesson.",
        tasks: ["Say why you're calling", "Spell your family name", "Ask if you can have a make-up lesson", "Repeat the new time to check"],
      },
      b: {
        role: "You work at the swimming school.",
        tasks: ["Answer the phone with the school's name", "Ask for the child's name and spelling", "Offer two times for a make-up lesson", "Confirm the time"],
      },
    },
    speaking: ["Practise spelling your full name and your street out loud.", "Leave a 20-second voicemail asking someone to call you back.", "What helps you understand people on the phone?"],
    tip: {
      title: "Write it down before you call",
      text: "Write your name, number, reason for calling and one or two questions before you dial. Many services also let you book or change appointments online or by text, which can be easier while you build confidence.",
    },
  },
  {
    slug: "job-interview",
    title: "Job interview English: answer common questions",
    metaTitle: "Job Interview English: Free Practice Lesson",
    description:
      "Free English job interview lesson for migrants: talk about your experience, answer common questions and ask your own, with example answers and role-play cards.",
    excerpt: "Talk about your experience, answer common interview questions and ask good questions at the end.",
    level: "Intermediate",
    minutes: 35,
    keywords: ["job interview english", "english interview questions and answers", "job interview practice for migrants"],
    goals: ["Talk about your work experience in a clear order", "Answer common interview questions with an example", "Ask the interviewer questions at the end"],
    warmUp: ["What job would you like in Australia?", "What do you think employers here look for?"],
    phrases: [
      { phrase: "I have … years of experience in …", use: "Talking about your background" },
      { phrase: "In my last job, I was responsible for …", use: "Describing your duties" },
      { phrase: "For example, one time …", use: "Giving a real example" },
      { phrase: "I'm good at … because …", use: "Talking about your strengths" },
      { phrase: "I'm still improving my … , so I …", use: "Talking about a weakness honestly" },
      { phrase: "What does a typical day look like in this role?", use: "Asking your own question" },
    ],
    words: [
      { word: "role", meaning: "the job and what you do in it" },
      { word: "team player", meaning: "someone who works well with others" },
      { word: "roster", meaning: "the timetable of who works which shifts" },
      { word: "reference", meaning: "a person who can tell an employer about your work" },
      { word: "local experience", meaning: "work experience in Australia" },
    ],
    dialogue: {
      title: "Tell me about a challenge",
      lines: [
        { speaker: "Interviewer", text: "Can you tell me about a time you had a problem at work?" },
        { speaker: "Priya", text: "Sure. In my last job I worked in a busy warehouse. One day, an order was sent to the wrong customer." },
        { speaker: "Interviewer", text: "What did you do?" },
        { speaker: "Priya", text: "I called the customer to apologise, then I worked with the driver to collect it and send the right order the same day." },
        { speaker: "Interviewer", text: "And what happened in the end?" },
        { speaker: "Priya", text: "The customer was happy, and I suggested a second check before orders left. My manager added it to our process." },
        { speaker: "Interviewer", text: "Great example. Do you have any questions for us?" },
        { speaker: "Priya", text: "Yes. What does a typical day look like in this role?" },
      ],
    },
    rolePlay: {
      setting: "An interview for a job the learner would like, such as a cafe, warehouse, aged care or office role.",
      a: {
        role: "You're the job seeker.",
        tasks: ["Say hello and thank them for their time", "Describe your experience in two or three sentences", "Answer each question with an example", "Ask one question at the end"],
      },
      b: {
        role: "You're the interviewer.",
        tasks: ["Ask: \"Tell me about yourself.\"", "Ask: \"Why do you want this job?\"", "Ask about a time they solved a problem", "Ask if they have any questions"],
      },
    },
    speaking: ["Tell me about yourself in one minute.", "Why do you want to work in this industry?", "Describe a time you worked well in a team.", "What are you most proud of in your work?"],
    tip: {
      title: "Situation, action, result",
      text: "Many interviewers ask for examples. A simple order helps: what the situation was, what you did, and what happened in the end. It's fine to pause and think before you answer.",
    },
  },
  {
    slug: "first-day-at-work",
    title: "Your first day at work: instructions and smoko chat",
    metaTitle: "English for Work: Your First Day on the Job",
    description:
      "Free English lesson for your first job in Australia: understand instructions, ask for help, call in sick and chat at the break, with Aussie workplace words.",
    excerpt: "Understand instructions, ask for help without stress, call in sick and chat with workmates at the break.",
    level: "Pre-intermediate",
    minutes: 25,
    keywords: ["english for work", "workplace english australia", "australian slang at work"],
    goals: ["Ask for help and check instructions", "Tell your supervisor if you're sick or running late", "Chat with workmates at the break"],
    warmUp: ["What was your first job? How did you feel on the first day?", "What do you find hard about understanding people at work?"],
    phrases: [
      { phrase: "Sorry, can you show me how to do that?", use: "Asking for help" },
      { phrase: "So first I …, then I …, is that right?", use: "Checking instructions" },
      { phrase: "Where should I put this?", use: "Asking where things go" },
      { phrase: "I'm sorry, I'm not well today and can't come in.", use: "Calling in sick" },
      { phrase: "I'm running about 15 minutes late.", use: "Saying you're late" },
      { phrase: "Got any plans for the weekend?", use: "Easy chat at the break" },
    ],
    words: [
      { word: "smoko", meaning: "a short break at work (informal)" },
      { word: "shift", meaning: "the hours you work on one day" },
      { word: "supervisor", meaning: "the person who checks your work" },
      { word: "no worries", meaning: "it's OK / you're welcome" },
      { word: "heaps", meaning: "a lot (informal)" },
    ],
    dialogue: {
      title: "Checking instructions",
      lines: [
        { speaker: "Supervisor", text: "Righto, so stack the boxes on the left, labels facing out, and scan each one before it goes on the pallet." },
        { speaker: "Tran", text: "Sorry, can you say that again a bit slower?" },
        { speaker: "Supervisor", text: "No worries. Boxes on the left. Labels facing out. Scan each box first." },
        { speaker: "Tran", text: "So first I scan the box, then I stack it with the label facing out. Is that right?" },
        { speaker: "Supervisor", text: "Spot on. Smoko's at ten. Come and grab a cuppa with us." },
        { speaker: "Tran", text: "Thanks, I will." },
      ],
    },
    rolePlay: {
      setting: "A new worker and a supervisor on the first morning of a job.",
      a: {
        role: "You're the new worker.",
        tasks: ["Say hello and your name", "Ask what your first task is", "Repeat the instructions to check", "At the break, ask your workmate one question"],
      },
      b: {
        role: "You're the supervisor.",
        tasks: ["Welcome them", "Give a task with three steps", "Correct one step if they get it wrong", "Invite them to the break"],
      },
    },
    speaking: ["Describe a job you've done. What was a normal day like?", "Practise calling in sick to your supervisor.", "What Australian words have you heard at work that surprised you?"],
    tip: {
      title: "Asking is normal",
      text: "In many Australian workplaces, asking a question or checking instructions is seen as careful, not weak. Repeating the steps back is a simple way to make sure you've got it right.",
    },
  },
  {
    slug: "talk-to-your-childs-teacher",
    title: "Talking to your child's teacher in English",
    metaTitle: "Talk to Your Child's Teacher in English",
    description:
      "Free English lesson for migrant parents: ask your child's teacher how they're going, explain an absence and book a meeting, with phrases and role-plays.",
    excerpt: "Ask how your child is going, explain an absence and book a parent-teacher meeting.",
    level: "Pre-intermediate",
    minutes: 25,
    keywords: ["english for parents", "parent teacher interview english", "talk to teacher in english"],
    goals: ["Ask how your child is going at school", "Explain an absence or a problem", "Book a meeting with the teacher"],
    warmUp: ["How do you hear from your child's school?", "What would you like to ask the teacher?"],
    phrases: [
      { phrase: "How is … going in class?", use: "Asking about progress" },
      { phrase: "… was away yesterday because …", use: "Explaining an absence" },
      { phrase: "I'm a bit worried about …", use: "Raising a concern politely" },
      { phrase: "What can we do at home to help?", use: "Asking for ideas" },
      { phrase: "Could we make a time to talk?", use: "Booking a meeting" },
      { phrase: "Can I have an interpreter for the meeting?", use: "Asking for language help" },
    ],
    words: [
      { word: "parent-teacher interview", meaning: "a short meeting about your child's progress" },
      { word: "report", meaning: "a written summary of how your child is doing" },
      { word: "excursion", meaning: "a school trip" },
      { word: "permission note", meaning: "a form you sign so your child can do an activity" },
      { word: "front office", meaning: "the school reception" },
    ],
    dialogue: {
      title: "At pick-up time",
      lines: [
        { speaker: "Parent", text: "Hi Ms Lee, I'm Sara's mum. Do you have a minute?" },
        { speaker: "Teacher", text: "Of course. How can I help?" },
        { speaker: "Parent", text: "Sara says she finds reading hard. I'm a bit worried about it." },
        { speaker: "Teacher", text: "Thanks for telling me. She's trying hard, and she's getting better with short books." },
        { speaker: "Parent", text: "What can we do at home to help?" },
        { speaker: "Teacher", text: "Reading together for ten minutes a night is great, in English or in your home language." },
        { speaker: "Parent", text: "That's helpful. Could we make a time to talk more next week?" },
        { speaker: "Teacher", text: "Sure, I'll send you a note with some times." },
      ],
    },
    rolePlay: {
      setting: "A parent meets their child's teacher at a parent-teacher interview.",
      a: {
        role: "You're the parent.",
        tasks: ["Introduce yourself and your child", "Ask how your child is going", "Share one worry", "Ask what you can do at home"],
      },
      b: {
        role: "You're the teacher.",
        tasks: ["Welcome the parent", "Say one good thing about the child", "Give one thing to work on", "Suggest one idea for home"],
      },
    },
    speaking: ["How is school here different from school in your country?", "What does your child enjoy at school?", "Practise explaining that your child will be away next Monday."],
    tip: {
      title: "Schools want to hear from you",
      text: "Teachers in Australia usually welcome questions from parents. If English is hard, ask the front office whether an interpreter can join the meeting.",
    },
  },
];

export function getEnglishLesson(slug: string) {
  return englishLessons.find((lesson) => lesson.slug === slug) ?? null;
}

export function englishLessonPath(slug: string) {
  return `${ENGLISH_CLASSES_PATH}/${slug}`;
}

/** The next lesson in the list (wraps around), for "Next lesson" links. */
export function nextEnglishLesson(slug: string) {
  const index = englishLessons.findIndex((lesson) => lesson.slug === slug);
  return englishLessons[(index + 1) % englishLessons.length];
}
