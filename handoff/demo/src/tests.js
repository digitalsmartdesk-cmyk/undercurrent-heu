const TESTS = [
  {
    num: 1, title: 'The Part You Rarely Discuss', hint: 'Where to begin.', price: 99,
    introP1: "This is about your inner relationship to this part of yourself — not about acts, bodies or technique, and there is nothing explicit anywhere in it. This first test looks at the whole: how at ease you are here, what you learned early, how much silence surrounds it, and who you can be honest with. It stands complete on its own.",
    introP2: "Four sample questions in this demo, four options each. Choose whichever sits closest to true, even when none is exact. Nothing here is scored, and nothing you choose is judged. For adults only.",
    quietLine: "Ease or unease is one layer. What you want, underneath it, is the next room.",
    questions: [
      { num: 1, text: 'How easily you speak about this part of yourself, even in your own mind, is closest to:', options: [
        { label: 'a', text: 'Quite Openly', implication: 'You meet this part of yourself without much resistance.' },
        { label: 'b', text: 'With Some Hesitation', implication: 'You approach it carefully, and that carefulness is old.' },
        { label: 'c', text: 'Only in Private', implication: 'This lives quietly, spoken of nowhere but inside you.' },
        { label: 'd', text: 'I Avoid the Subject', implication: 'You keep a wide distance from it, even alone.' }
      ]},
      { num: 2, text: 'When this subject comes up around others, what happens for you is closest to:', options: [
        { label: 'a', text: 'I Feel Comfortable', implication: 'Ease travels with you into the room.' },
        { label: 'b', text: 'I Change the Subject', implication: 'You redirect, gently or otherwise.' },
        { label: 'c', text: 'I Go Quiet', implication: 'A stillness comes over you.' },
        { label: 'd', text: 'I Feel a Flash of Shame', implication: 'Something in you flinches.' }
      ]},
      { num: 3, text: 'Where your ease or unease with this part of yourself mostly came from is closest to:', options: [
        { label: 'a', text: 'How I Was Raised', implication: 'An early voice still speaks here.' },
        { label: 'b', text: 'Something That Happened', implication: 'An experience left its mark.' },
        { label: 'c', text: 'Comparing Myself to Others', implication: 'A measuring crept in early.' },
        { label: 'd', text: "I'm Not Sure", implication: 'The source stays unclear.' }
      ]},
      { num: 4, text: 'How much room you give this part of yourself in an ordinary week is closest to:', options: [
        { label: 'a', text: 'A Fair Amount of Room', implication: 'It has its place among the rest of you.' },
        { label: 'b', text: 'Very Little Room', implication: "It's tucked away, mostly." },
        { label: 'c', text: 'It Comes Up Uninvited', implication: 'It arrives whether you make room or not.' },
        { label: 'd', text: "I Haven't Thought About It", implication: 'The question itself is new.' }
      ]}
    ]
  },
  {
    num: 2, title: 'The Shape of Wanting', hint: 'The inner shape of wanting.', price: 99,
    introP1: "This test stays with desire as an inner experience — how present it is, what wakes or quiets it, and how you feel about having it at all. Variation here is ordinary and human.",
    introP2: "Four sample questions in this demo, four options each. Pick what is nearest rather than what is perfect. Nothing is measured, and no answer is treated as the healthy one.",
    quietLine: "Wanting is an inner weather. Closeness is what happens when another person stands in it with you.",
    questions: [
      { num: 1, text: 'Desire, for you, tends to feel more like:', options: [
        { label: 'a', text: 'A Warmth That Builds', implication: 'It gathers slowly.' },
        { label: 'b', text: 'A Sudden Pull', implication: 'It arrives all at once.' },
        { label: 'c', text: 'Something I Rarely Notice', implication: 'It moves quietly, if at all.' },
        { label: 'd', text: 'A Complicated Feeling', implication: 'More than one thing arrives together.' }
      ]},
      { num: 2, text: 'Wanting something and acting on it are, for you:', options: [
        { label: 'a', text: 'Closely Linked', implication: 'One follows the other easily.' },
        { label: 'b', text: 'Often Far Apart', implication: 'The wanting and the doing live separately.' },
        { label: 'c', text: 'Something I Overthink', implication: 'A lot happens in between.' },
        { label: 'd', text: 'Mostly Set Aside', implication: "The wanting doesn't get much say." }
      ]},
      { num: 3, text: 'What wanting is most tangled up with, for you, is closest to:', options: [
        { label: 'a', text: 'A Fear of Being Too Much', implication: 'Wanting feels risky to show.' },
        { label: 'b', text: 'A Fear of Rejection', implication: 'Wanting opens a door to being turned away.' },
        { label: 'c', text: 'Guilt That Arrives Uninvited', implication: 'Wanting comes with a shadow.' },
        { label: 'd', text: 'Very Little Tangle', implication: 'Wanting mostly arrives clean.' }
      ]},
      { num: 4, text: 'When you let yourself want something fully, what follows is closest to:', options: [
        { label: 'a', text: 'Relief', implication: 'The wanting finally has somewhere to go.' },
        { label: 'b', text: 'Anxiety', implication: 'The wanting brings its own worry.' },
        { label: 'c', text: 'Nothing Much', implication: "The letting-go doesn't change much." },
        { label: 'd', text: 'It Rarely Gets That Far', implication: 'The fullness gets interrupted early.' }
      ]}
    ]
  },
  {
    num: 3, title: 'What Closeness Asks', hint: 'What it takes to let someone close.', price: 99,
    introP1: "Closeness asks something of everyone. This test looks at what it asks of you — how much of yourself you let be seen, what you find hardest to ask for, and how well you can say no.",
    introP2: "Four sample questions in this demo, four options each. Take the option closest to true; exactness is not the point. There is no score at the end.",
    quietLine: "Closeness asks something of you. The next room holds what closeness rarely lets you say aloud.",
    questions: [
      { num: 1, text: 'Letting someone see this part of you closely is, for you, closest to:', options: [
        { label: 'a', text: 'Something I Can Do', implication: "Closeness doesn't ask too much." },
        { label: 'b', text: 'Something I Manage With Effort', implication: 'It takes real work to arrive there.' },
        { label: 'c', text: 'Something I Rarely Allow', implication: 'The door mostly stays shut.' },
        { label: 'd', text: 'It Depends Entirely on Who', implication: 'Trust decides everything here.' }
      ]},
      { num: 2, text: 'What closeness most requires of you is closest to:', options: [
        { label: 'a', text: 'Trust Already Built', implication: 'You need the ground to be solid first.' },
        { label: 'b', text: 'A Sense of Safety', implication: "You need to know you won't be hurt." },
        { label: 'c', text: 'Letting Go of Control', implication: 'You need to stop steering for a while.' },
        { label: 'd', text: "Honestly, I'm Not Sure", implication: "The requirement isn't clear to you yet." }
      ]},
      { num: 3, text: 'Being truly seen in this part of yourself feels closest to:', options: [
        { label: 'a', text: 'A Relief', implication: 'Being known here lightens something.' },
        { label: 'b', text: 'A Risk Worth Taking', implication: "It's frightening but you choose it anyway." },
        { label: 'c', text: 'Something I Avoid', implication: 'Being seen here stays too much.' },
        { label: 'd', text: "I Haven't Experienced It", implication: 'The question is untested.' }
      ]},
      { num: 4, text: 'What you most wish someone understood about you here is closest to:', options: [
        { label: 'a', text: 'That I Need Time', implication: "Closeness can't be rushed for you." },
        { label: 'b', text: 'That I Need Reassurance', implication: "You need to hear that it's alright." },
        { label: 'c', text: "That I'm Trying", implication: 'The effort itself deserves to be seen.' },
        { label: 'd', text: "I Don't Know What I'd Ask For", implication: "The wish hasn't taken shape." }
      ]}
    ]
  },
  {
    num: 4, title: 'What Is Never Spoken', hint: 'What has never been said aloud.', price: 99,
    introP1: "This is the most careful test in the whole set. It asks about silence and shame — gently, and without asking for any detail about anything that happened. It includes one question about something you may never have told anyone. Shame is a common travelling companion here and an unreliable witness.",
    introP2: "Answer only what you want to. Four sample questions in this demo, four options each. Nothing is scored. Support is available at any point from the link on this screen.",
    quietLine: "Speaking the unspoken is one kind of ease. What remains is simply making peace with all of it.",
    questions: [
      { num: 1, text: 'The thing about this part of yourself you have never said aloud to anyone is closest to:', options: [
        { label: 'a', text: 'A Preference I Keep Private', implication: 'Some things stay unnamed by choice.' },
        { label: 'b', text: 'A Shame I Have Carried', implication: 'This one lives with weight attached.' },
        { label: 'c', text: "Something I'm Still Making Sense Of", implication: "The words haven't formed yet." },
        { label: 'd', text: 'Nothing I Keep Unspoken', implication: 'You carry no hidden thing here.' }
      ]},
      { num: 2, text: 'What keeps this thing unspoken is closest to:', options: [
        { label: 'a', text: 'Fear of Being Judged', implication: 'Silence feels safer than that risk.' },
        { label: 'b', text: 'Not Having the Words', implication: "There's no ready shape for it yet." },
        { label: 'c', text: 'No One to Say It To', implication: "The right listener hasn't appeared." },
        { label: 'd', text: 'I Choose the Silence', implication: 'It stays private by preference, not fear.' }
      ]},
      { num: 3, text: 'If you did say it aloud, what you imagine happening is closest to:', options: [
        { label: 'a', text: 'Relief, Eventually', implication: 'The weight would ease, in time.' },
        { label: 'b', text: 'Being Met with Rejection', implication: 'The fear says the words would cost you something.' },
        { label: 'c', text: 'Nothing Much', implication: "The imagining doesn't go very far." },
        { label: 'd', text: "I Can't Quite Picture It", implication: "The scene won't form in your mind." }
      ]},
      { num: 4, text: 'Shame around this part of yourself shows up, for you, mostly as:', options: [
        { label: 'a', text: 'A Voice That Criticizes', implication: 'An inner critic runs commentary.' },
        { label: 'b', text: 'A Wish to Disappear', implication: "You'd rather not be looked at here." },
        { label: 'c', text: 'A Story I Tell Myself', implication: 'A narrative repeats, unexamined.' },
        { label: 'd', text: 'It Rarely Shows Up', implication: "Shame doesn't often visit this part of you." }
      ]}
    ]
  },
  {
    num: 5, title: 'At Ease With Yourself', hint: 'Coming to ease with yourself.', price: 99,
    introP1: "The last question is peace. This test looks at self-acceptance, at bringing this part of yourself in rather than sealing it off, and at the relationship you would want with it — and completes the picture.",
    introP2: "Four sample questions in this demo, four options each. Choose the closest fit. Nothing is graded, and no answer is better than another.",
    quietLine: null,
    questions: [
      { num: 1, text: 'Your relationship with this part of yourself, right now, is closest to:', options: [
        { label: 'a', text: 'Fairly at Peace', implication: 'Most days, it sits easily.' },
        { label: 'b', text: 'Still a Work in Progress', implication: "You're getting there, unevenly." },
        { label: 'c', text: 'Mostly Uneasy', implication: 'Ease still feels far off.' },
        { label: 'd', text: "I Haven't Really Looked", implication: 'The question is a new one.' }
      ]},
      { num: 2, text: 'What would help you feel more at ease here is closest to:', options: [
        { label: 'a', text: 'Kinder Self-Talk', implication: 'A gentler inner voice would help.' },
        { label: 'b', text: 'Time and Patience', implication: 'Ease might simply take longer.' },
        { label: 'c', text: 'Someone Who Understands', implication: 'A witness would lighten it.' },
        { label: 'd', text: "Honestly, I'm Not Sure", implication: "The path to ease isn't clear yet." }
      ]},
      { num: 3, text: "What you've come to accept about yourself here, if anything, is closest to:", options: [
        { label: 'a', text: "That I'm Allowed to Want", implication: 'Wanting itself needs no defense.' },
        { label: 'b', text: "That I'm Not Alone in This", implication: 'The feeling is more common than it seems.' },
        { label: 'c', text: "That I'm Still Learning", implication: 'Acceptance is a practice, not a finish line.' },
        { label: 'd', text: "I Haven't Accepted Much Yet", implication: 'The work still feels ahead of you.' }
      ]},
      { num: 4, text: 'If you could offer yourself one sentence of ease about this part of you, it would be closest to:', options: [
        { label: 'a', text: 'You Are Allowed to Feel This', implication: 'Permission, plainly given.' },
        { label: 'b', text: 'This Does Not Define You', implication: 'A boundary drawn around a chapter.' },
        { label: 'c', text: 'You Are Not Behind', implication: 'The timeline was never a race.' },
        { label: 'd', text: "I Wouldn't Know What to Say", implication: "The sentence hasn't found you yet." }
      ]}
    ]
  }
];