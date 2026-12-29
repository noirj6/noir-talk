globalThis.NOIR_EXTRA_FRJA = [
  {
    code: 'fr',
    name: 'French',
    native: 'Français',
    units: [
      {
        id: 'fr-u1',
        title: 'First French Steps',
        goal: 'Greet people and introduce yourself in simple French.',
        desc: 'Everyday greetings, courtesy, and basic introductions.',
        lessons: [
          {
            id: 'fr-u1l1',
            title: 'Hello and Goodbye',
            sub: 'Start and end a friendly conversation.',
            words: [
              ['bonjour', 'hello'],
              ['salut', 'hi'],
              ['au revoir', 'goodbye'],
              ['à bientôt', 'see you soon'],
              ['merci', 'thank you']
            ],
            builds: [
              { es: ['bonjour'], en: 'Hello.' },
              { es: ['au', 'revoir'], en: 'Goodbye.' }
            ]
          },
          {
            id: 'fr-u1l2',
            title: 'Meet and Introduce Yourself',
            sub: 'Say your name and ask someone else’s.',
            words: [
              ['je', 'I'],
              ['tu', 'you'],
              ['m’appelle', 'am called'],
              ['comment', 'how'],
              ['enchanté', 'nice to meet you']
            ],
            builds: [
              { es: ['je', 'm’appelle', 'Léa'], en: 'My name is Léa.' },
              { es: ['comment', 'tu', 't’appelles'], en: 'What is your name?' }
            ]
          },
          {
            id: 'fr-u1l3',
            title: 'Polite Phrases',
            sub: 'Use simple phrases to be kind and helpful.',
            words: [
              ['s’il vous plaît', 'please'],
              ['pardon', 'sorry / excuse me'],
              ['excusez-moi', 'excuse me'],
              ['oui', 'yes'],
              ['non', 'no']
            ],
            builds: [
              { es: ['un', 'café', 's’il', 'vous', 'plaît'], en: 'A coffee, please.' },
              { es: ['pardon', 'monsieur'], en: 'Excuse me, sir.' }
            ]
          },
          {
            id: 'fr-u1l4',
            title: 'How Are You?',
            sub: 'Ask about feelings and answer simply.',
            words: [
              ['ça va', 'how are you / it is going'],
              ['bien', 'well / good'],
              ['très', 'very'],
              ['mal', 'badly / bad'],
              ['fatigué', 'tired']
            ],
            builds: [
              { es: ['ça', 'va'], en: 'How are you?' },
              { es: ['je', 'vais', 'très', 'bien'], en: 'I am doing very well.' }
            ]
          }
        ]
      }
    ]
  },
  {
    code: 'ja',
    name: 'Japanese',
    native: '日本語',
    units: [
      {
        id: 'ja-u1',
        title: 'First Japanese Steps',
        goal: 'Use basic greetings, courtesy, and simple everyday sentences.',
        desc: 'Begin with useful Japanese words and friendly short phrases.',
        lessons: [
          {
            id: 'ja-u1l1',
            title: 'Greetings',
            sub: 'Say hello, good morning, and goodbye.',
            words: [
              ['こんにちは', 'hello / good afternoon'],
              ['おはよう', 'good morning'],
              ['こんばんは', 'good evening'],
              ['さようなら', 'goodbye'],
              ['またね', 'see you']
            ],
            builds: [
              { es: ['こんにちは'], en: 'Hello.' },
              { es: ['またね'], en: 'See you.' }
            ]
          },
          {
            id: 'ja-u1l2',
            title: 'Thank You and Sorry',
            sub: 'Handle small everyday interactions politely.',
            words: [
              ['ありがとう', 'thank you'],
              ['ありがとうございます', 'thank you very much'],
              ['すみません', 'excuse me / sorry'],
              ['ごめんなさい', 'I am sorry'],
              ['どういたしまして', 'you are welcome']
            ],
            builds: [
              { es: ['ありがとう'], en: 'Thank you.' },
              { es: ['すみません'], en: 'Excuse me.' }
            ]
          },
          {
            id: 'ja-u1l3',
            title: 'Simple Introductions',
            sub: 'Say who you are and meet someone new.',
            words: [
              ['わたし', 'I / me'],
              ['なまえ', 'name'],
              ['です', 'am / is / are'],
              ['はじめまして', 'nice to meet you'],
              ['よろしくおねがいします', 'pleased to meet you']
            ],
            builds: [
              { es: ['わたし', 'は', 'アキラ', 'です'], en: 'I am Akira.' },
              { es: ['はじめまして'], en: 'Nice to meet you.' }
            ]
          },
          {
            id: 'ja-u1l4',
            title: 'Useful Basics',
            sub: 'Say yes, no, and ask for something simply.',
            words: [
              ['はい', 'yes'],
              ['いいえ', 'no'],
              ['これ', 'this'],
              ['ください', 'please give me'],
              ['おいしい', 'delicious']
            ],
            builds: [
              { es: ['これ', 'を', 'ください'], en: 'This one, please.' },
              { es: ['おいしい', 'です'], en: 'It is delicious.' }
            ]
          }
        ]
      }
    ]
  }
];
