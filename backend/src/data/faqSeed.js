/**
 * Static FAQ (Catholic Q&A) seed. Source: docs/catholic-qa-apologetics-spec.md.
 */

const TOPICS = [
  { id: 'topic-1', name: 'All Topics', slug: 'all', order: 0 },
  { id: 'topic-2', name: 'The Eucharist', slug: 'the-eucharist', order: 1 },
  { id: 'topic-3', name: 'Mary & Saints', slug: 'mary-saints', order: 2 },
  { id: 'topic-4', name: 'The Papacy', slug: 'the-papacy', order: 3 },
  { id: 'topic-5', name: 'Sacraments', slug: 'sacraments', order: 4 },
];

const QUESTIONS = [
  {
    id: 'q1',
    topicId: 'topic-3',
    question: 'Why do Catholics pray to Saints?',
    answer:
      'We ask the Saints to intercede for us, just as we ask friends on earth to pray for us. They are alive in Christ and part of the "cloud of witnesses" (Hebrews 12:1). The Church does not worship Saints; we honor them and ask their prayers, while worship (latria) is due to God alone. The communion of saints means we remain in fellowship with the faithful in heaven, who can pray for us before the throne of God.',
    order: 1,
    slug: 'why-pray-to-saints',
    scriptureRef: 'Hebrews 12:1',
    scriptureQuote:
      '"Therefore, since we are surrounded by so great a cloud of witnesses, let us rid ourselves of every burden and sin that clings to us and persevere in running the race that lies before us." — Hebrews 12:1',
    catechismRef: 'CCC 956, 2677',
    catechismQuote:
      '"Being more closely united to Christ, those who dwell in heaven fix the whole Church more firmly in holiness… they do not cease to intercede with the Father for us." — CCC 956',
  },
  {
    id: 'q2',
    topicId: 'topic-2',
    question: 'Is the Eucharist truly Jesus?',
    answer:
      'Yes. The Catholic Church teaches that in the Eucharist the bread and wine become the Body and Blood of Christ—his Real Presence—while the appearances of bread and wine remain. This is called transubstantiation. Christ is present whole and entire in each species and in each part of each species. We receive the same Jesus who was born of Mary, died on the Cross, and rose from the dead.',
    order: 1,
    slug: 'eucharist-truly-jesus',
    scriptureRef: 'John 6:53–56; Matthew 26:26–28',
    scriptureQuote:
      '"Amen, amen, I say to you, unless you eat the flesh of the Son of Man and drink his blood, you do not have life within you. Whoever eats my flesh and drinks my blood has eternal life." — John 6:53–54',
    catechismRef: 'CCC 1374, 1376',
    catechismQuote:
      '"In the most blessed sacrament of the Eucharist \'the body and blood, together with the soul and divinity, of our Lord Jesus Christ and, therefore, the whole Christ is truly, really, and substantially contained.\'" — CCC 1374',
  },
  {
    id: 'q3',
    topicId: 'topic-4',
    question: 'Is the Papacy in the Bible?',
    answer:
      'Yes. Jesus gave Simon the new name "Peter" (Rock) and said, "You are Peter, and upon this rock I will build my church" (Matthew 16:18). He gave Peter the keys of the kingdom and the power to bind and loose. After the Resurrection, Jesus charged Peter to "feed my lambs" and "tend my sheep" (John 21:15–17). The bishops of Rome succeed Peter as the visible head of the Church on earth; this ministry of unity and teaching is rooted in Scripture and apostolic tradition.',
    order: 1,
    slug: 'papacy-in-the-bible',
    scriptureRef: 'Matthew 16:18–19; John 21:15–17',
    scriptureQuote:
      '"And so I say to you, you are Peter, and upon this rock I will build my church, and the gates of the netherworld shall not prevail against it. I will give you the keys to the kingdom of heaven." — Matthew 16:18–19',
    catechismRef: 'CCC 881–882',
    catechismQuote:
      '"The Pope, Bishop of Rome and Peter\'s successor, \'is the perpetual and visible source and foundation of the unity both of the bishops and of the whole company of the faithful.\'" — CCC 882',
  },
  {
    id: 'q4',
    topicId: 'topic-5',
    question: 'Why confess to a priest?',
    answer:
      'Jesus gave his apostles the power to forgive sins in his name: "Whose sins you forgive are forgiven them" (John 20:23). The Sacrament of Penance and Reconciliation continues that mission. The priest acts in persona Christi—in the person of Christ—so that we hear Christ\'s mercy and receive sacramental absolution. Confessing to a priest also helps us name our sins clearly and receive pastoral guidance, and it expresses the ecclesial dimension of sin and forgiveness.',
    order: 1,
    slug: 'why-confess-to-priest',
    scriptureRef: 'John 20:22–23; Matthew 18:18',
    scriptureQuote:
      '"Receive the holy Spirit. Whose sins you forgive are forgiven them, and whose sins you retain are retained." — John 20:22–23',
    catechismRef: 'CCC 1461, 1448',
    catechismQuote:
      '"Indeed, the sacrament of Reconciliation with God brings about a true \'spiritual resurrection.\'" — CCC 1465',
  },
  {
    id: 'q5',
    topicId: 'topic-3',
    question: 'Why does the Church honor Mary so highly?',
    answer:
      'Mary is honored because she is the Mother of God (Theotokos), full of grace, and the perfect model of faith and obedience. She said "yes" to God at the Annunciation and shared in her Son\'s mission from the Cross. The Church does not worship Mary; we give her hyperdulia—a special veneration above other saints—and ask her intercession. Honoring Mary always points us to Christ and to the dignity of every human life.',
    order: 2,
    slug: 'honor-mary',
    scriptureRef: 'Luke 1:28, 38; John 19:26–27',
    scriptureQuote:
      '"Hail, favored one! The Lord is with you." — Luke 1:28; "Behold, I am the handmaid of the Lord. May it be done to me according to your word." — Luke 1:38',
    catechismRef: 'CCC 967, 971',
    catechismQuote:
      '"Taken up to heaven she did not lay aside this saving office but by her manifold intercession continues to bring us the gifts of eternal salvation." — CCC 969',
  },
  {
    id: 'q6',
    topicId: 'topic-4',
    question: 'Why do we need the Church? Can\'t I follow Jesus on my own?',
    answer:
      'Jesus founded the Church on the apostles, with Peter as head, and sent the Church to baptize and teach all nations (Matthew 28:19–20). He promised to be with the Church until the end of the age. The Church is the Body of Christ and the "pillar and bulwark of the truth" (1 Timothy 3:15). We need the community, the sacraments, and the teaching authority (Magisterium) to live the Faith fully and to know what Christ taught. Following Jesus "on our own" apart from the Church he founded risks error and loses the grace of the sacraments.',
    order: 2,
    slug: 'why-need-the-church',
    scriptureRef: 'Matthew 16:18; 28:19–20; 1 Timothy 3:15',
    scriptureQuote:
      '"And so I say to you, you are Peter, and upon this rock I will build my church." — Matthew 16:18; "The church of the living God, the pillar and foundation of truth." — 1 Timothy 3:15',
    catechismRef: 'CCC 846–848, 869',
    catechismQuote: '"The Church is the place where humanity must rediscover its unity and salvation." — CCC 845',
  },
];

module.exports = { TOPICS, QUESTIONS };
