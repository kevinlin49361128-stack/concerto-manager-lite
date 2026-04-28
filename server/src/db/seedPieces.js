const SEED_PIECES = [
  // ============================================================
  // LUDWIG VAN BEETHOVEN
  // ============================================================

  // Beethoven Symphonies
  {
    title: "Symphony No. 1 in C major, Op. 21",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Adagio molto – Allegro con brio",
      "II. Andante cantabile con moto",
      "III. Menuetto: Allegro molto e vivace",
      "IV. Adagio – Allegro molto e vivace"
    ],
    duration_minutes: 28,
  },
  {
    title: "Symphony No. 2 in D major, Op. 36",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Adagio molto – Allegro con brio",
      "II. Larghetto",
      "III. Scherzo: Allegro",
      "IV. Allegro molto"
    ],
    duration_minutes: 33,
  },
  {
    title: "Symphony No. 3 in E-flat major, Op. 55 \"Eroica\"",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Allegro con brio",
      "II. Marcia funebre: Adagio assai",
      "III. Scherzo: Allegro vivace",
      "IV. Finale: Allegro molto"
    ],
    duration_minutes: 50,
  },
  {
    title: "Symphony No. 4 in B-flat major, Op. 60",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Adagio – Allegro vivace",
      "II. Adagio",
      "III. Allegro vivace",
      "IV. Allegro ma non troppo"
    ],
    duration_minutes: 34,
  },
  {
    title: "Symphony No. 5 in C minor, Op. 67",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Allegro con brio",
      "II. Andante con moto",
      "III. Scherzo: Allegro",
      "IV. Allegro"
    ],
    duration_minutes: 33,
  },
  {
    title: "Symphony No. 6 in F major, Op. 68 \"Pastoral\"",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Erwachen heiterer Empfindungen bei der Ankunft auf dem Lande: Allegro ma non troppo",
      "II. Szene am Bach: Andante molto moto",
      "III. Lustiges Zusammensein der Landleute: Allegro",
      "IV. Gewitter, Sturm: Allegro",
      "V. Hirtengesang: Allegretto"
    ],
    duration_minutes: 40,
  },
  {
    title: "Symphony No. 7 in A major, Op. 92",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Poco sostenuto – Vivace",
      "II. Allegretto",
      "III. Presto – Assai meno presto",
      "IV. Allegro con brio"
    ],
    duration_minutes: 36,
  },
  {
    title: "Symphony No. 8 in F major, Op. 93",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Allegro vivace e con brio",
      "II. Allegretto scherzando",
      "III. Tempo di menuetto",
      "IV. Allegro vivace"
    ],
    duration_minutes: 26,
  },
  {
    title: "Symphony No. 9 in D minor, Op. 125 \"Choral\"",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Allegro ma non troppo, un poco maestoso",
      "II. Molto vivace",
      "III. Adagio molto e cantabile",
      "IV. Presto – Allegro assai"
    ],
    duration_minutes: 65,
  },

  // Beethoven Piano Concertos
  {
    title: "Piano Concerto No. 1 in C major, Op. 15",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Allegro con brio",
      "II. Largo",
      "III. Rondo: Allegro scherzando"
    ],
    duration_minutes: 35,
  },
  {
    title: "Piano Concerto No. 2 in B-flat major, Op. 19",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Allegro con brio",
      "II. Adagio",
      "III. Rondo: Molto allegro"
    ],
    duration_minutes: 28,
  },
  {
    title: "Piano Concerto No. 3 in C minor, Op. 37",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Allegro con brio",
      "II. Largo",
      "III. Rondo: Allegro"
    ],
    duration_minutes: 34,
  },
  {
    title: "Piano Concerto No. 4 in G major, Op. 58",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Allegro moderato",
      "II. Andante con moto",
      "III. Rondo: Vivace"
    ],
    duration_minutes: 33,
  },
  {
    title: "Piano Concerto No. 5 in E-flat major, Op. 73 \"Emperor\"",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Allegro",
      "II. Adagio un poco mosso",
      "III. Rondo: Allegro ma non troppo"
    ],
    duration_minutes: 38,
  },

  // Beethoven Violin Concerto
  {
    title: "Violin Concerto in D major, Op. 61",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Allegro ma non troppo",
      "II. Larghetto",
      "III. Rondo: Allegro"
    ],
    duration_minutes: 42,
  },

  // Beethoven Triple Concerto
  {
    title: "Triple Concerto in C major, Op. 56",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Allegro",
      "II. Largo",
      "III. Rondo alla Polacca"
    ],
    duration_minutes: 36,
  },

  // Beethoven Overtures
  {
    title: "Leonore Overture No. 1, Op. 138",
    composer: "Ludwig van Beethoven",
    movements: ["Overture"],
    duration_minutes: 9,
  },
  {
    title: "Leonore Overture No. 2, Op. 72a",
    composer: "Ludwig van Beethoven",
    movements: ["Overture"],
    duration_minutes: 14,
  },
  {
    title: "Leonore Overture No. 3, Op. 72b",
    composer: "Ludwig van Beethoven",
    movements: ["Overture"],
    duration_minutes: 14,
  },
  {
    title: "Egmont Overture, Op. 84",
    composer: "Ludwig van Beethoven",
    movements: ["Overture"],
    duration_minutes: 9,
  },
  {
    title: "Coriolan Overture, Op. 62",
    composer: "Ludwig van Beethoven",
    movements: ["Overture"],
    duration_minutes: 8,
  },
  {
    title: "Fidelio Overture, Op. 72c",
    composer: "Ludwig van Beethoven",
    movements: ["Overture"],
    duration_minutes: 7,
  },

  // ============================================================
  // WOLFGANG AMADEUS MOZART
  // ============================================================

  // Mozart Symphonies
  {
    title: "Symphony No. 25 in G minor, K. 183",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro con brio",
      "II. Andante",
      "III. Menuetto",
      "IV. Allegro"
    ],
    duration_minutes: 22,
  },
  {
    title: "Symphony No. 29 in A major, K. 201",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro moderato",
      "II. Andante",
      "III. Menuetto: Allegretto",
      "IV. Allegro con spirito"
    ],
    duration_minutes: 24,
  },
  {
    title: "Symphony No. 31 in D major, K. 297 \"Paris\"",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro assai",
      "II. Andante",
      "III. Allegro"
    ],
    duration_minutes: 18,
  },
  {
    title: "Symphony No. 33 in B-flat major, K. 319",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro assai",
      "II. Andante moderato",
      "III. Menuetto: Allegretto",
      "IV. Finale: Allegro assai"
    ],
    duration_minutes: 22,
  },
  {
    title: "Symphony No. 34 in C major, K. 338",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro vivace",
      "II. Andante di molto",
      "III. Finale: Allegro vivace"
    ],
    duration_minutes: 20,
  },
  {
    title: "Symphony No. 35 in D major, K. 385 \"Haffner\"",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro con spirito",
      "II. Andante",
      "III. Menuetto",
      "IV. Presto"
    ],
    duration_minutes: 19,
  },
  {
    title: "Symphony No. 36 in C major, K. 425 \"Linz\"",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Adagio – Allegro spiritoso",
      "II. Poco adagio",
      "III. Menuetto",
      "IV. Presto"
    ],
    duration_minutes: 28,
  },
  {
    title: "Symphony No. 38 in D major, K. 504 \"Prague\"",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Adagio – Allegro",
      "II. Andante",
      "III. Finale: Presto"
    ],
    duration_minutes: 28,
  },
  {
    title: "Symphony No. 39 in E-flat major, K. 543",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Adagio – Allegro",
      "II. Andante con moto",
      "III. Menuetto: Allegretto",
      "IV. Finale: Allegro"
    ],
    duration_minutes: 28,
  },
  {
    title: "Symphony No. 40 in G minor, K. 550",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Molto allegro",
      "II. Andante",
      "III. Menuetto: Allegretto",
      "IV. Finale: Allegro assai"
    ],
    duration_minutes: 28,
  },
  {
    title: "Symphony No. 41 in C major, K. 551 \"Jupiter\"",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro vivace",
      "II. Andante cantabile",
      "III. Menuetto: Allegretto",
      "IV. Molto allegro"
    ],
    duration_minutes: 33,
  },

  // Mozart Piano Concertos
  {
    title: "Piano Concerto No. 9 in E-flat major, K. 271 \"Jeunehomme\"",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Andantino",
      "III. Rondeau: Presto"
    ],
    duration_minutes: 30,
  },
  {
    title: "Piano Concerto No. 12 in A major, K. 414",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Rondeau: Allegretto"
    ],
    duration_minutes: 25,
  },
  {
    title: "Piano Concerto No. 17 in G major, K. 453",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Allegretto – Presto"
    ],
    duration_minutes: 28,
  },
  {
    title: "Piano Concerto No. 20 in D minor, K. 466",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Romance",
      "III. Rondo: Allegro assai"
    ],
    duration_minutes: 30,
  },
  {
    title: "Piano Concerto No. 21 in C major, K. 467 \"Elvira Madigan\"",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro maestoso",
      "II. Andante",
      "III. Allegro vivace assai"
    ],
    duration_minutes: 28,
  },
  {
    title: "Piano Concerto No. 23 in A major, K. 488",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Adagio",
      "III. Allegro assai"
    ],
    duration_minutes: 26,
  },
  {
    title: "Piano Concerto No. 24 in C minor, K. 491",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Larghetto",
      "III. Allegretto"
    ],
    duration_minutes: 30,
  },
  {
    title: "Piano Concerto No. 25 in C major, K. 503",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro maestoso",
      "II. Andante",
      "III. Allegretto"
    ],
    duration_minutes: 30,
  },
  {
    title: "Piano Concerto No. 27 in B-flat major, K. 595",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Larghetto",
      "III. Allegro"
    ],
    duration_minutes: 30,
  },

  // Mozart Violin Concertos
  {
    title: "Violin Concerto No. 3 in G major, K. 216",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Adagio",
      "III. Rondeau: Allegro"
    ],
    duration_minutes: 24,
  },
  {
    title: "Violin Concerto No. 4 in D major, K. 218",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Andante cantabile",
      "III. Rondeau: Andante grazioso – Allegro ma non troppo"
    ],
    duration_minutes: 24,
  },
  {
    title: "Violin Concerto No. 5 in A major, K. 219 \"Turkish\"",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro aperto",
      "II. Adagio",
      "III. Rondeau: Tempo di Menuetto"
    ],
    duration_minutes: 28,
  },

  // Mozart Clarinet Concerto
  {
    title: "Clarinet Concerto in A major, K. 622",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Adagio",
      "III. Rondo: Allegro"
    ],
    duration_minutes: 28,
  },

  // Mozart Flute Concertos
  {
    title: "Flute Concerto No. 1 in G major, K. 313",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro maestoso",
      "II. Adagio ma non troppo",
      "III. Rondo: Tempo di Menuetto"
    ],
    duration_minutes: 24,
  },
  {
    title: "Flute Concerto No. 2 in D major, K. 314",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro aperto",
      "II. Adagio ma non troppo",
      "III. Rondo: Allegro"
    ],
    duration_minutes: 20,
  },

  // Mozart Horn Concertos
  {
    title: "Horn Concerto No. 1 in D major, K. 412/514",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Rondo: Allegro"
    ],
    duration_minutes: 14,
  },
  {
    title: "Horn Concerto No. 2 in E-flat major, K. 417",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro maestoso",
      "II. Andante",
      "III. Rondo: Allegro"
    ],
    duration_minutes: 16,
  },
  {
    title: "Horn Concerto No. 3 in E-flat major, K. 447",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Romance: Larghetto",
      "III. Allegro"
    ],
    duration_minutes: 16,
  },
  {
    title: "Horn Concerto No. 4 in E-flat major, K. 495",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro moderato",
      "II. Romance: Andante cantabile",
      "III. Rondo: Allegro vivace"
    ],
    duration_minutes: 16,
  },

  // Mozart Sinfonia Concertante
  {
    title: "Sinfonia Concertante for Violin and Viola in E-flat major, K. 364",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro maestoso",
      "II. Andante",
      "III. Presto"
    ],
    duration_minutes: 30,
  },

  // Mozart Overtures
  {
    title: "Overture to The Marriage of Figaro, K. 492",
    composer: "Wolfgang Amadeus Mozart",
    movements: ["Overture: Presto"],
    duration_minutes: 4,
  },
  {
    title: "Overture to Don Giovanni, K. 527",
    composer: "Wolfgang Amadeus Mozart",
    movements: ["Overture: Andante – Molto allegro"],
    duration_minutes: 6,
  },
  {
    title: "Overture to The Magic Flute, K. 620",
    composer: "Wolfgang Amadeus Mozart",
    movements: ["Overture: Adagio – Allegro"],
    duration_minutes: 7,
  },
  {
    title: "Overture to Così fan tutte, K. 588",
    composer: "Wolfgang Amadeus Mozart",
    movements: ["Overture: Andante – Presto"],
    duration_minutes: 5,
  },

  // Mozart Requiem
  {
    title: "Requiem in D minor, K. 626",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Introitus: Requiem aeternam",
      "II. Kyrie",
      "III. Sequentia: Dies irae",
      "IV. Sequentia: Tuba mirum",
      "V. Sequentia: Rex tremendae",
      "VI. Sequentia: Recordare",
      "VII. Sequentia: Confutatis",
      "VIII. Sequentia: Lacrimosa",
      "IX. Offertorium: Domine Jesu",
      "X. Offertorium: Hostias",
      "XI. Sanctus",
      "XII. Benedictus",
      "XIII. Agnus Dei",
      "XIV. Communio: Lux aeterna"
    ],
    duration_minutes: 50,
  },

  // Mozart Serenades
  {
    title: "Eine kleine Nachtmusik, K. 525",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Romanze: Andante",
      "III. Menuetto: Allegretto",
      "IV. Rondo: Allegro"
    ],
    duration_minutes: 17,
  },
  {
    title: "Serenade No. 10 in B-flat major, K. 361 \"Gran Partita\"",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Largo – Molto allegro",
      "II. Menuetto",
      "III. Adagio",
      "IV. Menuetto: Allegretto",
      "V. Romanze: Adagio",
      "VI. Tema con variazioni: Andante",
      "VII. Finale: Molto allegro"
    ],
    duration_minutes: 50,
  },

  // ============================================================
  // JOHANNES BRAHMS
  // ============================================================

  // Brahms Symphonies
  {
    title: "Symphony No. 1 in C minor, Op. 68",
    composer: "Johannes Brahms",
    movements: [
      "I. Un poco sostenuto – Allegro",
      "II. Andante sostenuto",
      "III. Un poco allegretto e grazioso",
      "IV. Adagio – Più andante – Allegro non troppo, ma con brio"
    ],
    duration_minutes: 45,
  },
  {
    title: "Symphony No. 2 in D major, Op. 73",
    composer: "Johannes Brahms",
    movements: [
      "I. Allegro non troppo",
      "II. Adagio non troppo",
      "III. Allegretto grazioso (quasi andantino)",
      "IV. Allegro con spirito"
    ],
    duration_minutes: 42,
  },
  {
    title: "Symphony No. 3 in F major, Op. 90",
    composer: "Johannes Brahms",
    movements: [
      "I. Allegro con brio",
      "II. Andante",
      "III. Poco allegretto",
      "IV. Allegro – Un poco sostenuto"
    ],
    duration_minutes: 35,
  },
  {
    title: "Symphony No. 4 in E minor, Op. 98",
    composer: "Johannes Brahms",
    movements: [
      "I. Allegro non troppo",
      "II. Andante moderato",
      "III. Allegro giocoso",
      "IV. Allegro energico e passionato"
    ],
    duration_minutes: 40,
  },

  // Brahms Piano Concertos
  {
    title: "Piano Concerto No. 1 in D minor, Op. 15",
    composer: "Johannes Brahms",
    movements: [
      "I. Maestoso",
      "II. Adagio",
      "III. Rondo: Allegro non troppo"
    ],
    duration_minutes: 45,
  },
  {
    title: "Piano Concerto No. 2 in B-flat major, Op. 83",
    composer: "Johannes Brahms",
    movements: [
      "I. Allegro non troppo",
      "II. Allegro appassionato",
      "III. Andante",
      "IV. Allegretto grazioso"
    ],
    duration_minutes: 48,
  },

  // Brahms Violin Concerto
  {
    title: "Violin Concerto in D major, Op. 77",
    composer: "Johannes Brahms",
    movements: [
      "I. Allegro non troppo",
      "II. Adagio",
      "III. Allegro giocoso, ma non troppo vivace"
    ],
    duration_minutes: 38,
  },

  // Brahms Double Concerto
  {
    title: "Double Concerto for Violin and Cello in A minor, Op. 102",
    composer: "Johannes Brahms",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Vivace non troppo"
    ],
    duration_minutes: 33,
  },

  // Brahms Overtures and Orchestral Works
  {
    title: "Academic Festival Overture, Op. 80",
    composer: "Johannes Brahms",
    movements: ["Overture: Allegro"],
    duration_minutes: 10,
  },
  {
    title: "Tragic Overture, Op. 81",
    composer: "Johannes Brahms",
    movements: ["Overture: Allegro ma non troppo"],
    duration_minutes: 13,
  },
  {
    title: "Hungarian Dances (Orchestral)",
    composer: "Johannes Brahms",
    movements: [
      "No. 1 in G minor: Allegro molto",
      "No. 3 in F major: Allegretto",
      "No. 5 in F-sharp minor: Allegro",
      "No. 6 in D-flat major: Vivace",
      "No. 10 in F major: Presto"
    ],
    duration_minutes: 12,
  },
  {
    title: "Variations on a Theme by Haydn, Op. 56a",
    composer: "Johannes Brahms",
    movements: [
      "Theme: Chorale St. Antoni – Andante",
      "Variation I: Poco più animato",
      "Variation II: Più vivace",
      "Variation III: Con moto",
      "Variation IV: Andante con moto",
      "Variation V: Vivace",
      "Variation VI: Vivace",
      "Variation VII: Grazioso",
      "Variation VIII: Presto non troppo",
      "Finale: Andante"
    ],
    duration_minutes: 18,
  },

  // Brahms German Requiem
  {
    title: "Ein deutsches Requiem, Op. 45",
    composer: "Johannes Brahms",
    movements: [
      "I. Selig sind, die da Leid tragen",
      "II. Denn alles Fleisch, es ist wie Gras",
      "III. Herr, lehre doch mich",
      "IV. Wie lieblich sind deine Wohnungen",
      "V. Ihr habt nun Traurigkeit",
      "VI. Denn wir haben hie keine bleibende Statt",
      "VII. Selig sind die Toten"
    ],
    duration_minutes: 70,
  },

  // ============================================================
  // PYOTR ILYICH TCHAIKOVSKY
  // ============================================================

  // Tchaikovsky Symphonies
  {
    title: "Symphony No. 1 in G minor, Op. 13 \"Winter Daydreams\"",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Allegro tranquillo",
      "II. Adagio cantabile ma non tanto",
      "III. Scherzo: Allegro scherzando giocoso",
      "IV. Finale: Andante lugubre – Allegro moderato"
    ],
    duration_minutes: 43,
  },
  {
    title: "Symphony No. 2 in C minor, Op. 17 \"Little Russian\"",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Andante sostenuto – Allegro vivo",
      "II. Andantino marziale, quasi moderato",
      "III. Scherzo: Allegro molto vivace",
      "IV. Finale: Moderato assai – Allegro vivo"
    ],
    duration_minutes: 33,
  },
  {
    title: "Symphony No. 3 in D major, Op. 29 \"Polish\"",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Introduzione e Allegro: Moderato assai – Allegro brillante",
      "II. Alla tedesca: Allegro moderato e semplice",
      "III. Andante elegiaco",
      "IV. Scherzo: Allegro vivo",
      "V. Finale: Allegro con fuoco (Tempo di polacca)"
    ],
    duration_minutes: 43,
  },
  {
    title: "Symphony No. 4 in F minor, Op. 36",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Andante sostenuto – Moderato con anima",
      "II. Andantino in modo di canzona",
      "III. Scherzo: Pizzicato ostinato – Allegro",
      "IV. Finale: Allegro con fuoco"
    ],
    duration_minutes: 42,
  },
  {
    title: "Symphony No. 5 in E minor, Op. 64",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Andante – Allegro con anima",
      "II. Andante cantabile, con alcuna licenza",
      "III. Valse: Allegro moderato",
      "IV. Finale: Andante maestoso – Allegro vivace"
    ],
    duration_minutes: 45,
  },
  {
    title: "Symphony No. 6 in B minor, Op. 74 \"Pathétique\"",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Adagio – Allegro non troppo",
      "II. Allegro con grazia",
      "III. Allegro molto vivace",
      "IV. Finale: Adagio lamentoso"
    ],
    duration_minutes: 46,
  },

  // Tchaikovsky Concertos
  {
    title: "Piano Concerto No. 1 in B-flat minor, Op. 23",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Allegro non troppo e molto maestoso – Allegro con spirito",
      "II. Andantino semplice – Prestissimo",
      "III. Allegro con fuoco"
    ],
    duration_minutes: 33,
  },
  {
    title: "Violin Concerto in D major, Op. 35",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Allegro moderato",
      "II. Canzonetta: Andante",
      "III. Finale: Allegro vivacissimo"
    ],
    duration_minutes: 34,
  },
  {
    title: "Variations on a Rococo Theme, Op. 33",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "Theme: Moderato semplice",
      "Variation I: Tempo della Thema",
      "Variation II: Tempo della Thema",
      "Variation III: Andante sostenuto",
      "Variation IV: Andante grazioso",
      "Variation V: Allegro moderato",
      "Variation VI: Andante",
      "Variation VII and Coda: Allegro vivo"
    ],
    duration_minutes: 19,
  },

  // Tchaikovsky Orchestral Works
  {
    title: "Romeo and Juliet, Fantasy-Overture",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: ["Andante non tanto quasi moderato – Allegro giusto"],
    duration_minutes: 20,
  },
  {
    title: "1812 Overture, Op. 49",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: ["Largo – Andante – Allegro giusto"],
    duration_minutes: 15,
  },
  {
    title: "The Nutcracker Suite, Op. 71a",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Miniature Overture",
      "II. March",
      "III. Dance of the Sugar Plum Fairy",
      "IV. Russian Dance (Trepak)",
      "V. Arabian Dance",
      "VI. Chinese Dance",
      "VII. Dance of the Reed Pipes",
      "VIII. Waltz of the Flowers"
    ],
    duration_minutes: 22,
  },
  {
    title: "Swan Lake Suite, Op. 20a",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Scene",
      "II. Waltz",
      "III. Dance of the Swans",
      "IV. Scene",
      "V. Hungarian Dance (Czardas)",
      "VI. Spanish Dance"
    ],
    duration_minutes: 22,
  },
  {
    title: "Sleeping Beauty Suite, Op. 66a",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Introduction – The Lilac Fairy",
      "II. Adagio – Pas d'action",
      "III. Pas de caractère – Puss in Boots",
      "IV. Panorama",
      "V. Waltz"
    ],
    duration_minutes: 22,
  },
  {
    title: "Serenade for Strings in C major, Op. 48",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Pezzo in forma di sonatina: Andante non troppo – Allegro moderato",
      "II. Waltz: Moderato – Tempo di Valse",
      "III. Élégie: Larghetto elegiaco",
      "IV. Finale (Tema russo): Andante – Allegro con spirito"
    ],
    duration_minutes: 30,
  },

  // ============================================================
  // GUSTAV MAHLER
  // ============================================================
  {
    title: "Symphony No. 1 in D major \"Titan\"",
    composer: "Gustav Mahler",
    movements: [
      "I. Langsam, schleppend – Immer sehr gemächlich",
      "II. Kräftig bewegt, doch nicht zu schnell",
      "III. Feierlich und gemessen, ohne zu schleppen",
      "IV. Stürmisch bewegt"
    ],
    duration_minutes: 55,
  },
  {
    title: "Symphony No. 2 in C minor \"Resurrection\"",
    composer: "Gustav Mahler",
    movements: [
      "I. Allegro maestoso",
      "II. Andante moderato",
      "III. In ruhig fließender Bewegung",
      "IV. Urlicht: Sehr feierlich, aber schlicht",
      "V. Im Tempo des Scherzos"
    ],
    duration_minutes: 80,
  },
  {
    title: "Symphony No. 3 in D minor",
    composer: "Gustav Mahler",
    movements: [
      "I. Kräftig. Entschieden",
      "II. Tempo di Menuetto. Sehr mäßig",
      "III. Comodo. Scherzando. Ohne Hast",
      "IV. Sehr langsam. Misterioso",
      "V. Lustig im Tempo und keck im Ausdruck",
      "VI. Langsam. Ruhevoll. Empfunden"
    ],
    duration_minutes: 100,
  },
  {
    title: "Symphony No. 4 in G major",
    composer: "Gustav Mahler",
    movements: [
      "I. Bedächtig. Nicht eilen",
      "II. In gemächlicher Bewegung. Ohne Hast",
      "III. Ruhevoll, poco adagio",
      "IV. Sehr behaglich"
    ],
    duration_minutes: 55,
  },
  {
    title: "Symphony No. 5 in C-sharp minor",
    composer: "Gustav Mahler",
    movements: [
      "I. Trauermarsch: In gemessenem Schritt. Streng. Wie ein Kondukt",
      "II. Stürmisch bewegt, mit größter Vehemenz",
      "III. Scherzo: Kräftig, nicht zu schnell",
      "IV. Adagietto: Sehr langsam",
      "V. Rondo-Finale: Allegro – Allegro giocoso"
    ],
    duration_minutes: 70,
  },
  {
    title: "Symphony No. 6 in A minor \"Tragic\"",
    composer: "Gustav Mahler",
    movements: [
      "I. Allegro energico, ma non troppo",
      "II. Scherzo: Wuchtig",
      "III. Andante moderato",
      "IV. Finale: Sostenuto – Allegro moderato – Allegro energico"
    ],
    duration_minutes: 80,
  },
  {
    title: "Symphony No. 7 in E minor \"Song of the Night\"",
    composer: "Gustav Mahler",
    movements: [
      "I. Langsam – Allegro risoluto, ma non troppo",
      "II. Nachtmusik I: Allegro moderato",
      "III. Scherzo: Schattenhaft",
      "IV. Nachtmusik II: Andante amoroso",
      "V. Rondo-Finale: Allegro ordinario"
    ],
    duration_minutes: 80,
  },
  {
    title: "Symphony No. 8 in E-flat major \"Symphony of a Thousand\"",
    composer: "Gustav Mahler",
    movements: [
      "Part I: Hymnus: Veni, creator spiritus",
      "Part II: Schlussszene aus Faust II"
    ],
    duration_minutes: 80,
  },
  {
    title: "Symphony No. 9 in D major",
    composer: "Gustav Mahler",
    movements: [
      "I. Andante comodo",
      "II. Im Tempo eines gemächlichen Ländlers",
      "III. Rondo-Burleske: Allegro assai. Sehr trotzig",
      "IV. Adagio: Sehr langsam und noch zurückhaltend"
    ],
    duration_minutes: 80,
  },
  {
    title: "Das Lied von der Erde",
    composer: "Gustav Mahler",
    movements: [
      "I. Das Trinklied vom Jammer der Erde",
      "II. Der Einsame im Herbst",
      "III. Von der Jugend",
      "IV. Von der Schönheit",
      "V. Der Trunkene im Frühling",
      "VI. Der Abschied"
    ],
    duration_minutes: 65,
  },

  // ============================================================
  // ANTONÍN DVOŘÁK
  // ============================================================
  {
    title: "Symphony No. 7 in D minor, Op. 70",
    composer: "Antonín Dvořák",
    movements: [
      "I. Allegro maestoso",
      "II. Poco adagio",
      "III. Scherzo: Vivace",
      "IV. Finale: Allegro"
    ],
    duration_minutes: 36,
  },
  {
    title: "Symphony No. 8 in G major, Op. 88",
    composer: "Antonín Dvořák",
    movements: [
      "I. Allegro con brio",
      "II. Adagio",
      "III. Allegretto grazioso",
      "IV. Allegro ma non troppo"
    ],
    duration_minutes: 36,
  },
  {
    title: "Symphony No. 9 in E minor, Op. 95 \"From the New World\"",
    composer: "Antonín Dvořák",
    movements: [
      "I. Adagio – Allegro molto",
      "II. Largo",
      "III. Scherzo: Molto vivace",
      "IV. Allegro con fuoco"
    ],
    duration_minutes: 40,
  },
  {
    title: "Cello Concerto in B minor, Op. 104",
    composer: "Antonín Dvořák",
    movements: [
      "I. Allegro",
      "II. Adagio, ma non troppo",
      "III. Finale: Allegro moderato"
    ],
    duration_minutes: 40,
  },
  {
    title: "Violin Concerto in A minor, Op. 53",
    composer: "Antonín Dvořák",
    movements: [
      "I. Allegro ma non troppo",
      "II. Adagio ma non troppo",
      "III. Finale: Allegro giocoso, ma non troppo"
    ],
    duration_minutes: 30,
  },
  {
    title: "Slavonic Dances, Op. 46 (Orchestral)",
    composer: "Antonín Dvořák",
    movements: [
      "No. 1 in C major: Presto",
      "No. 2 in E minor: Allegretto scherzando",
      "No. 3 in A-flat major: Poco allegro",
      "No. 4 in F major: Tempo di minuetto",
      "No. 5 in A major: Allegro vivace",
      "No. 6 in D major: Allegretto scherzando",
      "No. 7 in C minor: Allegro assai",
      "No. 8 in G minor: Presto"
    ],
    duration_minutes: 35,
  },
  {
    title: "Slavonic Dances, Op. 72 (Orchestral)",
    composer: "Antonín Dvořák",
    movements: [
      "No. 1 in B major: Molto vivace",
      "No. 2 in E minor: Allegretto grazioso",
      "No. 3 in F major: Allegro",
      "No. 4 in D-flat major: Allegretto grazioso",
      "No. 5 in B-flat minor: Poco adagio",
      "No. 6 in B-flat major: Moderato, quasi minuetto",
      "No. 7 in C major: Allegro vivace",
      "No. 8 in A-flat major: Grazioso e lento"
    ],
    duration_minutes: 38,
  },
  {
    title: "Carnival Overture, Op. 92",
    composer: "Antonín Dvořák",
    movements: ["Allegro"],
    duration_minutes: 10,
  },
  {
    title: "Serenade for Strings in E major, Op. 22",
    composer: "Antonín Dvořák",
    movements: [
      "I. Moderato",
      "II. Tempo di Valse",
      "III. Scherzo: Vivace",
      "IV. Larghetto",
      "V. Finale: Allegro vivace"
    ],
    duration_minutes: 28,
  },

  // ============================================================
  // FRANZ SCHUBERT
  // ============================================================
  {
    title: "Symphony No. 3 in D major, D. 200",
    composer: "Franz Schubert",
    movements: [
      "I. Adagio maestoso – Allegro con brio",
      "II. Allegretto",
      "III. Menuetto: Vivace",
      "IV. Presto vivace"
    ],
    duration_minutes: 23,
  },
  {
    title: "Symphony No. 4 in C minor, D. 417 \"Tragic\"",
    composer: "Franz Schubert",
    movements: [
      "I. Adagio molto – Allegro vivace",
      "II. Andante",
      "III. Menuetto: Allegro vivace",
      "IV. Allegro"
    ],
    duration_minutes: 30,
  },
  {
    title: "Symphony No. 5 in B-flat major, D. 485",
    composer: "Franz Schubert",
    movements: [
      "I. Allegro",
      "II. Andante con moto",
      "III. Menuetto: Allegro molto",
      "IV. Allegro vivace"
    ],
    duration_minutes: 25,
  },
  {
    title: "Symphony No. 8 in B minor, D. 759 \"Unfinished\"",
    composer: "Franz Schubert",
    movements: [
      "I. Allegro moderato",
      "II. Andante con moto"
    ],
    duration_minutes: 25,
  },
  {
    title: "Symphony No. 9 in C major, D. 944 \"The Great\"",
    composer: "Franz Schubert",
    movements: [
      "I. Andante – Allegro ma non troppo",
      "II. Andante con moto",
      "III. Scherzo: Allegro vivace",
      "IV. Finale: Allegro vivace"
    ],
    duration_minutes: 55,
  },
  {
    title: "Rosamunde Overture, D. 644",
    composer: "Franz Schubert",
    movements: ["Overture: Andante – Allegro vivace"],
    duration_minutes: 10,
  },

  // ============================================================
  // ROBERT SCHUMANN
  // ============================================================
  {
    title: "Symphony No. 1 in B-flat major, Op. 38 \"Spring\"",
    composer: "Robert Schumann",
    movements: [
      "I. Andante un poco maestoso – Allegro molto vivace",
      "II. Larghetto",
      "III. Scherzo: Molto vivace",
      "IV. Allegro animato e grazioso"
    ],
    duration_minutes: 30,
  },
  {
    title: "Symphony No. 2 in C major, Op. 61",
    composer: "Robert Schumann",
    movements: [
      "I. Sostenuto assai – Allegro ma non troppo",
      "II. Scherzo: Allegro vivace",
      "III. Adagio espressivo",
      "IV. Allegro molto vivace"
    ],
    duration_minutes: 37,
  },
  {
    title: "Symphony No. 3 in E-flat major, Op. 97 \"Rhenish\"",
    composer: "Robert Schumann",
    movements: [
      "I. Lebhaft",
      "II. Scherzo: Sehr mäßig",
      "III. Nicht schnell",
      "IV. Feierlich",
      "V. Lebhaft"
    ],
    duration_minutes: 33,
  },
  {
    title: "Symphony No. 4 in D minor, Op. 120",
    composer: "Robert Schumann",
    movements: [
      "I. Ziemlich langsam – Lebhaft",
      "II. Romanze: Ziemlich langsam",
      "III. Scherzo: Lebhaft",
      "IV. Langsam – Lebhaft"
    ],
    duration_minutes: 28,
  },
  {
    title: "Piano Concerto in A minor, Op. 54",
    composer: "Robert Schumann",
    movements: [
      "I. Allegro affettuoso",
      "II. Intermezzo: Andantino grazioso",
      "III. Allegro vivace"
    ],
    duration_minutes: 31,
  },
  {
    title: "Cello Concerto in A minor, Op. 129",
    composer: "Robert Schumann",
    movements: [
      "I. Nicht zu schnell",
      "II. Langsam",
      "III. Sehr lebhaft"
    ],
    duration_minutes: 24,
  },

  // ============================================================
  // FELIX MENDELSSOHN
  // ============================================================
  {
    title: "Symphony No. 3 in A minor, Op. 56 \"Scottish\"",
    composer: "Felix Mendelssohn",
    movements: [
      "I. Andante con moto – Allegro un poco agitato",
      "II. Vivace non troppo",
      "III. Adagio",
      "IV. Allegro vivacissimo – Allegro maestoso assai"
    ],
    duration_minutes: 38,
  },
  {
    title: "Symphony No. 4 in A major, Op. 90 \"Italian\"",
    composer: "Felix Mendelssohn",
    movements: [
      "I. Allegro vivace",
      "II. Andante con moto",
      "III. Con moto moderato",
      "IV. Saltarello: Presto"
    ],
    duration_minutes: 28,
  },
  {
    title: "Symphony No. 5 in D major, Op. 107 \"Reformation\"",
    composer: "Felix Mendelssohn",
    movements: [
      "I. Andante – Allegro con fuoco",
      "II. Allegro vivace",
      "III. Andante",
      "IV. Andante con moto – Allegro vivace – Allegro maestoso"
    ],
    duration_minutes: 28,
  },
  {
    title: "Violin Concerto in E minor, Op. 64",
    composer: "Felix Mendelssohn",
    movements: [
      "I. Allegro molto appassionato",
      "II. Andante",
      "III. Allegretto non troppo – Allegro molto vivace"
    ],
    duration_minutes: 26,
  },
  {
    title: "A Midsummer Night's Dream, Overture, Op. 21",
    composer: "Felix Mendelssohn",
    movements: ["Overture: Allegro di molto"],
    duration_minutes: 12,
  },
  {
    title: "A Midsummer Night's Dream, Incidental Music, Op. 61",
    composer: "Felix Mendelssohn",
    movements: [
      "Scherzo",
      "Intermezzo",
      "Nocturne",
      "Wedding March"
    ],
    duration_minutes: 25,
  },
  {
    title: "The Hebrides Overture, Op. 26 \"Fingal's Cave\"",
    composer: "Felix Mendelssohn",
    movements: ["Overture: Allegro moderato"],
    duration_minutes: 10,
  },

  // ============================================================
  // JOSEPH HAYDN
  // ============================================================
  {
    title: "Symphony No. 44 in E minor \"Trauer\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Allegro con brio",
      "II. Menuetto: Allegretto – Trio",
      "III. Adagio",
      "IV. Finale: Presto"
    ],
    duration_minutes: 22,
  },
  {
    title: "Symphony No. 45 in F-sharp minor \"Farewell\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Allegro assai",
      "II. Adagio",
      "III. Menuetto: Allegretto",
      "IV. Finale: Presto – Adagio"
    ],
    duration_minutes: 25,
  },
  {
    title: "Symphony No. 82 in C major \"The Bear\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Vivace assai",
      "II. Allegretto",
      "III. Menuetto",
      "IV. Finale: Vivace"
    ],
    duration_minutes: 22,
  },
  {
    title: "Symphony No. 83 in G minor \"The Hen\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Allegro spiritoso",
      "II. Andante",
      "III. Menuetto: Allegretto",
      "IV. Finale: Vivace"
    ],
    duration_minutes: 22,
  },
  {
    title: "Symphony No. 84 in E-flat major",
    composer: "Joseph Haydn",
    movements: [
      "I. Largo – Allegro",
      "II. Andante",
      "III. Menuetto: Allegretto",
      "IV. Finale: Vivace"
    ],
    duration_minutes: 22,
  },
  {
    title: "Symphony No. 85 in B-flat major \"La Reine\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Vivace",
      "II. Romance: Allegretto",
      "III. Menuetto: Allegretto",
      "IV. Finale: Presto"
    ],
    duration_minutes: 23,
  },
  {
    title: "Symphony No. 86 in D major",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Allegro spiritoso",
      "II. Capriccio: Largo",
      "III. Menuetto: Allegretto",
      "IV. Finale: Allegro con spirito"
    ],
    duration_minutes: 25,
  },
  {
    title: "Symphony No. 87 in A major",
    composer: "Joseph Haydn",
    movements: [
      "I. Vivace",
      "II. Adagio",
      "III. Menuetto",
      "IV. Finale: Vivace"
    ],
    duration_minutes: 22,
  },
  {
    title: "Symphony No. 88 in G major",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Allegro",
      "II. Largo",
      "III. Menuetto: Allegretto",
      "IV. Finale: Allegro con spirito"
    ],
    duration_minutes: 22,
  },
  {
    title: "Symphony No. 92 in G major \"Oxford\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Allegro spiritoso",
      "II. Adagio",
      "III. Menuetto: Allegretto",
      "IV. Presto"
    ],
    duration_minutes: 25,
  },
  {
    title: "Symphony No. 93 in D major",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Allegro assai",
      "II. Largo cantabile",
      "III. Menuetto: Allegro",
      "IV. Finale: Presto ma non troppo"
    ],
    duration_minutes: 23,
  },
  {
    title: "Symphony No. 94 in G major \"Surprise\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio cantabile – Vivace assai",
      "II. Andante",
      "III. Menuetto: Allegro molto",
      "IV. Finale: Allegro di molto"
    ],
    duration_minutes: 23,
  },
  {
    title: "Symphony No. 95 in C minor",
    composer: "Joseph Haydn",
    movements: [
      "I. Allegro moderato",
      "II. Andante cantabile",
      "III. Menuetto",
      "IV. Finale: Vivace"
    ],
    duration_minutes: 20,
  },
  {
    title: "Symphony No. 96 in D major \"Miracle\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Allegro",
      "II. Andante",
      "III. Menuetto: Allegretto",
      "IV. Finale: Vivace"
    ],
    duration_minutes: 22,
  },
  {
    title: "Symphony No. 97 in C major",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Vivace",
      "II. Adagio ma non troppo",
      "III. Menuetto: Allegretto",
      "IV. Finale: Presto assai"
    ],
    duration_minutes: 25,
  },
  {
    title: "Symphony No. 98 in B-flat major",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Allegro",
      "II. Adagio",
      "III. Menuetto: Allegro",
      "IV. Finale: Presto"
    ],
    duration_minutes: 25,
  },
  {
    title: "Symphony No. 99 in E-flat major",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Vivace assai",
      "II. Adagio",
      "III. Menuetto: Allegretto",
      "IV. Finale: Vivace"
    ],
    duration_minutes: 25,
  },
  {
    title: "Symphony No. 100 in G major \"Military\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Allegro",
      "II. Allegretto",
      "III. Menuetto: Moderato",
      "IV. Finale: Presto"
    ],
    duration_minutes: 24,
  },
  {
    title: "Symphony No. 101 in D major \"The Clock\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Presto",
      "II. Andante",
      "III. Menuetto: Allegretto",
      "IV. Finale: Vivace"
    ],
    duration_minutes: 27,
  },
  {
    title: "Symphony No. 102 in B-flat major",
    composer: "Joseph Haydn",
    movements: [
      "I. Largo – Vivace",
      "II. Adagio",
      "III. Menuetto: Allegro",
      "IV. Finale: Presto"
    ],
    duration_minutes: 25,
  },
  {
    title: "Symphony No. 103 in E-flat major \"Drumroll\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Allegro con spirito",
      "II. Andante più tosto allegretto",
      "III. Menuetto",
      "IV. Finale: Allegro con spirito"
    ],
    duration_minutes: 28,
  },
  {
    title: "Symphony No. 104 in D major \"London\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Allegro",
      "II. Andante",
      "III. Menuetto: Allegro",
      "IV. Finale: Spiritoso"
    ],
    duration_minutes: 28,
  },
  {
    title: "Trumpet Concerto in E-flat major, Hob. VIIe:1",
    composer: "Joseph Haydn",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Allegro"
    ],
    duration_minutes: 15,
  },
  {
    title: "Cello Concerto No. 1 in C major, Hob. VIIb:1",
    composer: "Joseph Haydn",
    movements: [
      "I. Moderato",
      "II. Adagio",
      "III. Allegro molto"
    ],
    duration_minutes: 25,
  },
  {
    title: "Cello Concerto No. 2 in D major, Hob. VIIb:2",
    composer: "Joseph Haydn",
    movements: [
      "I. Allegro moderato",
      "II. Adagio",
      "III. Rondo: Allegro"
    ],
    duration_minutes: 25,
  },
  {
    title: "The Creation, Hob. XXI:2",
    composer: "Joseph Haydn",
    movements: [
      "Part I: Die Vorstellung des Chaos",
      "Part I: Nun schwanden vor dem heiligen Strahle",
      "Part II: Und Gott sprach: Es bringe die Erde Gras hervor",
      "Part III: Aus Rosenwolken bricht"
    ],
    duration_minutes: 100,
  },

  // ============================================================
  // JOHANN SEBASTIAN BACH
  // ============================================================
  {
    title: "Brandenburg Concerto No. 1 in F major, BWV 1046",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. [Allegro]",
      "II. Adagio",
      "III. Allegro",
      "IV. Menuetto – Trio I – Polonaise – Trio II"
    ],
    duration_minutes: 21,
  },
  {
    title: "Brandenburg Concerto No. 2 in F major, BWV 1047",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. [Allegro]",
      "II. Andante",
      "III. Allegro assai"
    ],
    duration_minutes: 13,
  },
  {
    title: "Brandenburg Concerto No. 3 in G major, BWV 1048",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. [Allegro]",
      "II. Adagio",
      "III. Allegro"
    ],
    duration_minutes: 11,
  },
  {
    title: "Brandenburg Concerto No. 4 in G major, BWV 1049",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Presto"
    ],
    duration_minutes: 16,
  },
  {
    title: "Brandenburg Concerto No. 5 in D major, BWV 1050",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Allegro",
      "II. Affettuoso",
      "III. Allegro"
    ],
    duration_minutes: 22,
  },
  {
    title: "Brandenburg Concerto No. 6 in B-flat major, BWV 1051",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. [Allegro]",
      "II. Adagio ma non tanto",
      "III. Allegro"
    ],
    duration_minutes: 17,
  },
  {
    title: "Orchestral Suite No. 1 in C major, BWV 1066",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Ouverture",
      "II. Courante",
      "III. Gavotte I & II",
      "IV. Forlane",
      "V. Menuet I & II",
      "VI. Bourrée I & II",
      "VII. Passepied I & II"
    ],
    duration_minutes: 22,
  },
  {
    title: "Orchestral Suite No. 2 in B minor, BWV 1067",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Ouverture",
      "II. Rondeau",
      "III. Sarabande",
      "IV. Bourrée I & II",
      "V. Polonaise & Double",
      "VI. Menuet",
      "VII. Badinerie"
    ],
    duration_minutes: 20,
  },
  {
    title: "Orchestral Suite No. 3 in D major, BWV 1068",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Ouverture",
      "II. Air",
      "III. Gavotte I & II",
      "IV. Bourrée",
      "V. Gigue"
    ],
    duration_minutes: 20,
  },
  {
    title: "Orchestral Suite No. 4 in D major, BWV 1069",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Ouverture",
      "II. Bourrée I & II",
      "III. Gavotte",
      "IV. Menuet I & II",
      "V. Réjouissance"
    ],
    duration_minutes: 19,
  },
  {
    title: "Violin Concerto No. 1 in A minor, BWV 1041",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. [Allegro]",
      "II. Andante",
      "III. Allegro assai"
    ],
    duration_minutes: 15,
  },
  {
    title: "Violin Concerto No. 2 in E major, BWV 1042",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Allegro",
      "II. Adagio",
      "III. Allegro assai"
    ],
    duration_minutes: 17,
  },
  {
    title: "Concerto for Two Violins in D minor, BWV 1043",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Vivace",
      "II. Largo ma non tanto",
      "III. Allegro"
    ],
    duration_minutes: 16,
  },

  // ============================================================
  // ANTONIO VIVALDI
  // ============================================================
  {
    title: "The Four Seasons: Concerto No. 1 in E major, Op. 8 No. 1 \"Spring\", RV 269",
    composer: "Antonio Vivaldi",
    movements: [
      "I. Allegro",
      "II. Largo e pianissimo sempre",
      "III. Allegro pastorale"
    ],
    duration_minutes: 10,
  },
  {
    title: "The Four Seasons: Concerto No. 2 in G minor, Op. 8 No. 2 \"Summer\", RV 315",
    composer: "Antonio Vivaldi",
    movements: [
      "I. Allegro non molto",
      "II. Adagio e piano – Presto e forte",
      "III. Presto"
    ],
    duration_minutes: 11,
  },
  {
    title: "The Four Seasons: Concerto No. 3 in F major, Op. 8 No. 3 \"Autumn\", RV 293",
    composer: "Antonio Vivaldi",
    movements: [
      "I. Allegro",
      "II. Adagio molto",
      "III. Allegro"
    ],
    duration_minutes: 11,
  },
  {
    title: "The Four Seasons: Concerto No. 4 in F minor, Op. 8 No. 4 \"Winter\", RV 297",
    composer: "Antonio Vivaldi",
    movements: [
      "I. Allegro non molto",
      "II. Largo",
      "III. Allegro"
    ],
    duration_minutes: 9,
  },
  {
    title: "Concerto for Two Violins in A minor, RV 522",
    composer: "Antonio Vivaldi",
    movements: [
      "I. Allegro",
      "II. Larghetto e spiritoso",
      "III. Allegro"
    ],
    duration_minutes: 10,
  },

  // ============================================================
  // GEORGE FRIDERIC HANDEL
  // ============================================================
  {
    title: "Water Music Suite No. 1 in F major, HWV 348",
    composer: "George Frideric Handel",
    movements: [
      "I. Overture",
      "II. Adagio e staccato",
      "III. Allegro – Andante – Allegro",
      "IV. Menuet",
      "V. Air",
      "VI. Menuet",
      "VII. Bourrée",
      "VIII. Hornpipe",
      "IX. Allegro"
    ],
    duration_minutes: 30,
  },
  {
    title: "Water Music Suite No. 2 in D major, HWV 349",
    composer: "George Frideric Handel",
    movements: [
      "I. Allegro",
      "II. Alla Hornpipe",
      "III. Menuet",
      "IV. Lentement",
      "V. Bourrée"
    ],
    duration_minutes: 14,
  },
  {
    title: "Water Music Suite No. 3 in G major, HWV 350",
    composer: "George Frideric Handel",
    movements: [
      "I. Sarabande",
      "II. Rigaudon",
      "III. Menuet I & II",
      "IV. Gigue I & II"
    ],
    duration_minutes: 10,
  },
  {
    title: "Music for the Royal Fireworks, HWV 351",
    composer: "George Frideric Handel",
    movements: [
      "I. Ouverture",
      "II. Bourrée",
      "III. La Paix",
      "IV. La Réjouissance",
      "V. Menuet I & II"
    ],
    duration_minutes: 17,
  },
  {
    title: "Concerto Grosso in G major, Op. 6 No. 1, HWV 319",
    composer: "George Frideric Handel",
    movements: [
      "I. A tempo giusto",
      "II. Allegro",
      "III. Adagio",
      "IV. Allegro",
      "V. Allegro"
    ],
    duration_minutes: 13,
  },
  {
    title: "Concerto Grosso in F major, Op. 6 No. 2, HWV 320",
    composer: "George Frideric Handel",
    movements: [
      "I. Andante larghetto",
      "II. Allegro",
      "III. Largo",
      "IV. Allegro ma non troppo"
    ],
    duration_minutes: 12,
  },
  {
    title: "Concerto Grosso in E minor, Op. 6 No. 3, HWV 321",
    composer: "George Frideric Handel",
    movements: [
      "I. Larghetto",
      "II. Andante",
      "III. Allegro",
      "IV. Polonaise: Andante",
      "V. Allegro ma non troppo"
    ],
    duration_minutes: 13,
  },
  {
    title: "Concerto Grosso in D minor, Op. 6 No. 10, HWV 328",
    composer: "George Frideric Handel",
    movements: [
      "I. Ouverture",
      "II. Allegro",
      "III. Air: Lento",
      "IV. Allegro",
      "V. Allegro moderato"
    ],
    duration_minutes: 15,
  },
  {
    title: "Concerto Grosso in A major, Op. 6 No. 11, HWV 329",
    composer: "George Frideric Handel",
    movements: [
      "I. Andante larghetto e staccato",
      "II. Allegro",
      "III. Largo e staccato",
      "IV. Andante",
      "V. Allegro"
    ],
    duration_minutes: 14,
  },
  {
    title: "Concerto Grosso in B minor, Op. 6 No. 12, HWV 330",
    composer: "George Frideric Handel",
    movements: [
      "I. Largo",
      "II. Allegro",
      "III. Larghetto e piano",
      "IV. Largo",
      "V. Allegro"
    ],
    duration_minutes: 14,
  },

  // ============================================================
  // ANTON BRUCKNER
  // ============================================================
  {
    title: "Symphony No. 4 in E-flat major \"Romantic\"",
    composer: "Anton Bruckner",
    movements: [
      "I. Bewegt, nicht zu schnell",
      "II. Andante quasi allegretto",
      "III. Scherzo: Bewegt – Trio: Nicht zu schnell, keinesfalls schleppend",
      "IV. Finale: Bewegt, doch nicht zu schnell"
    ],
    duration_minutes: 68,
  },
  {
    title: "Symphony No. 7 in E major",
    composer: "Anton Bruckner",
    movements: [
      "I. Allegro moderato",
      "II. Adagio: Sehr feierlich und sehr langsam",
      "III. Scherzo: Sehr schnell",
      "IV. Finale: Bewegt, doch nicht zu schnell"
    ],
    duration_minutes: 65,
  },
  {
    title: "Symphony No. 8 in C minor",
    composer: "Anton Bruckner",
    movements: [
      "I. Allegro moderato",
      "II. Scherzo: Allegro moderato",
      "III. Adagio: Feierlich langsam; doch nicht schleppend",
      "IV. Finale: Feierlich, nicht schnell"
    ],
    duration_minutes: 80,
  },
  {
    title: "Symphony No. 9 in D minor",
    composer: "Anton Bruckner",
    movements: [
      "I. Feierlich, misterioso",
      "II. Scherzo: Bewegt, lebhaft",
      "III. Adagio: Langsam, feierlich"
    ],
    duration_minutes: 60,
  },

  // ============================================================
  // RICHARD STRAUSS
  // ============================================================
  {
    title: "Don Juan, Op. 20",
    composer: "Richard Strauss",
    movements: ["Tone Poem: Allegro molto con brio"],
    duration_minutes: 17,
  },
  {
    title: "Till Eulenspiegels lustige Streiche, Op. 28",
    composer: "Richard Strauss",
    movements: ["Tone Poem: Gemächlich"],
    duration_minutes: 15,
  },
  {
    title: "Also sprach Zarathustra, Op. 30",
    composer: "Richard Strauss",
    movements: [
      "Einleitung (Sonnenaufgang)",
      "Von den Hinterweltlern",
      "Von der großen Sehnsucht",
      "Von den Freuden- und Leidenschaften",
      "Das Grablied",
      "Von der Wissenschaft",
      "Der Genesende",
      "Das Tanzlied",
      "Nachtwandlerlied"
    ],
    duration_minutes: 33,
  },
  {
    title: "Ein Heldenleben, Op. 40",
    composer: "Richard Strauss",
    movements: [
      "I. Der Held",
      "II. Des Helden Widersacher",
      "III. Des Helden Gefährtin",
      "IV. Des Helden Walstatt",
      "V. Des Helden Friedenswerke",
      "VI. Des Helden Weltflucht und Vollendung"
    ],
    duration_minutes: 43,
  },
  {
    title: "Tod und Verklärung, Op. 24",
    composer: "Richard Strauss",
    movements: ["Tone Poem: Largo – Allegro molto agitato"],
    duration_minutes: 25,
  },
  {
    title: "Four Last Songs",
    composer: "Richard Strauss",
    movements: [
      "I. Frühling",
      "II. September",
      "III. Beim Schlafengehen",
      "IV. Im Abendrot"
    ],
    duration_minutes: 22,
  },

  // ============================================================
  // JEAN SIBELIUS
  // ============================================================
  {
    title: "Symphony No. 1 in E minor, Op. 39",
    composer: "Jean Sibelius",
    movements: [
      "I. Andante, ma non troppo – Allegro energico",
      "II. Andante (ma non troppo lento)",
      "III. Scherzo: Allegro",
      "IV. Finale (quasi una fantasia): Andante – Allegro molto"
    ],
    duration_minutes: 38,
  },
  {
    title: "Symphony No. 2 in D major, Op. 43",
    composer: "Jean Sibelius",
    movements: [
      "I. Allegretto",
      "II. Tempo andante, ma rubato",
      "III. Vivacissimo – attacca",
      "IV. Finale: Allegro moderato"
    ],
    duration_minutes: 43,
  },
  {
    title: "Symphony No. 5 in E-flat major, Op. 82",
    composer: "Jean Sibelius",
    movements: [
      "I. Tempo molto moderato – Allegro moderato",
      "II. Andante mosso, quasi allegretto",
      "III. Allegro molto – Misterioso"
    ],
    duration_minutes: 32,
  },
  {
    title: "Symphony No. 7 in C major, Op. 105",
    composer: "Jean Sibelius",
    movements: ["Adagio – Vivacissimo – Adagio – Allegro molto moderato – Allegro moderato – Presto – Adagio"],
    duration_minutes: 22,
  },
  {
    title: "Violin Concerto in D minor, Op. 47",
    composer: "Jean Sibelius",
    movements: [
      "I. Allegro moderato",
      "II. Adagio di molto",
      "III. Allegro, ma non tanto"
    ],
    duration_minutes: 31,
  },
  {
    title: "Finlandia, Op. 26",
    composer: "Jean Sibelius",
    movements: ["Andante sostenuto – Allegro moderato – Allegro"],
    duration_minutes: 8,
  },
  {
    title: "Valse triste, Op. 44 No. 1",
    composer: "Jean Sibelius",
    movements: ["Lento – Poco risoluto"],
    duration_minutes: 5,
  },

  // ============================================================
  // SERGEI RACHMANINOFF
  // ============================================================
  {
    title: "Piano Concerto No. 2 in C minor, Op. 18",
    composer: "Sergei Rachmaninoff",
    movements: [
      "I. Moderato",
      "II. Adagio sostenuto",
      "III. Allegro scherzando"
    ],
    duration_minutes: 33,
  },
  {
    title: "Piano Concerto No. 3 in D minor, Op. 30",
    composer: "Sergei Rachmaninoff",
    movements: [
      "I. Allegro ma non tanto",
      "II. Intermezzo: Adagio",
      "III. Finale: Alla breve"
    ],
    duration_minutes: 40,
  },
  {
    title: "Symphony No. 2 in E minor, Op. 27",
    composer: "Sergei Rachmaninoff",
    movements: [
      "I. Largo – Allegro moderato",
      "II. Allegro molto",
      "III. Adagio",
      "IV. Allegro vivace"
    ],
    duration_minutes: 60,
  },
  {
    title: "Rhapsody on a Theme of Paganini, Op. 43",
    composer: "Sergei Rachmaninoff",
    movements: ["Introduction, Theme, and 24 Variations"],
    duration_minutes: 24,
  },
  {
    title: "Symphonic Dances, Op. 45",
    composer: "Sergei Rachmaninoff",
    movements: [
      "I. Non allegro",
      "II. Andante con moto (Tempo di valse)",
      "III. Lento assai – Allegro vivace"
    ],
    duration_minutes: 35,
  },

  // ============================================================
  // DMITRI SHOSTAKOVICH
  // ============================================================
  {
    title: "Symphony No. 1 in F minor, Op. 10",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Allegretto – Allegro non troppo",
      "II. Allegro",
      "III. Lento",
      "IV. Allegro molto – Lento – Allegro molto"
    ],
    duration_minutes: 30,
  },
  {
    title: "Symphony No. 5 in D minor, Op. 47",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Moderato",
      "II. Allegretto",
      "III. Largo",
      "IV. Allegro non troppo"
    ],
    duration_minutes: 45,
  },
  {
    title: "Symphony No. 7 in C major, Op. 60 \"Leningrad\"",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Allegretto",
      "II. Moderato (poco allegretto)",
      "III. Adagio",
      "IV. Allegro non troppo"
    ],
    duration_minutes: 75,
  },
  {
    title: "Symphony No. 9 in E-flat major, Op. 70",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Allegro",
      "II. Moderato",
      "III. Presto",
      "IV. Largo",
      "V. Allegretto"
    ],
    duration_minutes: 25,
  },
  {
    title: "Symphony No. 10 in E minor, Op. 93",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Moderato",
      "II. Allegro",
      "III. Allegretto",
      "IV. Andante – Allegro"
    ],
    duration_minutes: 50,
  },
  {
    title: "Piano Concerto No. 2 in F major, Op. 102",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Allegro"
    ],
    duration_minutes: 19,
  },
  {
    title: "Cello Concerto No. 1 in E-flat major, Op. 107",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Allegretto",
      "II. Moderato",
      "III. Cadenza",
      "IV. Allegro con moto"
    ],
    duration_minutes: 28,
  },
  {
    title: "Violin Concerto No. 1 in A minor, Op. 77",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Nocturne: Moderato",
      "II. Scherzo: Allegro",
      "III. Passacaglia: Andante – Cadenza",
      "IV. Burlesque: Allegro con brio"
    ],
    duration_minutes: 35,
  },
  {
    title: "Festive Overture, Op. 96",
    composer: "Dmitri Shostakovich",
    movements: ["Allegretto – Presto"],
    duration_minutes: 6,
  },

  // ============================================================
  // SERGEI PROKOFIEV
  // ============================================================
  {
    title: "Symphony No. 1 in D major, Op. 25 \"Classical\"",
    composer: "Sergei Prokofiev",
    movements: [
      "I. Allegro",
      "II. Larghetto",
      "III. Gavotta: Non troppo allegro",
      "IV. Finale: Molto vivace"
    ],
    duration_minutes: 15,
  },
  {
    title: "Symphony No. 5 in B-flat major, Op. 100",
    composer: "Sergei Prokofiev",
    movements: [
      "I. Andante",
      "II. Allegro marcato",
      "III. Adagio",
      "IV. Allegro giocoso"
    ],
    duration_minutes: 43,
  },
  {
    title: "Piano Concerto No. 2 in G minor, Op. 16",
    composer: "Sergei Prokofiev",
    movements: [
      "I. Andantino – Allegretto",
      "II. Scherzo: Vivace",
      "III. Intermezzo: Allegro moderato",
      "IV. Finale: Allegro tempestoso"
    ],
    duration_minutes: 30,
  },
  {
    title: "Piano Concerto No. 3 in C major, Op. 26",
    composer: "Sergei Prokofiev",
    movements: [
      "I. Andante – Allegro",
      "II. Tema con variazioni: Andantino",
      "III. Allegro, ma non troppo"
    ],
    duration_minutes: 27,
  },
  {
    title: "Violin Concerto No. 1 in D major, Op. 19",
    composer: "Sergei Prokofiev",
    movements: [
      "I. Andantino",
      "II. Scherzo: Vivacissimo",
      "III. Moderato – Allegro moderato"
    ],
    duration_minutes: 22,
  },
  {
    title: "Violin Concerto No. 2 in G minor, Op. 63",
    composer: "Sergei Prokofiev",
    movements: [
      "I. Allegro moderato",
      "II. Andante assai",
      "III. Allegro, ben marcato"
    ],
    duration_minutes: 27,
  },
  {
    title: "Romeo and Juliet Suite No. 1, Op. 64bis",
    composer: "Sergei Prokofiev",
    movements: [
      "I. Folk Dance",
      "II. Scene",
      "III. Madrigal",
      "IV. Minuet",
      "V. Masks",
      "VI. Romeo and Juliet (Balcony Scene)",
      "VII. Death of Tybalt"
    ],
    duration_minutes: 28,
  },
  {
    title: "Romeo and Juliet Suite No. 2, Op. 64ter",
    composer: "Sergei Prokofiev",
    movements: [
      "I. The Montagues and the Capulets",
      "II. Juliet – The Young Girl",
      "III. Friar Laurence",
      "IV. Dance",
      "V. Romeo and Juliet Before Parting",
      "VI. Dance of the Maids from the Antilles",
      "VII. Romeo at Juliet's Grave"
    ],
    duration_minutes: 30,
  },
  {
    title: "Peter and the Wolf, Op. 67",
    composer: "Sergei Prokofiev",
    movements: ["Symphonic Fairy Tale for Children"],
    duration_minutes: 25,
  },
  {
    title: "Lieutenant Kijé Suite, Op. 60",
    composer: "Sergei Prokofiev",
    movements: [
      "I. The Birth of Kijé",
      "II. Romance",
      "III. Kijé's Wedding",
      "IV. Troika",
      "V. The Burial of Kijé"
    ],
    duration_minutes: 20,
  },

  // ============================================================
  // IGOR STRAVINSKY
  // ============================================================
  {
    title: "The Firebird Suite (1919 version)",
    composer: "Igor Stravinsky",
    movements: [
      "I. Introduction",
      "II. The Firebird and Its Dance",
      "III. Variation of the Firebird",
      "IV. The Princesses' Round Dance (Khorovod)",
      "V. Infernal Dance of King Kashchei",
      "VI. Berceuse",
      "VII. Finale"
    ],
    duration_minutes: 22,
  },
  {
    title: "Petrushka (1947 revised version)",
    composer: "Igor Stravinsky",
    movements: [
      "I. The Shrovetide Fair",
      "II. Petrushka's Room",
      "III. The Moor's Room",
      "IV. The Shrovetide Fair (Evening)"
    ],
    duration_minutes: 34,
  },
  {
    title: "The Rite of Spring",
    composer: "Igor Stravinsky",
    movements: [
      "Part I – Adoration of the Earth: Introduction",
      "Part I – Augurs of Spring",
      "Part I – Ritual of Abduction",
      "Part I – Spring Rounds",
      "Part I – Ritual of the Rival Tribes",
      "Part I – Procession of the Sage",
      "Part I – Dance of the Earth",
      "Part II – The Sacrifice: Introduction",
      "Part II – Mystic Circles of the Young Girls",
      "Part II – Glorification of the Chosen One",
      "Part II – Evocation of the Ancestors",
      "Part II – Ritual Action of the Ancestors",
      "Part II – Sacrificial Dance"
    ],
    duration_minutes: 33,
  },
  {
    title: "Pulcinella Suite",
    composer: "Igor Stravinsky",
    movements: [
      "I. Sinfonia (Overture)",
      "II. Serenata",
      "III. Scherzino – Allegretto – Andantino",
      "IV. Tarantella",
      "V. Toccata",
      "VI. Gavotta con due variazioni",
      "VII. Duetto",
      "VIII. Minuetto – Finale"
    ],
    duration_minutes: 23,
  },

  // ============================================================
  // CLAUDE DEBUSSY
  // ============================================================
  {
    title: "La Mer",
    composer: "Claude Debussy",
    movements: [
      "I. De l'aube à midi sur la mer",
      "II. Jeux de vagues",
      "III. Dialogue du vent et de la mer"
    ],
    duration_minutes: 24,
  },
  {
    title: "Prélude à l'après-midi d'un faune",
    composer: "Claude Debussy",
    movements: ["Très modéré"],
    duration_minutes: 10,
  },
  {
    title: "Nocturnes",
    composer: "Claude Debussy",
    movements: [
      "I. Nuages",
      "II. Fêtes",
      "III. Sirènes"
    ],
    duration_minutes: 24,
  },

  // ============================================================
  // MAURICE RAVEL
  // ============================================================
  {
    title: "Boléro",
    composer: "Maurice Ravel",
    movements: ["Tempo di Bolero, moderato assai"],
    duration_minutes: 15,
  },
  {
    title: "Daphnis et Chloé, Suite No. 2",
    composer: "Maurice Ravel",
    movements: [
      "I. Lever du jour",
      "II. Pantomime",
      "III. Danse générale"
    ],
    duration_minutes: 17,
  },
  {
    title: "Ma Mère l'Oye (Mother Goose Suite)",
    composer: "Maurice Ravel",
    movements: [
      "I. Pavane de la Belle au bois dormant",
      "II. Petit Poucet",
      "III. Laideronnette, Impératrice des Pagodes",
      "IV. Les entretiens de la Belle et de la Bête",
      "V. Le jardin féerique"
    ],
    duration_minutes: 16,
  },
  {
    title: "Piano Concerto in G major",
    composer: "Maurice Ravel",
    movements: [
      "I. Allegramente",
      "II. Adagio assai",
      "III. Presto"
    ],
    duration_minutes: 22,
  },
  {
    title: "La Valse",
    composer: "Maurice Ravel",
    movements: ["Mouvement de Valse viennoise"],
    duration_minutes: 13,
  },
  {
    title: "Rapsodie espagnole",
    composer: "Maurice Ravel",
    movements: [
      "I. Prélude à la nuit",
      "II. Malagueña",
      "III. Habanera",
      "IV. Feria"
    ],
    duration_minutes: 16,
  },

  // ============================================================
  // HECTOR BERLIOZ
  // ============================================================
  {
    title: "Symphonie fantastique, Op. 14",
    composer: "Hector Berlioz",
    movements: [
      "I. Rêveries – Passions: Largo – Allegro agitato e appassionato assai",
      "II. Un bal: Valse – Allegro non troppo",
      "III. Scène aux champs: Adagio",
      "IV. Marche au supplice: Allegretto non troppo",
      "V. Songe d'une nuit du Sabbat: Larghetto – Allegro"
    ],
    duration_minutes: 50,
  },
  {
    title: "Harold en Italie, Op. 16",
    composer: "Hector Berlioz",
    movements: [
      "I. Harold aux montagnes: Adagio – Allegro",
      "II. Marche de pèlerins: Allegretto",
      "III. Sérénade: Allegro assai – Allegretto",
      "IV. Orgie de brigands: Allegro frenetico"
    ],
    duration_minutes: 40,
  },
  {
    title: "Le Carnaval romain, Op. 9",
    composer: "Hector Berlioz",
    movements: ["Overture: Allegro assai con fuoco"],
    duration_minutes: 9,
  },

  // ============================================================
  // FRANZ LISZT
  // ============================================================
  {
    title: "Les Préludes, S. 97",
    composer: "Franz Liszt",
    movements: ["Symphonic Poem: Andante – Allegro ma non troppo – Allegro marziale animato"],
    duration_minutes: 16,
  },
  {
    title: "Hungarian Rhapsody No. 2 in C-sharp minor, S. 244/2 (Orchestral)",
    composer: "Franz Liszt",
    movements: ["Lento a capriccio – Friska: Vivace"],
    duration_minutes: 12,
  },
  {
    title: "Piano Concerto No. 1 in E-flat major, S. 124",
    composer: "Franz Liszt",
    movements: [
      "I. Allegro maestoso",
      "II. Quasi adagio",
      "III. Allegretto vivace – Allegro animato",
      "IV. Allegro marziale animato"
    ],
    duration_minutes: 19,
  },
  {
    title: "Piano Concerto No. 2 in A major, S. 125",
    composer: "Franz Liszt",
    movements: [
      "I. Adagio sostenuto assai",
      "II. Allegro agitato assai",
      "III. Allegro moderato",
      "IV. Allegro deciso",
      "V. Marziale un poco meno allegro",
      "VI. Allegro animato"
    ],
    duration_minutes: 21,
  },

  // ============================================================
  // EDWARD ELGAR
  // ============================================================
  {
    title: "Enigma Variations, Op. 36",
    composer: "Edward Elgar",
    movements: [
      "Theme: Enigma – Andante",
      "Variation I (C.A.E.): L'istesso tempo",
      "Variation II (H.D.S-P.): Allegro",
      "Variation III (R.B.T.): Allegretto",
      "Variation IV (W.M.B.): Allegro di molto",
      "Variation V (R.P.A.): Moderato",
      "Variation VI (Ysobel): Andantino",
      "Variation VII (Troyte): Presto",
      "Variation VIII (W.N.): Allegretto",
      "Variation IX (Nimrod): Adagio",
      "Variation X (Dorabella): Intermezzo – Allegretto",
      "Variation XI (G.R.S.): Allegro di molto",
      "Variation XII (B.G.N.): Andante",
      "Variation XIII (***): Romanza – Moderato",
      "Variation XIV (E.D.U.): Finale – Allegro"
    ],
    duration_minutes: 30,
  },
  {
    title: "Cello Concerto in E minor, Op. 85",
    composer: "Edward Elgar",
    movements: [
      "I. Adagio – Moderato",
      "II. Lento – Allegro molto",
      "III. Adagio",
      "IV. Allegro – Moderato – Allegro, ma non troppo"
    ],
    duration_minutes: 30,
  },
  {
    title: "Pomp and Circumstance Marches, Op. 39",
    composer: "Edward Elgar",
    movements: [
      "March No. 1 in D major",
      "March No. 2 in A minor",
      "March No. 3 in C minor",
      "March No. 4 in G major",
      "March No. 5 in C major"
    ],
    duration_minutes: 30,
  },

  // ============================================================
  // EDVARD GRIEG
  // ============================================================
  {
    title: "Piano Concerto in A minor, Op. 16",
    composer: "Edvard Grieg",
    movements: [
      "I. Allegro molto moderato",
      "II. Adagio",
      "III. Allegro moderato molto e marcato"
    ],
    duration_minutes: 30,
  },
  {
    title: "Peer Gynt Suite No. 1, Op. 46",
    composer: "Edvard Grieg",
    movements: [
      "I. Morning Mood",
      "II. Åse's Death",
      "III. Anitra's Dance",
      "IV. In the Hall of the Mountain King"
    ],
    duration_minutes: 15,
  },
  {
    title: "Peer Gynt Suite No. 2, Op. 55",
    composer: "Edvard Grieg",
    movements: [
      "I. The Abduction of the Bride – Ingrid's Lament",
      "II. Arabian Dance",
      "III. Peer Gynt's Homecoming",
      "IV. Solveig's Song"
    ],
    duration_minutes: 18,
  },
  {
    title: "Holberg Suite, Op. 40",
    composer: "Edvard Grieg",
    movements: [
      "I. Praeludium: Allegro vivace",
      "II. Sarabande: Andante",
      "III. Gavotte: Allegretto – Musette",
      "IV. Air: Andante religioso",
      "V. Rigaudon: Allegro con brio"
    ],
    duration_minutes: 19,
  },

  // ============================================================
  // NIKOLAI RIMSKY-KORSAKOV
  // ============================================================
  {
    title: "Scheherazade, Op. 35",
    composer: "Nikolai Rimsky-Korsakov",
    movements: [
      "I. The Sea and Sinbad's Ship: Largo e maestoso – Allegro non troppo",
      "II. The Story of the Kalendar Prince: Lento – Andantino – Allegro molto",
      "III. The Young Prince and the Young Princess: Andantino quasi allegretto",
      "IV. Festival at Baghdad – The Sea – Shipwreck: Allegro molto"
    ],
    duration_minutes: 45,
  },
  {
    title: "Capriccio espagnol, Op. 34",
    composer: "Nikolai Rimsky-Korsakov",
    movements: [
      "I. Alborada: Vivo e strepitoso",
      "II. Variazioni: Andante con moto",
      "III. Alborada: Vivo e strepitoso",
      "IV. Scena e canto gitano: Allegretto",
      "V. Fandango asturiano: A tempo"
    ],
    duration_minutes: 16,
  },
  {
    title: "Russian Easter Overture, Op. 36",
    composer: "Nikolai Rimsky-Korsakov",
    movements: ["Overture on Liturgical Themes"],
    duration_minutes: 15,
  },

  // ============================================================
  // MODEST MUSSORGSKY / MAURICE RAVEL
  // ============================================================
  {
    title: "Pictures at an Exhibition (Orchestrated by Ravel)",
    composer: "Modest Mussorgsky",
    movements: [
      "Promenade",
      "I. Gnomus",
      "Promenade",
      "II. Il vecchio castello",
      "Promenade",
      "III. Tuileries",
      "IV. Bydło",
      "Promenade",
      "V. Ballet of the Unhatched Chicks",
      "VI. Samuel Goldenberg and Schmuÿle",
      "Promenade",
      "VII. Limoges – The Market",
      "VIII. Catacombae – Sepulcrum Romanum",
      "Con mortuis in lingua mortua",
      "IX. The Hut on Fowl's Legs (Baba Yaga)",
      "X. The Great Gate of Kiev"
    ],
    duration_minutes: 33,
  },

  // ============================================================
  // BEDŘICH SMETANA
  // ============================================================
  {
    title: "Má Vlast (My Fatherland)",
    composer: "Bedřich Smetana",
    movements: [
      "I. Vyšehrad",
      "II. Vltava (The Moldau)",
      "III. Šárka",
      "IV. Z českých luhů a hájů (From Bohemia's Woods and Fields)",
      "V. Tábor",
      "VI. Blaník"
    ],
    duration_minutes: 75,
  },

  // ============================================================
  // SAMUEL BARBER
  // ============================================================
  {
    title: "Adagio for Strings, Op. 11",
    composer: "Samuel Barber",
    movements: ["Molto adagio"],
    duration_minutes: 8,
  },
  {
    title: "Violin Concerto, Op. 14",
    composer: "Samuel Barber",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Presto in moto perpetuo"
    ],
    duration_minutes: 24,
  },
  {
    title: "Piano Concerto, Op. 38",
    composer: "Samuel Barber",
    movements: [
      "I. Allegro appassionato",
      "II. Canzone: Moderato",
      "III. Allegro molto"
    ],
    duration_minutes: 28,
  },

  // ============================================================
  // AARON COPLAND
  // ============================================================
  {
    title: "Appalachian Spring (Suite)",
    composer: "Aaron Copland",
    movements: [
      "I. Very slowly – Introduction of the characters",
      "II. Fast – Sudden burst of unison strings",
      "III. Moderate – Duo for the Bride and Groom",
      "IV. Fast – The Revivalist and his flock",
      "V. Still faster – Solo dance of the Bride",
      "VI. Very slowly – Transition",
      "VII. Calm and flowing – Scenes of daily activity",
      "VIII. Moderate – Theme and Variations on Simple Gifts"
    ],
    duration_minutes: 25,
  },
  {
    title: "Rodeo: Four Dance Episodes",
    composer: "Aaron Copland",
    movements: [
      "I. Buckaroo Holiday",
      "II. Corral Nocturne",
      "III. Saturday Night Waltz",
      "IV. Hoe-Down"
    ],
    duration_minutes: 20,
  },
  {
    title: "Fanfare for the Common Man",
    composer: "Aaron Copland",
    movements: ["Fanfare"],
    duration_minutes: 3,
  },

  // ============================================================
  // LEONARD BERNSTEIN
  // ============================================================
  {
    title: "Overture to Candide",
    composer: "Leonard Bernstein",
    movements: ["Overture: Allegro molto con brio"],
    duration_minutes: 5,
  },
  {
    title: "Symphonic Dances from West Side Story",
    composer: "Leonard Bernstein",
    movements: [
      "I. Prologue: Allegro moderato",
      "II. Somewhere: Adagio",
      "III. Scherzo",
      "IV. Mambo",
      "V. Cha-Cha",
      "VI. Meeting Scene",
      "VII. Cool Fugue",
      "VIII. Rumble",
      "IX. Finale"
    ],
    duration_minutes: 23,
  },

  // ============================================================
  // RICHARD WAGNER
  // ============================================================
  {
    title: "Tannhäuser: Overture",
    composer: "Richard Wagner",
    movements: ["Overture: Andante maestoso"],
    duration_minutes: 14,
  },
  {
    title: "Lohengrin: Prelude to Act I",
    composer: "Richard Wagner",
    movements: ["Prelude: Adagio"],
    duration_minutes: 9,
  },
  {
    title: "Lohengrin: Prelude to Act III",
    composer: "Richard Wagner",
    movements: ["Prelude: Sehr lebhaft"],
    duration_minutes: 3,
  },
  {
    title: "Die Meistersinger von Nürnberg: Prelude to Act I",
    composer: "Richard Wagner",
    movements: ["Prelude: Sehr mäßig bewegt"],
    duration_minutes: 10,
  },
  {
    title: "Tristan und Isolde: Prelude and Liebestod",
    composer: "Richard Wagner",
    movements: [
      "Prelude: Langsam und schmachtend",
      "Liebestod: Mild und leise"
    ],
    duration_minutes: 18,
  },
  {
    title: "Parsifal: Prelude to Act I",
    composer: "Richard Wagner",
    movements: ["Prelude: Sehr langsam"],
    duration_minutes: 12,
  },
  {
    title: "Der fliegende Holländer: Overture",
    composer: "Richard Wagner",
    movements: ["Overture: Allegro con brio"],
    duration_minutes: 11,
  },
  {
    title: "Die Walküre: Ride of the Valkyries",
    composer: "Richard Wagner",
    movements: ["Lebhaft"],
    duration_minutes: 5,
  },
  {
    title: "Siegfried Idyll",
    composer: "Richard Wagner",
    movements: ["Ruhig bewegt"],
    duration_minutes: 18,
  },

  // ============================================================
  // GIUSEPPE VERDI
  // ============================================================
  {
    title: "La forza del destino: Overture",
    composer: "Giuseppe Verdi",
    movements: ["Overture: Allegro agitato e presto"],
    duration_minutes: 8,
  },
  {
    title: "I vespri siciliani: Overture",
    composer: "Giuseppe Verdi",
    movements: ["Overture: Largo – Allegro agitato"],
    duration_minutes: 10,
  },
  {
    title: "Nabucco: Overture",
    composer: "Giuseppe Verdi",
    movements: ["Overture"],
    duration_minutes: 8,
  },
  {
    title: "Requiem (Messa da Requiem)",
    composer: "Giuseppe Verdi",
    movements: [
      "I. Requiem – Kyrie",
      "II. Dies irae",
      "III. Offertorio: Domine Jesu Christe",
      "IV. Sanctus",
      "V. Agnus Dei",
      "VI. Lux aeterna",
      "VII. Libera me"
    ],
    duration_minutes: 85,
  },

  // ============================================================
  // GIOACHINO ROSSINI
  // ============================================================
  {
    title: "William Tell: Overture",
    composer: "Gioachino Rossini",
    movements: [
      "I. Prelude: Andante",
      "II. Storm: Allegro",
      "III. Ranz des vaches: Andante",
      "IV. Finale: Allegro vivace"
    ],
    duration_minutes: 12,
  },
  {
    title: "The Barber of Seville: Overture",
    composer: "Gioachino Rossini",
    movements: ["Overture: Andante maestoso – Allegro vivace"],
    duration_minutes: 7,
  },
  {
    title: "La gazza ladra: Overture",
    composer: "Gioachino Rossini",
    movements: ["Overture: Maestoso marziale – Allegro"],
    duration_minutes: 10,
  },
  {
    title: "Semiramide: Overture",
    composer: "Gioachino Rossini",
    movements: ["Overture: Allegro vivace"],
    duration_minutes: 12,
  },
  {
    title: "L'Italiana in Algeri: Overture",
    composer: "Gioachino Rossini",
    movements: ["Overture: Andante – Allegro"],
    duration_minutes: 8,
  },

  // ============================================================
  // GEORGES BIZET
  // ============================================================
  {
    title: "Carmen Suite No. 1",
    composer: "Georges Bizet",
    movements: [
      "I. Prélude",
      "II. Aragonaise",
      "III. Intermezzo",
      "IV. Séguedille",
      "V. Les Dragons d'Alcala",
      "VI. Les Toréadors"
    ],
    duration_minutes: 13,
  },
  {
    title: "Carmen Suite No. 2",
    composer: "Georges Bizet",
    movements: [
      "I. Marche des contrebandiers",
      "II. Habanera",
      "III. Nocturne",
      "IV. Chanson du Toréador",
      "V. La Garde montante",
      "VI. Danse bohème"
    ],
    duration_minutes: 14,
  },
  {
    title: "L'Arlésienne Suite No. 1",
    composer: "Georges Bizet",
    movements: [
      "I. Prélude: Allegro deciso",
      "II. Minuetto: Allegro giocoso",
      "III. Adagietto: Adagio",
      "IV. Carillon: Allegro moderato"
    ],
    duration_minutes: 16,
  },
  {
    title: "L'Arlésienne Suite No. 2",
    composer: "Georges Bizet",
    movements: [
      "I. Pastorale: Andante sostenuto",
      "II. Intermezzo: Andante moderato",
      "III. Menuet: Andantino quasi allegretto",
      "IV. Farandole: Allegro deciso – Allegro vivo e deciso"
    ],
    duration_minutes: 17,
  },
  {
    title: "Symphony in C major",
    composer: "Georges Bizet",
    movements: [
      "I. Allegro vivo",
      "II. Adagio",
      "III. Scherzo: Allegro vivace",
      "IV. Finale: Allegro vivace"
    ],
    duration_minutes: 26,
  },

  // ============================================================
  // GUSTAV HOLST
  // ============================================================
  {
    title: "The Planets, Op. 32",
    composer: "Gustav Holst",
    movements: [
      "I. Mars, the Bringer of War: Allegro",
      "II. Venus, the Bringer of Peace: Adagio",
      "III. Mercury, the Winged Messenger: Vivace",
      "IV. Jupiter, the Bringer of Jollity: Allegro giocoso",
      "V. Saturn, the Bringer of Old Age: Adagio",
      "VI. Uranus, the Magician: Allegro",
      "VII. Neptune, the Mystic: Andante"
    ],
    duration_minutes: 50,
  },

  // ============================================================
  // OTTORINO RESPIGHI
  // ============================================================
  {
    title: "Pines of Rome",
    composer: "Ottorino Respighi",
    movements: [
      "I. I pini di Villa Borghese",
      "II. Pini presso una catacomba",
      "III. I pini del Gianicolo",
      "IV. I pini della Via Appia"
    ],
    duration_minutes: 22,
  },
  {
    title: "Fountains of Rome",
    composer: "Ottorino Respighi",
    movements: [
      "I. La fontana di Valle Giulia all'alba",
      "II. La fontana del Tritone al mattino",
      "III. La fontana di Trevi al meriggio",
      "IV. La fontana di Villa Medici al tramonto"
    ],
    duration_minutes: 16,
  },
  {
    title: "Roman Festivals",
    composer: "Ottorino Respighi",
    movements: [
      "I. Circenses",
      "II. Il Giubileo",
      "III. L'Ottobrata",
      "IV. La Befana"
    ],
    duration_minutes: 24,
  },

  // ============================================================
  // BÉLA BARTÓK
  // ============================================================
  {
    title: "Concerto for Orchestra, Sz. 116",
    composer: "Béla Bartók",
    movements: [
      "I. Introduzione: Andante non troppo – Allegro vivace",
      "II. Giuoco delle coppie: Allegretto scherzando",
      "III. Elegia: Andante non troppo",
      "IV. Intermezzo interrotto: Allegretto",
      "V. Finale: Pesante – Presto"
    ],
    duration_minutes: 37,
  },
  {
    title: "Music for Strings, Percussion and Celesta, Sz. 106",
    composer: "Béla Bartók",
    movements: [
      "I. Andante tranquillo",
      "II. Allegro",
      "III. Adagio",
      "IV. Allegro molto"
    ],
    duration_minutes: 28,
  },
  {
    title: "Piano Concerto No. 3, Sz. 119",
    composer: "Béla Bartók",
    movements: [
      "I. Allegretto",
      "II. Adagio religioso",
      "III. Allegro vivace"
    ],
    duration_minutes: 25,
  },

  // ============================================================
  // JOHN ADAMS
  // ============================================================
  {
    title: "Short Ride in a Fast Machine",
    composer: "John Adams",
    movements: ["Fanfare: Delicato e staccato"],
    duration_minutes: 4,
  },
  {
    title: "The Chairman Dances",
    composer: "John Adams",
    movements: ["Foxtrot for Orchestra"],
    duration_minutes: 13,
  },

  // ============================================================
  // GEORGE GERSHWIN
  // ============================================================
  {
    title: "Rhapsody in Blue",
    composer: "George Gershwin",
    movements: ["Molto moderato – Più mosso – Meno mosso – Grandioso"],
    duration_minutes: 16,
  },
  {
    title: "An American in Paris",
    composer: "George Gershwin",
    movements: ["Allegretto grazioso – Andante ma con ritmo deciso"],
    duration_minutes: 18,
  },
  {
    title: "Piano Concerto in F major",
    composer: "George Gershwin",
    movements: [
      "I. Allegro",
      "II. Adagio – Andante con moto",
      "III. Allegro agitato"
    ],
    duration_minutes: 30,
  },

  // ============================================================
  // CAMILLE SAINT-SAËNS
  // ============================================================
  {
    title: "Symphony No. 3 in C minor, Op. 78 \"Organ\"",
    composer: "Camille Saint-Saëns",
    movements: [
      "I. Adagio – Allegro moderato – Poco adagio",
      "II. Allegro moderato – Presto – Maestoso – Allegro"
    ],
    duration_minutes: 35,
  },
  {
    title: "Piano Concerto No. 2 in G minor, Op. 22",
    composer: "Camille Saint-Saëns",
    movements: [
      "I. Andante sostenuto",
      "II. Allegro scherzando",
      "III. Presto"
    ],
    duration_minutes: 23,
  },
  {
    title: "Cello Concerto No. 1 in A minor, Op. 33",
    composer: "Camille Saint-Saëns",
    movements: [
      "I. Allegro non troppo",
      "II. Allegretto con moto",
      "III. Allegro non troppo"
    ],
    duration_minutes: 19,
  },
  {
    title: "The Carnival of the Animals",
    composer: "Camille Saint-Saëns",
    movements: [
      "I. Introduction and Royal March of the Lion",
      "II. Hens and Roosters",
      "III. Wild Asses (Swift Animals)",
      "IV. Tortoises",
      "V. The Elephant",
      "VI. Kangaroos",
      "VII. Aquarium",
      "VIII. Characters with Long Ears",
      "IX. The Cuckoo in the Depths of the Woods",
      "X. Aviary",
      "XI. Pianists",
      "XII. Fossils",
      "XIII. The Swan",
      "XIV. Finale"
    ],
    duration_minutes: 25,
  },
  {
    title: "Danse macabre, Op. 40",
    composer: "Camille Saint-Saëns",
    movements: ["Symphonic Poem: Mouvement modéré de Valse"],
    duration_minutes: 7,
  },

  // ============================================================
  // CÉSAR FRANCK
  // ============================================================
  {
    title: "Symphony in D minor, FWV 48",
    composer: "César Franck",
    movements: [
      "I. Lento – Allegro non troppo",
      "II. Allegretto",
      "III. Allegro non troppo"
    ],
    duration_minutes: 38,
  },

  // ============================================================
  // GABRIEL FAURÉ
  // ============================================================
  {
    title: "Pavane, Op. 50",
    composer: "Gabriel Fauré",
    movements: ["Andante molto moderato"],
    duration_minutes: 6,
  },
  {
    title: "Requiem, Op. 48",
    composer: "Gabriel Fauré",
    movements: [
      "I. Introït et Kyrie",
      "II. Offertoire",
      "III. Sanctus",
      "IV. Pie Jesu",
      "V. Agnus Dei",
      "VI. Libera me",
      "VII. In Paradisum"
    ],
    duration_minutes: 35,
  },
  {
    title: "Pelléas et Mélisande Suite, Op. 80",
    composer: "Gabriel Fauré",
    movements: [
      "I. Prélude",
      "II. Fileuse (The Spinner)",
      "III. Sicilienne",
      "IV. La Mort de Mélisande"
    ],
    duration_minutes: 18,
  },

  // ============================================================
  // ERICH WOLFGANG KORNGOLD
  // ============================================================
  {
    title: "Violin Concerto in D major, Op. 35",
    composer: "Erich Wolfgang Korngold",
    movements: [
      "I. Moderato nobile",
      "II. Romance: Andante",
      "III. Finale: Allegro assai vivace"
    ],
    duration_minutes: 24,
  },

  // ============================================================
  // WILLIAM WALTON
  // ============================================================
  {
    title: "Viola Concerto",
    composer: "William Walton",
    movements: [
      "I. Andante comodo",
      "II. Vivo, con molto preciso",
      "III. Allegro moderato"
    ],
    duration_minutes: 26,
  },
  {
    title: "Symphony No. 1 in B-flat minor",
    composer: "William Walton",
    movements: [
      "I. Allegro assai",
      "II. Scherzo: Presto con malizia",
      "III. Andante con malinconia",
      "IV. Maestoso – Allegro brioso – Vivacissimo"
    ],
    duration_minutes: 43,
  },

  // ============================================================
  // RALPH VAUGHAN WILLIAMS
  // ============================================================
  {
    title: "Fantasia on a Theme by Thomas Tallis",
    composer: "Ralph Vaughan Williams",
    movements: ["Largo sostenuto – Allegro – Largamente – Adagio"],
    duration_minutes: 16,
  },
  {
    title: "The Lark Ascending",
    composer: "Ralph Vaughan Williams",
    movements: ["Andante sostenuto – Allegretto tranquillo – Allegro"],
    duration_minutes: 15,
  },
  {
    title: "Symphony No. 2 \"A London Symphony\"",
    composer: "Ralph Vaughan Williams",
    movements: [
      "I. Lento – Allegro risoluto",
      "II. Lento",
      "III. Scherzo (Nocturne): Allegro vivace",
      "IV. Andante con moto – Maestoso alla marcia – Allegro – Epilogue: Andante sostenuto"
    ],
    duration_minutes: 42,
  },
  {
    title: "Symphony No. 5 in D major",
    composer: "Ralph Vaughan Williams",
    movements: [
      "I. Preludio: Moderato",
      "II. Scherzo: Presto misterioso",
      "III. Romanza: Lento",
      "IV. Passacaglia: Moderato"
    ],
    duration_minutes: 35,
  },

  // ============================================================
  // CARL NIELSEN
  // ============================================================
  {
    title: "Symphony No. 4, Op. 29 \"The Inextinguishable\"",
    composer: "Carl Nielsen",
    movements: [
      "I. Allegro",
      "II. Poco allegretto",
      "III. Poco adagio quasi andante",
      "IV. Allegro"
    ],
    duration_minutes: 35,
  },
  {
    title: "Symphony No. 5, Op. 50",
    composer: "Carl Nielsen",
    movements: [
      "I. Tempo giusto – Adagio",
      "II. Allegro – Presto – Andante un poco tranquillo – Allegro"
    ],
    duration_minutes: 35,
  },

  // ============================================================
  // ADDITIONAL BEETHOVEN
  // ============================================================
  {
    title: "Romance No. 1 for Violin and Orchestra in G major, Op. 40",
    composer: "Ludwig van Beethoven",
    movements: ["Andante"],
    duration_minutes: 8,
  },
  {
    title: "Romance No. 2 for Violin and Orchestra in F major, Op. 50",
    composer: "Ludwig van Beethoven",
    movements: ["Adagio cantabile"],
    duration_minutes: 9,
  },
  {
    title: "The Creatures of Prometheus Overture, Op. 43",
    composer: "Ludwig van Beethoven",
    movements: ["Overture: Adagio – Allegro molto con brio"],
    duration_minutes: 5,
  },
  {
    title: "Wellington's Victory, Op. 91",
    composer: "Ludwig van Beethoven",
    movements: [
      "Part I: Battle",
      "Part II: Victory Symphony"
    ],
    duration_minutes: 15,
  },
  {
    title: "Mass in C major, Op. 86",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Kyrie: Andante con moto",
      "II. Gloria: Allegro con brio",
      "III. Credo: Allegro con brio",
      "IV. Sanctus: Adagio",
      "V. Agnus Dei: Poco andante"
    ],
    duration_minutes: 45,
  },
  {
    title: "Missa Solemnis in D major, Op. 123",
    composer: "Ludwig van Beethoven",
    movements: [
      "I. Kyrie: Assai sostenuto",
      "II. Gloria: Allegro vivace",
      "III. Credo: Allegro ma non troppo",
      "IV. Sanctus: Adagio",
      "V. Agnus Dei: Adagio"
    ],
    duration_minutes: 80,
  },

  // ============================================================
  // ADDITIONAL MOZART
  // ============================================================
  {
    title: "Piano Concerto No. 14 in E-flat major, K. 449",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro vivace",
      "II. Andantino",
      "III. Allegro ma non troppo"
    ],
    duration_minutes: 23,
  },
  {
    title: "Piano Concerto No. 15 in B-flat major, K. 450",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Allegro"
    ],
    duration_minutes: 24,
  },
  {
    title: "Piano Concerto No. 16 in D major, K. 451",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro assai",
      "II. Andante",
      "III. Allegro di molto"
    ],
    duration_minutes: 25,
  },
  {
    title: "Piano Concerto No. 18 in B-flat major, K. 456",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro vivace",
      "II. Andante un poco sostenuto",
      "III. Allegro vivace"
    ],
    duration_minutes: 28,
  },
  {
    title: "Piano Concerto No. 19 in F major, K. 459",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro vivace",
      "II. Allegretto",
      "III. Allegro assai"
    ],
    duration_minutes: 28,
  },
  {
    title: "Piano Concerto No. 22 in E-flat major, K. 482",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Allegro"
    ],
    duration_minutes: 33,
  },
  {
    title: "Piano Concerto No. 26 in D major, K. 537 \"Coronation\"",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Larghetto",
      "III. Allegretto"
    ],
    duration_minutes: 30,
  },
  {
    title: "Concerto for Flute and Harp in C major, K. 299",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Andantino",
      "III. Rondeau: Allegro"
    ],
    duration_minutes: 28,
  },
  {
    title: "Bassoon Concerto in B-flat major, K. 191",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Andante ma adagio",
      "III. Rondo: Tempo di Menuetto"
    ],
    duration_minutes: 18,
  },
  {
    title: "Oboe Concerto in C major, K. 314",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro aperto",
      "II. Adagio non troppo",
      "III. Rondo: Allegretto"
    ],
    duration_minutes: 21,
  },
  {
    title: "Exsultate, jubilate, K. 165",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro: Exsultate, jubilate",
      "II. Recitative: Fulget amica dies",
      "III. Andante: Tu virginum corona",
      "IV. Allegro: Alleluja"
    ],
    duration_minutes: 15,
  },
  {
    title: "Ave verum corpus, K. 618",
    composer: "Wolfgang Amadeus Mozart",
    movements: ["Adagio"],
    duration_minutes: 3,
  },
  {
    title: "Divertimento in D major, K. 136",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Presto"
    ],
    duration_minutes: 13,
  },
  {
    title: "Mass in C minor, K. 427 \"Great\"",
    composer: "Wolfgang Amadeus Mozart",
    movements: [
      "I. Kyrie",
      "II. Gloria",
      "III. Credo",
      "IV. Sanctus",
      "V. Benedictus"
    ],
    duration_minutes: 55,
  },

  // ============================================================
  // ADDITIONAL HAYDN
  // ============================================================
  {
    title: "Symphony No. 48 in C major \"Maria Theresia\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Allegro",
      "II. Adagio",
      "III. Menuetto: Allegretto",
      "IV. Finale: Allegro"
    ],
    duration_minutes: 25,
  },
  {
    title: "Symphony No. 49 in F minor \"La Passione\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio",
      "II. Allegro di molto",
      "III. Menuetto",
      "IV. Finale: Presto"
    ],
    duration_minutes: 24,
  },
  {
    title: "Symphony No. 53 in D major \"Imperial\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Largo maestoso – Vivace",
      "II. Andante",
      "III. Menuetto",
      "IV. Finale: Capriccio – Moderato"
    ],
    duration_minutes: 23,
  },
  {
    title: "Symphony No. 59 in A major \"Fire\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Presto",
      "II. Andante o più tosto allegretto",
      "III. Menuetto",
      "IV. Allegro assai"
    ],
    duration_minutes: 20,
  },
  {
    title: "Symphony No. 60 in C major \"Il Distratto\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Allegro di molto",
      "II. Andante",
      "III. Menuetto",
      "IV. Presto",
      "V. Adagio",
      "VI. Finale: Prestissimo"
    ],
    duration_minutes: 24,
  },
  {
    title: "Symphony No. 73 in D major \"La Chasse\"",
    composer: "Joseph Haydn",
    movements: [
      "I. Adagio – Allegro",
      "II. Andante",
      "III. Menuetto: Allegretto",
      "IV. La Chasse: Presto"
    ],
    duration_minutes: 22,
  },
  {
    title: "Piano Concerto in D major, Hob. XVIII:11",
    composer: "Joseph Haydn",
    movements: [
      "I. Vivace",
      "II. Un poco adagio",
      "III. Rondo all'Ungarese: Allegro assai"
    ],
    duration_minutes: 19,
  },

  // ============================================================
  // ADDITIONAL BACH
  // ============================================================
  {
    title: "Harpsichord Concerto No. 1 in D minor, BWV 1052",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Allegro",
      "II. Adagio",
      "III. Allegro"
    ],
    duration_minutes: 22,
  },
  {
    title: "Harpsichord Concerto No. 4 in A major, BWV 1055",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Allegro",
      "II. Larghetto",
      "III. Allegro ma non tanto"
    ],
    duration_minutes: 14,
  },
  {
    title: "Harpsichord Concerto No. 5 in F minor, BWV 1056",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Allegro",
      "II. Largo",
      "III. Presto"
    ],
    duration_minutes: 11,
  },
  {
    title: "Concerto for Two Harpsichords in C minor, BWV 1060",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. Allegro",
      "II. Adagio",
      "III. Allegro"
    ],
    duration_minutes: 15,
  },
  {
    title: "Concerto for Two Harpsichords in C major, BWV 1061",
    composer: "Johann Sebastian Bach",
    movements: [
      "I. [Allegro]",
      "II. Adagio ovvero Largo",
      "III. Fuga"
    ],
    duration_minutes: 18,
  },

  // ============================================================
  // ADDITIONAL VIVALDI
  // ============================================================
  {
    title: "Concerto for Two Trumpets in C major, RV 537",
    composer: "Antonio Vivaldi",
    movements: [
      "I. Allegro",
      "II. Largo",
      "III. Allegro"
    ],
    duration_minutes: 7,
  },
  {
    title: "Concerto for Four Violins in B minor, Op. 3 No. 10, RV 580",
    composer: "Antonio Vivaldi",
    movements: [
      "I. Allegro",
      "II. Largo – Larghetto",
      "III. Allegro"
    ],
    duration_minutes: 11,
  },
  {
    title: "Concerto in D minor for Two Violins and Cello, Op. 3 No. 11, RV 565",
    composer: "Antonio Vivaldi",
    movements: [
      "I. Allegro – Adagio e spiccato – Allegro",
      "II. Largo e spiccato",
      "III. Allegro"
    ],
    duration_minutes: 10,
  },
  {
    title: "Cello Concerto in A minor, RV 418",
    composer: "Antonio Vivaldi",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Allegro"
    ],
    duration_minutes: 11,
  },
  {
    title: "Flute Concerto in D major, Op. 10 No. 3 \"Il Gardellino\", RV 428",
    composer: "Antonio Vivaldi",
    movements: [
      "I. Allegro",
      "II. Cantabile",
      "III. Allegro"
    ],
    duration_minutes: 10,
  },
  {
    title: "Gloria in D major, RV 589",
    composer: "Antonio Vivaldi",
    movements: [
      "I. Gloria in excelsis Deo",
      "II. Et in terra pax",
      "III. Laudamus te",
      "IV. Gratias agimus tibi",
      "V. Propter magnam gloriam",
      "VI. Domine Deus",
      "VII. Domine Fili unigenite",
      "VIII. Domine Deus, Agnus Dei",
      "IX. Qui tollis peccata mundi",
      "X. Qui sedes ad dexteram",
      "XI. Quoniam tu solus sanctus",
      "XII. Cum Sancto Spiritu"
    ],
    duration_minutes: 30,
  },

  // ============================================================
  // ADDITIONAL HANDEL
  // ============================================================
  {
    title: "Messiah, HWV 56 (Orchestral Highlights)",
    composer: "George Frideric Handel",
    movements: [
      "Overture: Grave – Allegro moderato",
      "Pifa (Pastoral Symphony)",
      "Hallelujah Chorus",
      "Worthy is the Lamb – Amen"
    ],
    duration_minutes: 25,
  },
  {
    title: "Organ Concerto in B-flat major, Op. 4 No. 2, HWV 290",
    composer: "George Frideric Handel",
    movements: [
      "I. A tempo ordinario e staccato",
      "II. Allegro",
      "III. Adagio e staccato",
      "IV. Allegro ma non presto"
    ],
    duration_minutes: 13,
  },
  {
    title: "Solomon: Arrival of the Queen of Sheba, HWV 67",
    composer: "George Frideric Handel",
    movements: ["Allegro"],
    duration_minutes: 3,
  },

  // ============================================================
  // ADDITIONAL TCHAIKOVSKY
  // ============================================================
  {
    title: "Manfred Symphony, Op. 58",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Lento lugubre – Moderato con moto – Andante",
      "II. Vivace con spirito",
      "III. Andante con moto",
      "IV. Allegro con fuoco"
    ],
    duration_minutes: 55,
  },
  {
    title: "Capriccio italien, Op. 45",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: ["Andante un poco rubato – Allegro moderato – Presto"],
    duration_minutes: 15,
  },
  {
    title: "Marche slave, Op. 31",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: ["Moderato in modo di marcia funebre"],
    duration_minutes: 10,
  },
  {
    title: "Francesca da Rimini, Op. 32",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: ["Andante cantabile – Allegro vivo – Andante cantabile – Allegro vivo"],
    duration_minutes: 24,
  },
  {
    title: "Piano Concerto No. 2 in G major, Op. 44",
    composer: "Pyotr Ilyich Tchaikovsky",
    movements: [
      "I. Allegro brillante e molto vivace",
      "II. Andante non troppo",
      "III. Allegro con fuoco"
    ],
    duration_minutes: 38,
  },

  // ============================================================
  // ADDITIONAL BRAHMS
  // ============================================================
  {
    title: "Serenade No. 1 in D major, Op. 11",
    composer: "Johannes Brahms",
    movements: [
      "I. Allegro molto",
      "II. Scherzo: Allegro non troppo",
      "III. Adagio non troppo",
      "IV. Menuetto I & II",
      "V. Scherzo: Allegro",
      "VI. Rondo: Allegro"
    ],
    duration_minutes: 48,
  },
  {
    title: "Serenade No. 2 in A major, Op. 16",
    composer: "Johannes Brahms",
    movements: [
      "I. Allegro moderato",
      "II. Scherzo: Vivace",
      "III. Adagio non troppo",
      "IV. Quasi Menuetto",
      "V. Rondo: Allegro"
    ],
    duration_minutes: 33,
  },
  {
    title: "Alto Rhapsody, Op. 53",
    composer: "Johannes Brahms",
    movements: ["Adagio – Poco andante – Adagio"],
    duration_minutes: 13,
  },
  {
    title: "Nänie, Op. 82",
    composer: "Johannes Brahms",
    movements: ["Andante"],
    duration_minutes: 13,
  },

  // ============================================================
  // ADDITIONAL DVOŘÁK
  // ============================================================
  {
    title: "Symphony No. 6 in D major, Op. 60",
    composer: "Antonín Dvořák",
    movements: [
      "I. Allegro non tanto",
      "II. Adagio",
      "III. Scherzo (Furiant): Presto",
      "IV. Finale: Allegro con spirito"
    ],
    duration_minutes: 40,
  },
  {
    title: "Piano Concerto in G minor, Op. 33",
    composer: "Antonín Dvořák",
    movements: [
      "I. Allegro agitato",
      "II. Andante sostenuto",
      "III. Finale: Allegro con fuoco"
    ],
    duration_minutes: 40,
  },
  {
    title: "Czech Suite, Op. 39",
    composer: "Antonín Dvořák",
    movements: [
      "I. Preludium: Pastorale – Allegro",
      "II. Polka: Allegretto grazioso",
      "III. Sousedská (Minuet): Allegro giusto",
      "IV. Romance: Andante con moto",
      "V. Finale (Furiant): Presto"
    ],
    duration_minutes: 22,
  },
  {
    title: "Scherzo capriccioso, Op. 66",
    composer: "Antonín Dvořák",
    movements: ["Allegro con fuoco"],
    duration_minutes: 13,
  },
  {
    title: "The Wood Dove, Op. 110",
    composer: "Antonín Dvořák",
    movements: ["Symphonic Poem: Andante – Allegro – Andante"],
    duration_minutes: 20,
  },
  {
    title: "Othello Overture, Op. 93",
    composer: "Antonín Dvořák",
    movements: ["Overture: Lento maestoso – Allegro con brio"],
    duration_minutes: 14,
  },

  // ============================================================
  // ADDITIONAL SCHUBERT
  // ============================================================
  {
    title: "Symphony No. 1 in D major, D. 82",
    composer: "Franz Schubert",
    movements: [
      "I. Adagio – Allegro vivace",
      "II. Andante",
      "III. Menuetto: Allegro",
      "IV. Allegro vivace"
    ],
    duration_minutes: 27,
  },
  {
    title: "Symphony No. 2 in B-flat major, D. 125",
    composer: "Franz Schubert",
    movements: [
      "I. Largo – Allegro vivace",
      "II. Andante",
      "III. Menuetto: Allegro vivace",
      "IV. Presto vivace"
    ],
    duration_minutes: 28,
  },
  {
    title: "Symphony No. 6 in C major, D. 589 \"Little C major\"",
    composer: "Franz Schubert",
    movements: [
      "I. Adagio – Allegro",
      "II. Andante",
      "III. Scherzo: Presto – Più lento",
      "IV. Allegro moderato"
    ],
    duration_minutes: 28,
  },
  {
    title: "Incidental Music to Rosamunde, D. 797",
    composer: "Franz Schubert",
    movements: [
      "Entr'acte No. 1: Allegro molto moderato",
      "Entr'acte No. 2: Andantino",
      "Entr'acte No. 3: Andantino",
      "Ballet Music No. 1: Allegro moderato",
      "Ballet Music No. 2: Andantino"
    ],
    duration_minutes: 25,
  },

  // ============================================================
  // ADDITIONAL SCHUMANN
  // ============================================================
  {
    title: "Overture, Scherzo and Finale, Op. 52",
    composer: "Robert Schumann",
    movements: [
      "I. Overture: Andante con moto – Allegro",
      "II. Scherzo: Vivo",
      "III. Finale: Allegro molto vivace"
    ],
    duration_minutes: 18,
  },
  {
    title: "Konzertstück for Four Horns and Orchestra, Op. 86",
    composer: "Robert Schumann",
    movements: [
      "I. Lebhaft",
      "II. Romanze: Ziemlich langsam, doch nicht schleppend",
      "III. Sehr lebhaft"
    ],
    duration_minutes: 18,
  },
  {
    title: "Violin Concerto in D minor, WoO 23",
    composer: "Robert Schumann",
    movements: [
      "I. In kräftigem, nicht zu schnellem Tempo",
      "II. Langsam",
      "III. Lebhaft, doch nicht schnell"
    ],
    duration_minutes: 30,
  },
  {
    title: "Manfred Overture, Op. 115",
    composer: "Robert Schumann",
    movements: ["Overture: Rasch – Langsam"],
    duration_minutes: 12,
  },

  // ============================================================
  // ADDITIONAL MENDELSSOHN
  // ============================================================
  {
    title: "Symphony No. 1 in C minor, Op. 11",
    composer: "Felix Mendelssohn",
    movements: [
      "I. Allegro di molto",
      "II. Andante",
      "III. Menuetto: Allegro molto",
      "IV. Allegro con fuoco"
    ],
    duration_minutes: 28,
  },
  {
    title: "Symphony No. 2 in B-flat major, Op. 52 \"Lobgesang\"",
    composer: "Felix Mendelssohn",
    movements: [
      "I. Sinfonia: Maestoso con moto – Allegro",
      "II. Sinfonia: Allegretto un poco agitato",
      "III. Sinfonia: Adagio religioso",
      "IV. Cantata: Alles was Odem hat, lobe den Herrn"
    ],
    duration_minutes: 65,
  },
  {
    title: "Piano Concerto No. 1 in G minor, Op. 25",
    composer: "Felix Mendelssohn",
    movements: [
      "I. Molto allegro con fuoco",
      "II. Andante",
      "III. Presto – Molto allegro e vivace"
    ],
    duration_minutes: 19,
  },
  {
    title: "Piano Concerto No. 2 in D minor, Op. 40",
    composer: "Felix Mendelssohn",
    movements: [
      "I. Allegro appassionato",
      "II. Adagio – Molto sostenuto",
      "III. Finale: Presto scherzando"
    ],
    duration_minutes: 22,
  },
  {
    title: "Calm Sea and Prosperous Voyage, Overture, Op. 27",
    composer: "Felix Mendelssohn",
    movements: ["Overture: Adagio – Molto allegro e vivace"],
    duration_minutes: 12,
  },
  {
    title: "Ruy Blas, Overture, Op. 95",
    composer: "Felix Mendelssohn",
    movements: ["Overture: Lento – Allegro molto"],
    duration_minutes: 8,
  },

  // ============================================================
  // ADDITIONAL SIBELIUS
  // ============================================================
  {
    title: "Symphony No. 3 in C major, Op. 52",
    composer: "Jean Sibelius",
    movements: [
      "I. Allegro moderato",
      "II. Andantino con moto, quasi allegretto",
      "III. Moderato – Allegro (ma non tanto)"
    ],
    duration_minutes: 28,
  },
  {
    title: "Symphony No. 4 in A minor, Op. 63",
    composer: "Jean Sibelius",
    movements: [
      "I. Tempo molto moderato, quasi adagio",
      "II. Allegro molto vivace",
      "III. Il tempo largo",
      "IV. Allegro"
    ],
    duration_minutes: 35,
  },
  {
    title: "Symphony No. 6 in D minor, Op. 104",
    composer: "Jean Sibelius",
    movements: [
      "I. Allegro molto moderato",
      "II. Allegretto moderato",
      "III. Poco vivace",
      "IV. Allegro molto"
    ],
    duration_minutes: 28,
  },
  {
    title: "Tapiola, Op. 112",
    composer: "Jean Sibelius",
    movements: ["Largamente – Allegro moderato"],
    duration_minutes: 19,
  },
  {
    title: "Karelia Suite, Op. 11",
    composer: "Jean Sibelius",
    movements: [
      "I. Intermezzo: Moderato",
      "II. Ballade: Tempo di menuetto",
      "III. Alla marcia: Moderato"
    ],
    duration_minutes: 14,
  },
  {
    title: "The Swan of Tuonela, Op. 22 No. 2",
    composer: "Jean Sibelius",
    movements: ["Andante molto sostenuto"],
    duration_minutes: 9,
  },
  {
    title: "En Saga, Op. 9",
    composer: "Jean Sibelius",
    movements: ["Tone Poem"],
    duration_minutes: 19,
  },

  // ============================================================
  // ADDITIONAL RACHMANINOFF
  // ============================================================
  {
    title: "Piano Concerto No. 1 in F-sharp minor, Op. 1",
    composer: "Sergei Rachmaninoff",
    movements: [
      "I. Vivace",
      "II. Andante",
      "III. Allegro vivace"
    ],
    duration_minutes: 25,
  },
  {
    title: "Piano Concerto No. 4 in G minor, Op. 40",
    composer: "Sergei Rachmaninoff",
    movements: [
      "I. Allegro vivace",
      "II. Largo",
      "III. Allegro vivace"
    ],
    duration_minutes: 24,
  },
  {
    title: "Symphony No. 1 in D minor, Op. 13",
    composer: "Sergei Rachmaninoff",
    movements: [
      "I. Grave – Allegro ma non troppo",
      "II. Allegro animato",
      "III. Larghetto",
      "IV. Allegro con fuoco"
    ],
    duration_minutes: 43,
  },
  {
    title: "Symphony No. 3 in A minor, Op. 44",
    composer: "Sergei Rachmaninoff",
    movements: [
      "I. Lento – Allegro moderato",
      "II. Adagio ma non troppo",
      "III. Allegro"
    ],
    duration_minutes: 40,
  },
  {
    title: "The Isle of the Dead, Op. 29",
    composer: "Sergei Rachmaninoff",
    movements: ["Lento – Tranquillo"],
    duration_minutes: 20,
  },
  {
    title: "Vocalise, Op. 34 No. 14 (Orchestral version)",
    composer: "Sergei Rachmaninoff",
    movements: ["Lentamente. Molto cantabile"],
    duration_minutes: 6,
  },

  // ============================================================
  // ADDITIONAL SHOSTAKOVICH
  // ============================================================
  {
    title: "Symphony No. 4 in C minor, Op. 43",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Allegretto poco moderato",
      "II. Moderato con moto",
      "III. Largo – Allegro"
    ],
    duration_minutes: 62,
  },
  {
    title: "Symphony No. 6 in B minor, Op. 54",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Largo",
      "II. Allegro",
      "III. Presto"
    ],
    duration_minutes: 33,
  },
  {
    title: "Symphony No. 8 in C minor, Op. 65",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Adagio – Allegro non troppo",
      "II. Allegretto",
      "III. Allegro non troppo",
      "IV. Largo",
      "V. Allegretto"
    ],
    duration_minutes: 65,
  },
  {
    title: "Symphony No. 11 in G minor, Op. 103 \"The Year 1905\"",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. The Palace Square: Adagio",
      "II. The 9th of January: Allegro",
      "III. Eternal Memory: Adagio",
      "IV. The Tocsin: Allegro non troppo"
    ],
    duration_minutes: 60,
  },
  {
    title: "Symphony No. 15 in A major, Op. 141",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Allegretto",
      "II. Adagio – Largo",
      "III. Allegretto",
      "IV. Adagio – Allegretto"
    ],
    duration_minutes: 45,
  },
  {
    title: "Piano Concerto No. 1 in C minor, Op. 35",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Allegro moderato – Allegro vivace",
      "II. Lento",
      "III. Moderato",
      "IV. Allegro con brio"
    ],
    duration_minutes: 22,
  },
  {
    title: "Cello Concerto No. 2 in G major, Op. 126",
    composer: "Dmitri Shostakovich",
    movements: [
      "I. Largo",
      "II. Allegretto",
      "III. Allegretto"
    ],
    duration_minutes: 35,
  },

  // ============================================================
  // ADDITIONAL PROKOFIEV
  // ============================================================
  {
    title: "Symphony No. 3 in C minor, Op. 44",
    composer: "Sergei Prokofiev",
    movements: [
      "I. Moderato – Allegro agitato",
      "II. Andante",
      "III. Allegro agitato",
      "IV. Andante mosso – Allegro moderato"
    ],
    duration_minutes: 33,
  },
  {
    title: "Symphony No. 7 in C-sharp minor, Op. 131",
    composer: "Sergei Prokofiev",
    movements: [
      "I. Moderato",
      "II. Allegretto",
      "III. Andante espressivo",
      "IV. Vivace"
    ],
    duration_minutes: 30,
  },
  {
    title: "Piano Concerto No. 1 in D-flat major, Op. 10",
    composer: "Sergei Prokofiev",
    movements: ["Allegro brioso – Andante assai – Allegro scherzando"],
    duration_minutes: 15,
  },
  {
    title: "Scythian Suite, Op. 20",
    composer: "Sergei Prokofiev",
    movements: [
      "I. The Adoration of Veles and Ala",
      "II. The Enemy God and the Dance of the Spirits of Darkness",
      "III. Night",
      "IV. The Glorious Departure of Lolli and the Cortège of the Sun"
    ],
    duration_minutes: 20,
  },
  {
    title: "Alexander Nevsky Cantata, Op. 78",
    composer: "Sergei Prokofiev",
    movements: [
      "I. Russia Under the Mongol Yoke",
      "II. Song About Alexander Nevsky",
      "III. The Crusaders in Pskov",
      "IV. Arise, Ye Russian People",
      "V. The Battle on the Ice",
      "VI. Field of the Dead",
      "VII. Alexander's Entry into Pskov"
    ],
    duration_minutes: 40,
  },

  // ============================================================
  // ADDITIONAL STRAVINSKY
  // ============================================================
  {
    title: "Symphony of Psalms",
    composer: "Igor Stravinsky",
    movements: [
      "I. Exaudi orationem meam, Domine",
      "II. Expectans expectavi Dominum",
      "III. Laudate Dominum"
    ],
    duration_minutes: 23,
  },
  {
    title: "Symphony in Three Movements",
    composer: "Igor Stravinsky",
    movements: [
      "I. Overture: Allegro",
      "II. Andante – Interlude: L'istesso tempo",
      "III. Con moto"
    ],
    duration_minutes: 22,
  },
  {
    title: "Concerto in D for String Orchestra (Basel Concerto)",
    composer: "Igor Stravinsky",
    movements: [
      "I. Vivace",
      "II. Arioso: Andantino",
      "III. Rondo: Allegro"
    ],
    duration_minutes: 12,
  },
  {
    title: "Dumbarton Oaks Concerto in E-flat",
    composer: "Igor Stravinsky",
    movements: [
      "I. Tempo giusto",
      "II. Allegretto",
      "III. Con moto"
    ],
    duration_minutes: 15,
  },
  {
    title: "Violin Concerto in D major",
    composer: "Igor Stravinsky",
    movements: [
      "I. Toccata",
      "II. Aria I",
      "III. Aria II",
      "IV. Capriccio"
    ],
    duration_minutes: 22,
  },

  // ============================================================
  // ADDITIONAL DEBUSSY
  // ============================================================
  {
    title: "Images pour orchestre",
    composer: "Claude Debussy",
    movements: [
      "I. Gigues",
      "II. Ibéria: Par les rues et par les chemins – Les parfums de la nuit – Le matin d'un jour de fête",
      "III. Rondes de printemps"
    ],
    duration_minutes: 35,
  },
  {
    title: "Petite Suite (Orchestrated by Büsser)",
    composer: "Claude Debussy",
    movements: [
      "I. En bateau",
      "II. Cortège",
      "III. Menuet",
      "IV. Ballet"
    ],
    duration_minutes: 13,
  },
  {
    title: "Danse sacrée et danse profane",
    composer: "Claude Debussy",
    movements: [
      "I. Danse sacrée: Très modéré",
      "II. Danse profane: Modéré"
    ],
    duration_minutes: 10,
  },
  {
    title: "Rhapsody for Clarinet and Orchestra",
    composer: "Claude Debussy",
    movements: ["Rêveusement lent – Scherzando"],
    duration_minutes: 9,
  },
  {
    title: "Jeux",
    composer: "Claude Debussy",
    movements: ["Poème dansé: Très lent – Scherzando"],
    duration_minutes: 17,
  },

  // ============================================================
  // ADDITIONAL RAVEL
  // ============================================================
  {
    title: "Piano Concerto for the Left Hand in D major",
    composer: "Maurice Ravel",
    movements: ["Lento – Più lento – Allegro – Tempo I"],
    duration_minutes: 18,
  },
  {
    title: "Pavane pour une infante défunte (Orchestral version)",
    composer: "Maurice Ravel",
    movements: ["Assez doux, mais d'une sonorité large"],
    duration_minutes: 7,
  },
  {
    title: "Le Tombeau de Couperin (Orchestral Suite)",
    composer: "Maurice Ravel",
    movements: [
      "I. Prélude: Vif",
      "II. Forlane: Allegretto",
      "III. Menuet: Allegro moderato",
      "IV. Rigaudon: Assez vif"
    ],
    duration_minutes: 16,
  },
  {
    title: "Alborada del gracioso (Orchestral version)",
    composer: "Maurice Ravel",
    movements: ["Assez vif"],
    duration_minutes: 8,
  },
  {
    title: "Tzigane",
    composer: "Maurice Ravel",
    movements: ["Lento quasi cadenza – Allegro"],
    duration_minutes: 10,
  },

  // ============================================================
  // ADDITIONAL BERLIOZ
  // ============================================================
  {
    title: "Roméo et Juliette, Op. 17 (Orchestral excerpts)",
    composer: "Hector Berlioz",
    movements: [
      "Introduction: Combats – Tumults",
      "Romeo Alone – Sadness – Concert and Ball – Grand Feast",
      "Love Scene",
      "Queen Mab Scherzo",
      "Romeo at the Tomb of the Capulets"
    ],
    duration_minutes: 45,
  },
  {
    title: "Le Corsaire, Overture, Op. 21",
    composer: "Hector Berlioz",
    movements: ["Overture: Adagio sostenuto – Allegro assai"],
    duration_minutes: 9,
  },
  {
    title: "Les Troyens: Royal Hunt and Storm",
    composer: "Hector Berlioz",
    movements: ["Allegro – Andante"],
    duration_minutes: 10,
  },
  {
    title: "Benvenuto Cellini: Overture, Op. 23",
    composer: "Hector Berlioz",
    movements: ["Overture: Allegro deciso con impeto"],
    duration_minutes: 10,
  },

  // ============================================================
  // ADDITIONAL WAGNER
  // ============================================================
  {
    title: "Götterdämmerung: Siegfried's Rhine Journey",
    composer: "Richard Wagner",
    movements: ["Orchestral Interlude"],
    duration_minutes: 12,
  },
  {
    title: "Götterdämmerung: Siegfried's Funeral March",
    composer: "Richard Wagner",
    movements: ["Trauermarsch: Feierlich"],
    duration_minutes: 8,
  },
  {
    title: "Parsifal: Good Friday Music",
    composer: "Richard Wagner",
    movements: ["Sehr langsam"],
    duration_minutes: 10,
  },
  {
    title: "Rienzi: Overture",
    composer: "Richard Wagner",
    movements: ["Overture: Molto sostenuto e maestoso – Allegro energico"],
    duration_minutes: 12,
  },
  {
    title: "A Faust Overture",
    composer: "Richard Wagner",
    movements: ["Sehr gehalten – Sehr bewegt"],
    duration_minutes: 12,
  },

  // ============================================================
  // ADDITIONAL RICHARD STRAUSS
  // ============================================================
  {
    title: "Don Quixote, Op. 35",
    composer: "Richard Strauss",
    movements: [
      "Introduction: Mäßiges Zeitmaß",
      "Theme: Mäßig",
      "Variation I: Gemächlich",
      "Variation II: Kriegerisch",
      "Variation III: Mäßiges Zeitmaß",
      "Variation IV: Etwas breiter",
      "Variation V: Sehr langsam",
      "Variation VI: Schnell",
      "Variation VII: Ein wenig ruhiger als vorher",
      "Variation VIII: Gemächlich",
      "Variation IX: Schnell und stürmisch",
      "Variation X: Viel breiter",
      "Finale: Sehr ruhig"
    ],
    duration_minutes: 42,
  },
  {
    title: "Metamorphosen",
    composer: "Richard Strauss",
    movements: ["Adagio ma non troppo"],
    duration_minutes: 25,
  },
  {
    title: "Oboe Concerto in D major",
    composer: "Richard Strauss",
    movements: [
      "I. Allegro moderato",
      "II. Andante",
      "III. Vivace – Allegro"
    ],
    duration_minutes: 25,
  },
  {
    title: "Horn Concerto No. 1 in E-flat major, Op. 11",
    composer: "Richard Strauss",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Allegro"
    ],
    duration_minutes: 17,
  },
  {
    title: "Sinfonia Domestica, Op. 53",
    composer: "Richard Strauss",
    movements: ["Thema I – Thema II – Thema III – Durchführung – Finale"],
    duration_minutes: 43,
  },
  {
    title: "Le Bourgeois Gentilhomme Suite, Op. 60",
    composer: "Richard Strauss",
    movements: [
      "I. Overture",
      "II. Minuet",
      "III. The Fencing Master",
      "IV. Entry and Dance of the Tailors",
      "V. Minuet of Lully",
      "VI. Courante",
      "VII. Entry of Cleonte",
      "VIII. Intermezzo",
      "IX. The Dinner"
    ],
    duration_minutes: 35,
  },

  // ============================================================
  // ADDITIONAL BRUCKNER
  // ============================================================
  {
    title: "Symphony No. 3 in D minor \"Wagner\"",
    composer: "Anton Bruckner",
    movements: [
      "I. Mehr langsam, Misterioso – Gemäßigt",
      "II. Adagio: Bewegt, quasi andante",
      "III. Scherzo: Ziemlich schnell",
      "IV. Finale: Allegro"
    ],
    duration_minutes: 55,
  },
  {
    title: "Symphony No. 5 in B-flat major",
    composer: "Anton Bruckner",
    movements: [
      "I. Introduction: Adagio – Allegro",
      "II. Adagio: Sehr langsam",
      "III. Scherzo: Molto vivace – Trio: Im gleichen Tempo",
      "IV. Finale: Adagio – Allegro moderato"
    ],
    duration_minutes: 75,
  },
  {
    title: "Symphony No. 6 in A major",
    composer: "Anton Bruckner",
    movements: [
      "I. Maestoso",
      "II. Adagio: Sehr feierlich",
      "III. Scherzo: Nicht schnell",
      "IV. Finale: Bewegt, doch nicht zu schnell"
    ],
    duration_minutes: 55,
  },

  // ============================================================
  // ADDITIONAL WORKS - VARIOUS COMPOSERS
  // ============================================================

  // Weber
  {
    title: "Der Freischütz: Overture",
    composer: "Carl Maria von Weber",
    movements: ["Overture: Adagio – Molto vivace"],
    duration_minutes: 10,
  },
  {
    title: "Oberon: Overture",
    composer: "Carl Maria von Weber",
    movements: ["Overture: Adagio sostenuto – Allegro con fuoco"],
    duration_minutes: 9,
  },
  {
    title: "Invitation to the Dance, Op. 65 (Orchestrated by Berlioz)",
    composer: "Carl Maria von Weber",
    movements: ["Moderato – Allegro vivace"],
    duration_minutes: 10,
  },
  {
    title: "Clarinet Concerto No. 1 in F minor, Op. 73",
    composer: "Carl Maria von Weber",
    movements: [
      "I. Allegro moderato",
      "II. Adagio ma non troppo",
      "III. Rondo: Allegretto"
    ],
    duration_minutes: 22,
  },
  {
    title: "Clarinet Concerto No. 2 in E-flat major, Op. 74",
    composer: "Carl Maria von Weber",
    movements: [
      "I. Allegro",
      "II. Romanza: Andante con moto",
      "III. Alla Polacca"
    ],
    duration_minutes: 23,
  },

  // Suppé
  {
    title: "Light Cavalry: Overture",
    composer: "Franz von Suppé",
    movements: ["Overture"],
    duration_minutes: 7,
  },

  // Johann Strauss II
  {
    title: "Die Fledermaus: Overture",
    composer: "Johann Strauss II",
    movements: ["Overture: Allegretto"],
    duration_minutes: 8,
  },
  {
    title: "The Blue Danube, Op. 314",
    composer: "Johann Strauss II",
    movements: ["Waltz: Andantino – Tempo di Valse"],
    duration_minutes: 10,
  },
  {
    title: "Emperor Waltz, Op. 437",
    composer: "Johann Strauss II",
    movements: ["Tempo di Valse"],
    duration_minutes: 11,
  },
  {
    title: "Tales from the Vienna Woods, Op. 325",
    composer: "Johann Strauss II",
    movements: ["Waltz: Tempo di Valse"],
    duration_minutes: 12,
  },

  // Offenbach
  {
    title: "Orpheus in the Underworld: Overture",
    composer: "Jacques Offenbach",
    movements: ["Overture"],
    duration_minutes: 9,
  },
  {
    title: "Gaîté parisienne (arr. Rosenthal)",
    composer: "Jacques Offenbach",
    movements: [
      "Overture",
      "Allegro brillante",
      "Polka",
      "Valse lente",
      "Barcarolle",
      "Can-Can"
    ],
    duration_minutes: 23,
  },

  // Borodin
  {
    title: "Symphony No. 2 in B minor",
    composer: "Alexander Borodin",
    movements: [
      "I. Allegro",
      "II. Scherzo: Prestissimo",
      "III. Andante",
      "IV. Finale: Allegro"
    ],
    duration_minutes: 26,
  },
  {
    title: "In the Steppes of Central Asia",
    composer: "Alexander Borodin",
    movements: ["Allegretto con moto"],
    duration_minutes: 8,
  },
  {
    title: "Prince Igor: Polovtsian Dances",
    composer: "Alexander Borodin",
    movements: [
      "Dance of the Polovtsian Maidens: Andantino",
      "Polovtsian Dance with Chorus: Allegro vivo",
      "Dance of the Polovtsian Men: Allegro",
      "Dance of the Boys: Presto",
      "General Dance: Presto"
    ],
    duration_minutes: 12,
  },

  // Glazunov
  {
    title: "Violin Concerto in A minor, Op. 82",
    composer: "Alexander Glazunov",
    movements: [
      "I. Moderato",
      "II. Andante sostenuto",
      "III. Allegro"
    ],
    duration_minutes: 20,
  },

  // Kalinnikov
  {
    title: "Symphony No. 1 in G minor",
    composer: "Vasily Kalinnikov",
    movements: [
      "I. Allegro moderato",
      "II. Andante commodamente",
      "III. Scherzo: Allegro non troppo",
      "IV. Finale: Allegro moderato"
    ],
    duration_minutes: 35,
  },

  // Khachaturian
  {
    title: "Violin Concerto in D minor",
    composer: "Aram Khachaturian",
    movements: [
      "I. Allegro con fermezza",
      "II. Andante sostenuto",
      "III. Allegro vivace"
    ],
    duration_minutes: 35,
  },
  {
    title: "Gayane: Suite",
    composer: "Aram Khachaturian",
    movements: [
      "I. Sabre Dance",
      "II. Dance of the Rose Maidens",
      "III. Lullaby",
      "IV. Lezghinka"
    ],
    duration_minutes: 15,
  },

  // Poulenc
  {
    title: "Organ Concerto in G minor",
    composer: "Francis Poulenc",
    movements: [
      "I. Andante",
      "II. Allegro giocoso",
      "III. Subito andante moderato",
      "IV. Tempo allegro, molto agitato",
      "V. Très calme – Tempo de l'Allegro initial",
      "VI. Tempo de l'Introduction – Largo"
    ],
    duration_minutes: 22,
  },
  {
    title: "Gloria",
    composer: "Francis Poulenc",
    movements: [
      "I. Gloria in excelsis Deo",
      "II. Laudamus te",
      "III. Domine Deus",
      "IV. Domine Fili unigenite",
      "V. Domine Deus, Agnus Dei",
      "VI. Qui sedes ad dexteram Patris"
    ],
    duration_minutes: 25,
  },

  // Rodrigo
  {
    title: "Concierto de Aranjuez",
    composer: "Joaquín Rodrigo",
    movements: [
      "I. Allegro con spirito",
      "II. Adagio",
      "III. Allegro gentile"
    ],
    duration_minutes: 22,
  },

  // Bruch
  {
    title: "Violin Concerto No. 1 in G minor, Op. 26",
    composer: "Max Bruch",
    movements: [
      "I. Vorspiel: Allegro moderato",
      "II. Adagio",
      "III. Finale: Allegro energico"
    ],
    duration_minutes: 24,
  },
  {
    title: "Scottish Fantasy, Op. 46",
    composer: "Max Bruch",
    movements: [
      "I. Introduction: Grave – Adagio cantabile",
      "II. Allegro",
      "III. Andante sostenuto",
      "IV. Finale: Allegro guerriero"
    ],
    duration_minutes: 30,
  },
  {
    title: "Kol Nidrei, Op. 47",
    composer: "Max Bruch",
    movements: ["Adagio ma non troppo"],
    duration_minutes: 10,
  },

  // Lalo
  {
    title: "Symphonie espagnole, Op. 21",
    composer: "Édouard Lalo",
    movements: [
      "I. Allegro non troppo",
      "II. Scherzando: Allegro molto",
      "III. Intermezzo: Allegretto non troppo",
      "IV. Andante",
      "V. Rondo: Allegro"
    ],
    duration_minutes: 33,
  },

  // Wieniawski
  {
    title: "Violin Concerto No. 2 in D minor, Op. 22",
    composer: "Henryk Wieniawski",
    movements: [
      "I. Allegro moderato",
      "II. Romance: Andante non troppo",
      "III. Allegro con fuoco – Allegro moderato (à la Zingara)"
    ],
    duration_minutes: 22,
  },

  // Paganini
  {
    title: "Violin Concerto No. 1 in D major, Op. 6",
    composer: "Niccolò Paganini",
    movements: [
      "I. Allegro maestoso",
      "II. Adagio espressivo",
      "III. Rondo: Allegro spiritoso"
    ],
    duration_minutes: 35,
  },

  // Additional Elgar
  {
    title: "Violin Concerto in B minor, Op. 61",
    composer: "Edward Elgar",
    movements: [
      "I. Allegro",
      "II. Andante",
      "III. Allegro molto"
    ],
    duration_minutes: 48,
  },
  {
    title: "Symphony No. 1 in A-flat major, Op. 55",
    composer: "Edward Elgar",
    movements: [
      "I. Andante. Nobilmente e semplice – Allegro",
      "II. Allegro molto",
      "III. Adagio",
      "IV. Lento – Allegro"
    ],
    duration_minutes: 50,
  },
  {
    title: "Symphony No. 2 in E-flat major, Op. 63",
    composer: "Edward Elgar",
    movements: [
      "I. Allegro vivace e nobilmente",
      "II. Larghetto",
      "III. Rondo: Presto",
      "IV. Moderato e maestoso"
    ],
    duration_minutes: 55,
  },
  {
    title: "Introduction and Allegro, Op. 47",
    composer: "Edward Elgar",
    movements: ["Moderato – Allegro"],
    duration_minutes: 14,
  },
  {
    title: "Cockaigne Overture, Op. 40",
    composer: "Edward Elgar",
    movements: ["Overture: Allegro"],
    duration_minutes: 14,
  },
  {
    title: "In the South (Alassio), Op. 50",
    composer: "Edward Elgar",
    movements: ["Concert Overture: Vivace"],
    duration_minutes: 20,
  },

  // Delius
  {
    title: "On Hearing the First Cuckoo in Spring",
    composer: "Frederick Delius",
    movements: ["Slow – With easy flowing movement"],
    duration_minutes: 7,
  },
  {
    title: "The Walk to the Paradise Garden",
    composer: "Frederick Delius",
    movements: ["Slow – Very quietly"],
    duration_minutes: 10,
  },

  // Janáček
  {
    title: "Sinfonietta",
    composer: "Leoš Janáček",
    movements: [
      "I. Allegretto: Fanfares",
      "II. Andante: The Castle",
      "III. Moderato: The Queen's Monastery",
      "IV. Allegretto: The Street",
      "V. Andante con moto – Allegretto: The Town Hall"
    ],
    duration_minutes: 25,
  },
  {
    title: "Taras Bulba",
    composer: "Leoš Janáček",
    movements: [
      "I. The Death of Andriy",
      "II. The Death of Ostap",
      "III. The Prophecy and Death of Taras Bulba"
    ],
    duration_minutes: 22,
  },

  // Martinů
  {
    title: "Symphony No. 6 \"Fantaisies symphoniques\"",
    composer: "Bohuslav Martinů",
    movements: [
      "I. Lento – Allegro",
      "II. Poco allegro",
      "III. Lento – Allegro"
    ],
    duration_minutes: 27,
  },

  // Lutosławski
  {
    title: "Concerto for Orchestra",
    composer: "Witold Lutosławski",
    movements: [
      "I. Intrada: Allegro maestoso",
      "II. Capriccio notturno ed Arioso: Vivace",
      "III. Passacaglia, Toccata e Corale: Andante con moto – Allegro giusto"
    ],
    duration_minutes: 28,
  },

  // Hindemith
  {
    title: "Symphonic Metamorphosis of Themes by Carl Maria von Weber",
    composer: "Paul Hindemith",
    movements: [
      "I. Allegro",
      "II. Scherzo (Turandot): Moderato",
      "III. Andantino",
      "IV. Marsch"
    ],
    duration_minutes: 20,
  },
  {
    title: "Mathis der Maler Symphony",
    composer: "Paul Hindemith",
    movements: [
      "I. Engelkonzert (Concert of Angels): Ruhig bewegt",
      "II. Grablegung (Entombment): Sehr langsam",
      "III. Versuchung des heiligen Antonius (The Temptation of St. Anthony): Sehr langsam, frei im Zeitmaß"
    ],
    duration_minutes: 25,
  },

  // Britten
  {
    title: "The Young Person's Guide to the Orchestra, Op. 34",
    composer: "Benjamin Britten",
    movements: ["Theme – Variations – Fugue"],
    duration_minutes: 17,
  },
  {
    title: "Serenade for Tenor, Horn and Strings, Op. 31",
    composer: "Benjamin Britten",
    movements: [
      "I. Prologue",
      "II. Pastoral",
      "III. Nocturne",
      "IV. Elegy",
      "V. Dirge",
      "VI. Hymn",
      "VII. Sonnet",
      "VIII. Epilogue"
    ],
    duration_minutes: 25,
  },
  {
    title: "Four Sea Interludes from Peter Grimes, Op. 33a",
    composer: "Benjamin Britten",
    movements: [
      "I. Dawn: Lento e tranquillo",
      "II. Sunday Morning: Allegro spiritoso",
      "III. Moonlight: Andante comodo e rubato",
      "IV. Storm: Presto con fuoco"
    ],
    duration_minutes: 16,
  },
  {
    title: "Simple Symphony, Op. 4",
    composer: "Benjamin Britten",
    movements: [
      "I. Boisterous Bourrée: Allegro ritmico",
      "II. Playful Pizzicato: Presto possibile",
      "III. Sentimental Sarabande: Poco lento e pesante",
      "IV. Frolicsome Finale: Prestissimo con fuoco"
    ],
    duration_minutes: 15,
  },

  // Walton additional
  {
    title: "Crown Imperial: Coronation March",
    composer: "William Walton",
    movements: ["Allegro reale"],
    duration_minutes: 8,
  },
  {
    title: "Violin Concerto",
    composer: "William Walton",
    movements: [
      "I. Andante tranquillo",
      "II. Presto capriccioso alla napolitana",
      "III. Vivace"
    ],
    duration_minutes: 30,
  },

  // Vaughan Williams additional
  {
    title: "Symphony No. 3 \"A Pastoral Symphony\"",
    composer: "Ralph Vaughan Williams",
    movements: [
      "I. Molto moderato",
      "II. Lento moderato",
      "III. Moderato pesante",
      "IV. Lento – Moderato maestoso"
    ],
    duration_minutes: 33,
  },
  {
    title: "Oboe Concerto in A minor",
    composer: "Ralph Vaughan Williams",
    movements: [
      "I. Rondo Pastorale: Allegro moderato",
      "II. Minuet and Musette: Allegro moderato",
      "III. Finale (Scherzo): Presto – Lento – Presto"
    ],
    duration_minutes: 22,
  },
  {
    title: "English Folk Song Suite",
    composer: "Ralph Vaughan Williams",
    movements: [
      "I. March: Seventeen Come Sunday",
      "II. Intermezzo: My Bonny Boy",
      "III. March: Folk Songs from Somerset"
    ],
    duration_minutes: 11,
  },
  {
    title: "Greensleeves Fantasia",
    composer: "Ralph Vaughan Williams",
    movements: ["Lento moderato"],
    duration_minutes: 5,
  },

  // Nielsen additional
  {
    title: "Symphony No. 3, Op. 27 \"Sinfonia Espansiva\"",
    composer: "Carl Nielsen",
    movements: [
      "I. Allegro espansivo",
      "II. Andante pastorale",
      "III. Allegretto un poco",
      "IV. Finale: Allegro"
    ],
    duration_minutes: 33,
  },
  {
    title: "Symphony No. 6 \"Sinfonia Semplice\"",
    composer: "Carl Nielsen",
    movements: [
      "I. Tempo giusto",
      "II. Humoreske: Allegretto",
      "III. Proposta seria: Adagio",
      "IV. Tema con variazioni"
    ],
    duration_minutes: 32,
  },
  {
    title: "Clarinet Concerto, Op. 57",
    composer: "Carl Nielsen",
    movements: ["Allegretto un poco – Poco adagio – Allegro non troppo – Allegro vivace"],
    duration_minutes: 24,
  },
  {
    title: "Flute Concerto",
    composer: "Carl Nielsen",
    movements: [
      "I. Allegro moderato",
      "II. Allegretto un poco – Adagio ma non troppo – Allegretto – Tempo di marcia"
    ],
    duration_minutes: 18,
  },

  // Additional Bartók
  {
    title: "Piano Concerto No. 1, Sz. 83",
    composer: "Béla Bartók",
    movements: [
      "I. Allegro moderato – Allegro",
      "II. Andante",
      "III. Allegro molto"
    ],
    duration_minutes: 23,
  },
  {
    title: "Piano Concerto No. 2, Sz. 95",
    composer: "Béla Bartók",
    movements: [
      "I. Allegro",
      "II. Adagio – Più adagio – Presto",
      "III. Allegro molto"
    ],
    duration_minutes: 28,
  },
  {
    title: "Violin Concerto No. 2, Sz. 112",
    composer: "Béla Bartók",
    movements: [
      "I. Allegro non troppo",
      "II. Andante tranquillo",
      "III. Allegro molto"
    ],
    duration_minutes: 37,
  },
  {
    title: "Divertimento for String Orchestra, Sz. 113",
    composer: "Béla Bartók",
    movements: [
      "I. Allegro non troppo",
      "II. Molto adagio",
      "III. Allegro assai"
    ],
    duration_minutes: 25,
  },
  {
    title: "The Miraculous Mandarin Suite, Sz. 73",
    composer: "Béla Bartók",
    movements: ["Allegro – Moderato – Agitato – Lento"],
    duration_minutes: 19,
  },
];

module.exports = SEED_PIECES;
