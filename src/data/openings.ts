import type { Opening } from './types';

// Repertorio delle aperture, ordinato per codice ECO (A00-E99).
// Le mosse sono in SAN inglese (N, B, R, Q, K) separate da spazi, dalla posizione iniziale.
// Verifica: node scripts/verify-openings.cjs
export const OPENINGS: Opening[] = [
  // ===================== A: aperture di fianco, d4 senza ...d5, Inglese, Olandese, Benoni =====================
  {
    eco: "A00", name: "Trappola: Matto dell'imbecille", family: "Trappole d'apertura",
    moves: "f3 e5 g4 Qh4#", side: "black", level: "principiante",
    description: "Trappola: il matto più rapido possibile, in due mosse. Il Bianco indebolisce in modo irreparabile la diagonale e1-h4 spingendo i pedoni f e g.",
    ideas: ["Non spingere mai insieme i pedoni f e g nelle prime mosse: la diagonale verso il Re resta aperta.", "Con il Nero, se il Bianco apre la diagonale h4-e1, controlla subito se Qh4 è matto.", "Lezione generale: in apertura sviluppa i pezzi e proteggi il Re prima di muovere i pedoni dell'arrocco."]
  },
  {
    eco: "A00", name: "Apertura Polacca (Sokolsky)", family: "Apertura Polacca",
    moves: "b4 e5 Bb2 Bxb4 Bxe5 Nf6 c4 O-O Nf3", side: "white", level: "intermedio",
    description: "Il Bianco conquista spazio sul lato di Donna con 1.b4 e piazza subito l'Alfiere in b2 sulla grande diagonale. Apertura poco teorica, utile per portare l'avversario fuori dai sentieri noti.",
    ideas: ["L'Alfiere b2 preme su e5 e sulla diagonale lunga verso g7.", "Il pedone b4 è spesso offerto: dopo ...Bxb4 il Bianco recupera tempo con Bxe5.", "Proseguire con e3, Nf3, c4 e Be2 per uno sviluppo solido.", "Attenzione a non ritardare l'arrocco: il centro resta poco presidiato."]
  },
  {
    eco: "A00", name: "Apertura Grob: Gambetto Grob", family: "Apertura Grob",
    moves: "g4 d5 Bg2 Bxg4 c4 c6 cxd5 cxd5 Qb3", side: "white", level: "intermedio",
    description: "Apertura irregolare e rischiosa: il Bianco spinge 1.g4 e sacrifica il pedone per aprire la diagonale dell'Alfiere g2 contro d5 e b7.",
    ideas: ["Bg2 e Qb3 attaccano insieme d5 e b7.", "Il lato di Re bianco resta indebolito: arroccare corto diventa difficile.", "Contro un Nero preparato è oggettivamente dubbia: usala come sorpresa nelle partite rapide."]
  },
  {
    eco: "A01", name: "Apertura Larsen", family: "Apertura Larsen",
    moves: "b3 e5 Bb2 Nc6 e3 d5 Bb5 Bd6 Nf3", side: "white", level: "intermedio",
    description: "1.b3 prepara il fianchetto di Donna: l'Alfiere b2 diventa il pezzo chiave contro il centro nero. Approccio ipermoderno, flessibile e poco teorico.",
    ideas: ["Mettere pressione su e5 con Bb2, Nf3 e talvolta Bb5xc6.", "Controllare il centro a distanza prima di occuparlo con c4 o d4.", "Arroccare corto e decidere più tardi la struttura centrale."]
  },
  {
    eco: "A02", name: "Apertura Bird", family: "Apertura Bird",
    moves: "f4 d5 Nf3 Nf6 e3 g6 b3 Bg7 Bb2 O-O Be2 c5 O-O", side: "white", level: "intermedio",
    description: "1.f4 controlla e5 come un'Olandese a colori invertiti. Il Bianco gioca spesso b3 e Bb2 e cerca l'attacco sul lato di Re.",
    ideas: ["La casa e5 è il centro della strategia: Bb2 e Nf3 la controllano.", "Attacco di Re con Qe1-h4 o Ne5 seguito da g4.", "Il Re bianco è leggermente indebolito sulla diagonale e1-h4: occhio agli scacchi."]
  },
  {
    eco: "A02", name: "Apertura Bird: Gambetto From", family: "Apertura Bird",
    moves: "f4 e5 fxe5 d6 exd6 Bxd6 Nf3 g5", side: "black", level: "intermedio",
    description: "Risposta aggressiva del Nero alla Bird: sacrifica un pedone per aprire linee contro il Re bianco. Contiene trappole classiche, come Bxg3+ e Qxg3# se il Bianco gioca g3 in modo imprudente.",
    ideas: ["L'Alfiere d6 punta su g3 e h2, il pedone g avanza verso g4.", "Se il Bianco sbaglia con g3, sacrifici su g3 portano al matto.", "Il Bianco deve restituire materiale con d4 e Qd3 per sviluppare in sicurezza."]
  },
  {
    eco: "A06", name: "Apertura Réti: Attacco Nimzo-Larsen", family: "Apertura Réti",
    moves: "Nf3 d5 b3 Nf6 Bb2 e6 e3 c5 Be2 Nc6 O-O", side: "white", level: "intermedio",
    description: "Il Bianco sviluppa il Cavallo e fianchetta l'Alfiere di Donna, lasciando al Nero il centro per poi attaccarlo. Sistema ipermoderno molto flessibile.",
    ideas: ["Controllo di e5 con Bb2 e Nf3, talvolta Ne5 e f4.", "Rotture c4 o d4 al momento giusto per contestare il centro.", "Struttura solida che evita la teoria principale."]
  },
  {
    eco: "A07", name: "Attacco Est-Indiano: contro ...c6 e ...Bg4", family: "Attacco Est-Indiano",
    moves: "Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 d3 Nbd7 Nbd2 e5 e4", side: "white", level: "intermedio",
    description: "Il Bianco usa lo schema dell'Est-Indiana con un tempo in più: Nf3, g3, Bg2, O-O, d3, Nbd2 ed e4. Contro la struttura solida ...c6/...Bg4 la lotta ruota attorno al centro.",
    ideas: ["Schema fisso: Nf3, g3, Bg2, O-O, d3, Nbd2, e4.", "Spesso h3 per chiedere all'Alfiere g4 di decidersi.", "Rotture tipiche: exd5 o e5 a seconda della struttura nera."]
  },
  {
    eco: "A08", name: "Attacco Est-Indiano: Struttura principale", family: "Attacco Est-Indiano",
    moves: "Nf3 d5 g3 c5 Bg2 Nc6 O-O e6 d3 Nf6 Nbd2 Be7 e4 O-O Re1", side: "white", level: "intermedio",
    description: "Contro l'impianto con ...c5 ed ...e6 il Bianco spinge e4-e5 e attacca sul lato di Re, mentre il Nero avanza sul lato di Donna.",
    ideas: ["Spinta e5 per guadagnare spazio e cacciare il Cavallo f6.", "Attacco di Re con Nf1-h2, h4 e Ng5 o Qg4.", "Il Nero contrattacca con ...b5-b4 e ...a5: conta la velocità.", "La torre in e1 sostiene la spinta e5."]
  },
  {
    eco: "A09", name: "Apertura Réti: Gambetto accettato", family: "Apertura Réti",
    moves: "Nf3 d5 c4 dxc4 e3 Nf6 Bxc4 e6 O-O c5", side: "white", level: "intermedio",
    description: "Dopo 2.c4 il Nero prende il pedone ma il Bianco lo recupera facilmente con e3 e Bxc4, ottenendo uno sviluppo rapido.",
    ideas: ["Recuperare il pedone con e3 e Bxc4 senza fretta.", "Sviluppo armonioso e lotta per il centro con d4 o b3/Bb2.", "Il Nero equilibra con ...e6, ...c5 e ...Nc6."]
  },
  {
    eco: "A09", name: "Apertura Réti: Variante avanzata", family: "Apertura Réti",
    moves: "Nf3 d5 c4 d4 g3 Nc6 Bg2 e5 d3 Nf6 O-O", side: "white", level: "intermedio",
    description: "Il Nero spinge 2...d4 e ottiene una specie di Benoni invertita con spazio al centro. Il Bianco mina il pedone d4 con e3 o b4.",
    ideas: ["Il pedone d4 guadagna spazio ma può diventare un bersaglio.", "Il Bianco gioca e3 o b4 per attaccare la catena nera.", "L'Alfiere g2 è potente sulla diagonale lunga."]
  },
  {
    eco: "A13", name: "Apertura Inglese: Difesa Agincourt", family: "Apertura Inglese",
    moves: "c4 e6 Nf3 d5 g3 Nf6 Bg2 Be7 O-O O-O b3 c5 Bb2 Nc6", side: "white", level: "intermedio",
    description: "Il Bianco fianchetta entrambi gli Alfieri e controlla il centro da lontano, mentre il Nero costruisce un centro classico con ...d5 e ...c5.",
    ideas: ["Doppio fianchetto: Bg2 e Bb2 mirano al centro nero.", "Rotture tipiche: cxd5 e d4 al momento giusto.", "Il Nero cerca di sfruttare lo spazio centrale con ...d4."]
  },
  {
    eco: "A16", name: "Apertura Inglese: Anglo-Grünfeld", family: "Apertura Inglese",
    moves: "c4 Nf6 Nc3 d5 cxd5 Nxd5 g3 g6 Bg2 Nb6 Nf3 Bg7", side: "white", level: "intermedio",
    description: "Il Nero risponde con lo stile della Grünfeld, ma senza che il Bianco abbia spinto d4. L'Alfiere g2 preme subito sulla diagonale lunga.",
    ideas: ["Pressione dell'Alfiere g2 sull'ala di Donna nera (b7).", "Il Bianco può scegliere d4 o d3 a seconda della posizione.", "Il Nero contrattacca il centro con ...c5 o ...e5."]
  },
  {
    eco: "A17", name: "Apertura Inglese: Nimzo-Inglese", family: "Apertura Inglese",
    moves: "c4 Nf6 Nc3 e6 Nf3 Bb4 Qc2 O-O a3 Bxc3 Qxc3 b6", side: "white", level: "intermedio",
    description: "Il Nero inchioda il Cavallo c3 come nella Nimzo-Indiana; il Bianco ottiene la coppia degli Alfieri in cambio di qualche tempo.",
    ideas: ["La coppia degli Alfieri è il vantaggio a lungo termine del Bianco.", "Il Nero fianchetta con ...b6 e ...Bb7 e controlla e4.", "Il Bianco può rinviare d4 e giocare b4 e Bb2."]
  },
  {
    eco: "A18", name: "Apertura Inglese: Variante Mikenas-Carls", family: "Apertura Inglese",
    moves: "c4 Nf6 Nc3 e6 e4 d5 e5 d4 exf6 dxc3 bxc3 Qxf6 d4", side: "white", level: "avanzato",
    description: "Il Bianco spinge subito 3.e4 per impedire la Nimzo e la Ovest-Indiana. Ne nascono posizioni tattiche e sbilanciate.",
    ideas: ["Dopo gli scambi il Bianco ha un forte centro di pedoni (c3-d4).", "Il Nero ha sviluppo rapido e pressione sui pedoni bianchi.", "Linea molto concreta: serve conoscerla a memoria."]
  },
  {
    eco: "A22", name: "Apertura Inglese: Variante di Brema (Dragone invertito)", family: "Apertura Inglese",
    moves: "c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6 O-O Be7", side: "white", level: "intermedio",
    description: "Una Siciliana Dragone a colori invertiti con un tempo in più per il Bianco. Il Nero occupa il centro, il Bianco lo attacca con l'Alfiere g2 e le spinte a3-b4.",
    ideas: ["L'Alfiere g2 è il pezzo più forte del Bianco.", "Avanzata sul lato di Donna con a3, b4 e Rb1.", "Il Nero prova ...f5 e un attacco sul lato di Re."]
  },
  {
    eco: "A25", name: "Apertura Inglese: Variante chiusa", family: "Apertura Inglese",
    moves: "c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 e3 d6 Nge2", side: "white", level: "intermedio",
    description: "Una Siciliana Chiusa invertita: il Bianco gioca lentamente, controlla d5 e prepara l'espansione sul lato di Donna.",
    ideas: ["Controllo della casa d5 con Nc3, Bg2 e c4.", "Avanzata con Rb1, a3 e b4-b5.", "Il Nero gioca sul lato di Re con ...f5 e ...Nf6."]
  },
  {
    eco: "A26", name: "Apertura Inglese: Sistema Botvinnik", family: "Apertura Inglese",
    moves: "c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 e4 Nge7 Nge2 O-O O-O", side: "white", level: "intermedio",
    description: "Il Bianco piazza i pedoni su c4 ed e4 per bloccare per sempre la casa d5. Struttura molto solida e strategica.",
    ideas: ["La casa d5 diventa un avamposto per il Cavallo bianco.", "Piano tipico sul lato di Donna: Rb1, a3, b4.", "Il Nero spinge ...f5 per contestare e4."]
  },
  {
    eco: "A29", name: "Apertura Inglese: Quattro cavalli con fianchetto", family: "Apertura Inglese",
    moves: "c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4 Bg2 O-O O-O e4 Ng5 Bxc3 bxc3 Re8 f3", side: "white", level: "avanzato",
    description: "Linea principale dei quattro cavalli inglesi: il Nero avanza in e4 e cede l'Alfiere per rovinare la struttura bianca, il Bianco mina subito il pedone e4 con f3.",
    ideas: ["Il pedone e4 nero va attaccato con f3 o d3.", "Il Bianco ha la coppia degli Alfieri ma pedoni doppiati in c.", "Apertura della colonna f a favore del Bianco dopo fxe4."]
  },
  {
    eco: "A30", name: "Apertura Inglese: Sistema del Riccio (Hedgehog)", family: "Apertura Inglese",
    moves: "c4 c5 Nf3 Nf6 g3 b6 Bg2 Bb7 O-O e6 Nc3 Be7 d4 cxd4 Qxd4 d6", side: "black", level: "avanzato",
    description: "Il Nero piazza i pedoni sulla sesta traversa (a6, b6, d6, e6) e aspetta: la posizione sembra passiva ma è piena di energia. Le spinte ...b5 e ...d5 liberano tutto il potenziale.",
    ideas: ["Pazienza: i pedoni in sesta formano una molla compressa.", "Rotture liberatorie ...b5 e ...d5 al momento giusto.", "Il Bianco ha spazio e prova a evitare le rotture con pezzi ben piazzati.", "Errore tipico: rompere troppo presto e lasciare d6 debole."]
  },
  {
    eco: "A36", name: "Apertura Inglese: Variante simmetrica", family: "Apertura Inglese",
    moves: "c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 e3 e6 Nge2 Nge7", side: "both", level: "intermedio",
    description: "Entrambi i giocatori adottano lo stesso schema con fianchetto. Posizione equilibrata dove contano le piccole sfumature e il tempo in più del Bianco.",
    ideas: ["Il Bianco cerca d4 per aprire la diagonale g2.", "Piani di espansione sul lato di Donna con a3, Rb1, b4.", "La simmetria si rompe spesso con la spinta d4 o ...d5."]
  },
  {
    eco: "A39", name: "Apertura Inglese: Simmetrica con d4", family: "Apertura Inglese",
    moves: "c4 c5 Nf3 Nc6 Nc3 Nf6 g3 g6 Bg2 Bg7 O-O O-O d4 cxd4 Nxd4", side: "white", level: "avanzato",
    description: "Il Bianco apre il centro con d4 ottenendo una struttura simile al legame Maroczy. Gioco ricco di pressione sulla diagonale lunga.",
    ideas: ["Il Cavallo d4 e l'Alfiere g2 premono su c6 e b7.", "Il Nero libera il gioco con ...Nxd4 e ...Ng4 o ...Qa5.", "Lotta per la casa d5."]
  },
  {
    eco: "A40", name: "Trappola: Gambetto Englund", family: "Trappole d'apertura",
    moves: "d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#", side: "black", level: "principiante",
    description: "Trappola: il Gambetto Englund è dubbio, ma nasconde un matto famoso. Se il Bianco attacca la Donna nera con Bc3 senza pensare, il Nero chiude con Qc1#.",
    ideas: ["Con il Bianco: dopo ...Qb4+ basta giocare Nc3 o c3 invece di Bd2 per evitare guai.", "Con il Nero: la Donna in b2 attacca a1 e c1, mentre l'Alfiere b4 inchioda.", "Lezione: prima di attaccare la Donna avversaria controlla le sue risposte con scacco."]
  },
  {
    eco: "A40", name: "Difesa Inglese", family: "Difesa Inglese",
    moves: "d4 e6 c4 b6 a3 Bb7 Nc3 f5 d5 Nf6", side: "black", level: "intermedio",
    description: "Il Nero fianchetta l'Alfiere di Donna e attacca il centro bianco con ...f5 e ...Bb4. Difesa combattiva e poco teorica.",
    ideas: ["L'Alfiere b7 e il pedone f5 controllano la casa e4.", "Il Nero prova a minare il centro con ...Bb4 e ...Qh4.", "Il Bianco spinge d5 per bloccare la diagonale b7."]
  },
  {
    eco: "A44", name: "Difesa Benoni antica", family: "Difesa Benoni",
    moves: "d4 c5 d5 e5 e4 d6 Nc3 Be7 Nf3 Bg4", side: "black", level: "intermedio",
    description: "Il Nero blocca subito il centro con ...c5 ed ...e5. Posizione chiusa in cui il Nero prepara ...f5.",
    ideas: ["Centro bloccato: si gioca sui lati.", "Il Nero prepara la rottura ...f5.", "Il Bianco ha spazio e la casa b5 per i pezzi."]
  },
  {
    eco: "A45", name: "Apertura Trompowsky", family: "Apertura Trompowsky",
    moves: "d4 Nf6 Bg5 Ne4 Bf4 c5 f3 Qa5+ c3 Nf6 d5", side: "white", level: "intermedio",
    description: "2.Bg5 minaccia di raddoppiare i pedoni neri e porta subito la partita fuori dalla teoria indiana. Linea principale con 2...Ne4 e contropressione sul pedone b2.",
    ideas: ["Bxf6 rovina la struttura nera se il Nero lo permette.", "Il Bianco caccia il Cavallo e4 con f3 e occupa il centro con e4.", "Il Nero contrattacca subito con ...c5 e ...Qb6/Qa5 su b2."]
  },
  {
    eco: "A45", name: "Apertura Trompowsky: Variante 2...e6", family: "Apertura Trompowsky",
    moves: "d4 Nf6 Bg5 e6 e4 h6 Bxf6 Qxf6 Nc3 d6 Qd2 g5", side: "white", level: "intermedio",
    description: "Il Nero accetta di riprendere con la Donna ottenendo la coppia degli Alfieri; il Bianco in cambio ha un centro forte e sviluppo rapido.",
    ideas: ["Il Bianco occupa il centro con e4 e arrocca lungo.", "Il Nero conta sulla coppia degli Alfieri e su ...g5 per controllare f4.", "Posizioni sbilanciate con arrocchi opposti."]
  },
  {
    eco: "A46", name: "Attacco Torre", family: "Attacco Torre",
    moves: "d4 Nf6 Nf3 e6 Bg5 c5 e3 h6 Bh4 b6 Nbd2 Bb7", side: "white", level: "intermedio",
    description: "Sistema solido in cui il Bianco inchioda il Cavallo f6 con Bg5 e costruisce una struttura e3-c3. Poca teoria e piani chiari.",
    ideas: ["Bg5 inchioda il Cavallo e prepara e4.", "Struttura tipica: e3, c3, Nbd2, Bd3.", "La spinta e4 è il piano principale per aprire il centro."]
  },
  {
    eco: "A48", name: "Sistema di Londra: contro l'impianto Est-Indiano", family: "Sistema di Londra",
    moves: "d4 Nf6 Nf3 g6 Bf4 Bg7 e3 O-O Be2 d6 h3 c5 c3", side: "white", level: "principiante",
    description: "Il Bianco sviluppa l'Alfiere in f4 prima di chiudere con e3, anche contro il fianchetto nero. Struttura solida con h3 per conservare l'Alfiere.",
    ideas: ["h3 offre una ritirata all'Alfiere f4 contro ...Nh5.", "Struttura c3-d4-e3 molto solida.", "Il Nero di solito reagisce con ...c5 o ...e5."]
  },
  {
    eco: "A51", name: "Gambetto di Budapest: Variante Fajarowicz", family: "Gambetto di Budapest",
    moves: "d4 Nf6 c4 e5 dxe5 Ne4 Nf3 Bb4+ Bd2 Nxd2 Nbxd2 Nc6", side: "black", level: "intermedio",
    description: "Variante tagliente del Budapest: il Cavallo salta in e4 invece di g4. Il Nero cerca sviluppo rapido e trappole tattiche.",
    ideas: ["Il Cavallo e4 è attivo ma può diventare un bersaglio.", "Il Nero recupera spesso il pedone e5 con ...Nc6 e ...Qe7.", "Il Bianco deve sviluppare con calma e restituire materiale se serve."]
  },
  {
    eco: "A52", name: "Gambetto di Budapest", family: "Gambetto di Budapest",
    moves: "d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 e3 Ngxe5 Nxe5 Nxe5 Be2", side: "black", level: "intermedio",
    description: "Il Nero sacrifica temporaneamente il pedone e5 e lo recupera con ...Ng4 e ...Nc6. Gioco attivo e ricco di trappole.",
    ideas: ["Il pedone e5 si recupera quasi sempre con ...Nc6 e ...Qe7.", "Bb4+ con pressione su d2 e sulla colonna e.", "Il Bianco cerca di sfruttare la coppia degli Alfieri e il vantaggio di spazio."]
  },
  {
    eco: "A52", name: "Trappola di Kieninger (Gambetto di Budapest)", family: "Trappole d'apertura",
    moves: "d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 a3 Ngxe5 axb4 Nd3#", side: "black", level: "principiante",
    description: "Trappola: se il Bianco cattura l'Alfiere con axb4, il Cavallo salta in d3 con matto, perché il pedone e2 è inchiodato dalla Donna in e7.",
    ideas: ["Con il Bianco: dopo ...Ngxe5 gioca Nxe5, non axb4.", "Pezzo inchiodato = pezzo che non difende: e2 non può prendere d3.", "Matto soffocato: il Re è circondato dai suoi pezzi."]
  },
  {
    eco: "A55", name: "Difesa Antico-Indiana", family: "Difesa Antico-Indiana",
    moves: "d4 Nf6 c4 d6 Nc3 e5 Nf3 Nbd7 e4 c6 Be2 Be7 O-O O-O", side: "black", level: "intermedio",
    description: "Il Nero sceglie una struttura solida con ...d6 ed ...e5, sviluppando l'Alfiere in e7 invece che in g7. Posizione elastica e poco teorica.",
    ideas: ["Il punto e5 è il pilastro della posizione nera.", "Manovre tipiche: ...Qc7, ...Re8, ...Bf8.", "Il Bianco ha più spazio e prova d5 o la pressione su d6."]
  },
  {
    eco: "A56", name: "Difesa Benoni ceca", family: "Difesa Benoni",
    moves: "d4 Nf6 c4 c5 d5 e5 Nc3 d6 e4 Be7 Nf3 O-O h3 Na6", side: "black", level: "intermedio",
    description: "Il Nero chiude il centro con ...c5 ed ...e5: niente rischi, gioco di manovra e preparazione della rottura ...f5 o ...b5.",
    ideas: ["Centro chiuso: conta la manovra dei pezzi.", "Rotture tipiche del Nero: ...f5 o ...b5.", "Il Bianco gioca sul lato di Re con g4 o sul lato di Donna con a3-b4."]
  },
  {
    eco: "A58", name: "Gambetto Benko: Accettato", family: "Gambetto Benko",
    moves: "d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1 g6 g3 Bg7 Kg2", side: "black", level: "intermedio",
    description: "Il Nero sacrifica un pedone per ottenere colonne aperte a e b e una pressione duratura sul lato di Donna. Anche nei finali il compenso resta.",
    ideas: ["Torri sulle colonne a e b contro a2 e b2.", "Alfiere g7 sulla diagonale lunga e Cavalli verso b4 o c4.", "Il Bianco cerca di consolidare e sfruttare il pedone in più con e5 o a4.", "Il compenso è a lungo termine: niente fretta di recuperare il pedone."]
  },
  {
    eco: "A62", name: "Difesa Benoni moderna: Variante del fianchetto", family: "Difesa Benoni",
    moves: "d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 Nf3 g6 g3 Bg7 Bg2 O-O O-O Re8", side: "both", level: "avanzato",
    description: "Il Bianco fianchetta l'Alfiere di Re contro la Benoni moderna: posizione solida che limita il contrattacco nero sul lato di Donna.",
    ideas: ["Il Nero ha la maggioranza sul lato di Donna e cerca ...b5.", "Il Bianco controlla e4 e prepara Nd2-c4 su d6.", "La diagonale g7 del Nero è il suo pezzo migliore."]
  },
  {
    eco: "A67", name: "Difesa Benoni moderna: Attacco Taimanov", family: "Difesa Benoni",
    moves: "d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 f4 Bg7 Bb5+ Nfd7 a4", side: "white", level: "avanzato",
    description: "L'attacco più pericoloso contro la Benoni: f4 e Bb5+ disturbano lo sviluppo nero e preparano la spinta e5.",
    ideas: ["Spinta e5 per sfondare il centro.", "Bb5+ costringe il Nero a un posizionamento scomodo.", "Il Nero deve contrattaccare subito con ...Qh4+ o ...a6."]
  },
  {
    eco: "A77", name: "Difesa Benoni moderna: Variante classica", family: "Difesa Benoni",
    moves: "d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O Re8 Nd2", side: "both", level: "avanzato",
    description: "Struttura tipica della Benoni: il Bianco ha la maggioranza al centro, il Nero quella sul lato di Donna. Nd2 prepara Nc4 contro d6.",
    ideas: ["Il Bianco prepara la rottura e5 e la pressione su d6 con Nc4.", "Il Nero gioca ...a6 e ...b5 oppure ...Na6-c7.", "La casa e5 è un punto di forza per il Nero."]
  },
  {
    eco: "A83", name: "Difesa Olandese: Gambetto Staunton", family: "Difesa Olandese",
    moves: "d4 f5 e4 fxe4 Nc3 Nf6 Bg5 e6 Nxe4 Be7 Bxf6 Bxf6 Nf3", side: "white", level: "intermedio",
    description: "Il Bianco sacrifica il pedone e4 per sfruttare le debolezze create da ...f5. Sviluppo rapido e attacco contro il Re nero.",
    ideas: ["Sfruttare la diagonale h5-e8 indebolita.", "Recupero del pedone con Bxf6 e Nxe4.", "Il Nero deve sviluppare con cura ed evitare di restare indietro."]
  },
  {
    eco: "A87", name: "Difesa Olandese: Variante Leningrado", family: "Difesa Olandese",
    moves: "d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6 Nc3 Qe8 d5", side: "black", level: "avanzato",
    description: "L'Olandese con fianchetto: il Nero combina ...f5 con l'Alfiere g7, come in una Est-Indiana. Gioco dinamico con la spinta ...e5.",
    ideas: ["Spinta ...e5 sostenuta dalla Donna in e8.", "Pressione dell'Alfiere g7 sulla diagonale lunga.", "Il Bianco spinge d5 per bloccare il centro e attaccare sul lato di Donna."]
  },
  {
    eco: "A90", name: "Difesa Olandese: Stonewall", family: "Difesa Olandese",
    moves: "d4 e6 c4 f5 g3 Nf6 Bg2 d5 Nf3 c6 O-O Bd6 b3 Qe7", side: "black", level: "intermedio",
    description: "Il Nero piazza i pedoni su c6, d5, e6, f5: un muro di pietra che controlla e4. Prezzo da pagare: la casa e5 e l'Alfiere c8 debole.",
    ideas: ["Avamposto in e4 per il Cavallo.", "Attacco di Re con ...Qe8-h5 e ...g5.", "Problema: l'Alfiere c8, spesso attivato con ...b6 e ...Ba6 o ...Bd7-e8-h5.", "Il Bianco cambia l'Alfiere scuro con Ba3 o Bf4 e occupa e5."]
  },
  {
    eco: "A96", name: "Difesa Olandese: Variante classica", family: "Difesa Olandese",
    moves: "d4 f5 c4 Nf6 g3 e6 Bg2 Be7 Nf3 O-O O-O d6 Nc3", side: "black", level: "intermedio",
    description: "Struttura flessibile con ...d6 ed ...e6: il Nero prepara la spinta ...e5 o un attacco di Re con la Donna.",
    ideas: ["Spinta centrale ...e5 per liberare il gioco.", "Manovra ...Qe8-h5 per l'attacco.", "Il Bianco controlla e4 e cerca la spinta e4 per aprire il centro."]
  },
  {
    eco: "A97", name: "Difesa Olandese: Variante Ilyin-Zhenevsky", family: "Difesa Olandese",
    moves: "d4 f5 c4 Nf6 g3 e6 Bg2 Be7 Nf3 O-O O-O d6 Nc3 Qe8 Re1 Qg6 e4", side: "black", level: "avanzato",
    description: "Il Nero porta la Donna in e8 e poi in g6 o h5 per l'attacco sul lato di Re. Il Bianco reagisce aprendo il centro con e4.",
    ideas: ["Donna attiva in g6 o h5.", "Spinta ...e5 per bloccare il centro e attaccare.", "Il Bianco apre con e4 per sfruttare il ritardo di sviluppo nero."]
  },
  // ===================== B: 1.e4 senza 1...e5 e 1...e6 (Caro-Kann, Siciliana, Pirc, ecc.) =====================
  {
    eco: "B00", name: "Difesa Owen", family: "Difesa Owen",
    moves: "e4 b6 d4 Bb7 Bd3 e6 Nf3 c5 c3 Nf6 Qe2", side: "black", level: "intermedio",
    description: "Il Nero fianchetta subito l'Alfiere di Donna contro e4. Apertura poco esplorata in cui il Nero attacca il centro bianco con ...c5 e ...Nf6.",
    ideas: ["L'Alfiere b7 preme su e4 fin dalla prima mossa.", "Rotture ...c5 e ...d5 contro il centro bianco.", "Il Bianco difende e4 con Bd3 e Qe2 e mantiene il vantaggio di spazio."]
  },
  {
    eco: "B00", name: "Trappola nella Difesa Owen", family: "Trappole d'apertura",
    moves: "e4 b6 d4 Bb7 Bd3 f5 exf5 Bxg2 Qh5+ g6 fxg6 Nf6 gxh7+ Nxh5 Bg6#", side: "white", level: "principiante",
    description: "Trappola: il Nero spinge ...f5 troppo presto e prende in g2. Dopo Qh5+ il Bianco sacrifica la Donna e dà matto con l'Alfiere in g6.",
    ideas: ["Indebolire la diagonale e8-h5 con ...f5 è pericolosissimo.", "Lo scacco di scoperta gxh7+ attacca anche la Torre.", "Con il Nero: in apertura non catturare pedoni lontani lasciando il Re scoperto."]
  },
  {
    eco: "B00", name: "Difesa Nimzowitsch", family: "Difesa Nimzowitsch",
    moves: "e4 Nc6 Nf3 d6 d4 Nf6 Nc3 Bg4 Be2 e6 O-O Be7", side: "black", level: "intermedio",
    description: "1...Nc6 attacca subito d4 e porta a posizioni originali. Nella linea con ...d6 il Nero si sviluppa in modo solido e cede il centro per contrattaccarlo.",
    ideas: ["Pressione sul pedone d4 con ...Nc6 e ...Bg4.", "Struttura flessibile con ...d6 ed ...e6.", "Il Bianco ha spazio e deve evitare di diventare passivo."]
  },
  {
    eco: "B01", name: "Difesa Scandinava: Variante principale (3...Qa5)", family: "Difesa Scandinava",
    moves: "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6", side: "black", level: "principiante",
    description: "Il Nero riprende subito in d5 con la Donna e la sposta in a5, da dove inchioda il Cavallo c3. Struttura solida tipo Caro-Kann con l'Alfiere attivo in f5.",
    ideas: ["Sviluppare l'Alfiere c8 fuori dalla catena prima di ...e6.", "Struttura c6-e6 solida e facile da giocare.", "Il Bianco ha vantaggio di sviluppo: il Nero non deve perdere altri tempi con la Donna."]
  },
  {
    eco: "B01", name: "Difesa Scandinava: Variante 3...Qd6", family: "Difesa Scandinava",
    moves: "e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 a6 g3 Bg4 Bg2", side: "black", level: "intermedio",
    description: "Versione moderna della Scandinava: la Donna in d6 è meno esposta e controlla e5 e la diagonale verso h2.",
    ideas: ["...a6 toglie la casa b5 ai pezzi bianchi.", "Sviluppo rapido con ...Bg4, ...Nc6 e arrocco lungo.", "Il Bianco può attaccare la Donna con Nb5 o Bf4: attenzione."]
  },
  {
    eco: "B01", name: "Difesa Scandinava: Variante 3...Qd8", family: "Difesa Scandinava",
    moves: "e4 d5 exd5 Qxd5 Nc3 Qd8 d4 Nf6 Nf3 Bg4 h3 Bxf3 Qxf3 c6", side: "black", level: "intermedio",
    description: "La Donna torna a casa: il Nero accetta di essere un po' passivo in cambio di una posizione senza debolezze.",
    ideas: ["Posizione solida ma con meno spazio.", "Il Nero cede spesso la coppia degli Alfieri con ...Bxf3.", "Il Bianco sfrutta il vantaggio di sviluppo e la coppia degli Alfieri."]
  },
  {
    eco: "B01", name: "Difesa Scandinava: Variante moderna (2...Nf6)", family: "Difesa Scandinava",
    moves: "e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6 c4 Nb6 Nc3 Bg7", side: "black", level: "intermedio",
    description: "Il Nero riprende il pedone col Cavallo invece che con la Donna. Il Bianco ottiene un centro ampio, il Nero lo attacca in stile Grünfeld.",
    ideas: ["Pressione sul centro con ...Bg7, ...Nc6 e ...Bg4.", "Il Bianco ha spazio: deve evitare che il centro diventi un bersaglio.", "Il Nero non deve ritardare l'arrocco."]
  },
  {
    eco: "B01", name: "Difesa Scandinava: Gambetto Portoghese", family: "Difesa Scandinava",
    moves: "e4 d5 exd5 Nf6 d4 Bg4 f3 Bf5 Bb5+ Nbd7 c4", side: "black", level: "avanzato",
    description: "Il Nero rinuncia a recuperare subito il pedone e punta su sviluppo rapido e attacco. Linea tagliente e insidiosa nelle partite rapide.",
    ideas: ["Sviluppo veloce e pressione sulla diagonale b1-h7.", "Il Bianco deve restituire materiale al momento giusto.", "Trappole frequenti per chi difende in modo passivo."]
  },
  {
    eco: "B03", name: "Difesa Alekhine: Attacco dei quattro pedoni", family: "Difesa Alekhine",
    moves: "e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4 dxe5 fxe5 Nc6 Be3 Bf5 Nc3 e6 Nf3", side: "black", level: "avanzato",
    description: "Il Bianco accetta la provocazione e costruisce un centro enorme di quattro pedoni. Il Nero deve attaccarlo subito prima che diventi soffocante.",
    ideas: ["Il Nero mina il centro con ...Nc6, ...Bf5 e ...f6 o ...c5.", "Se il centro bianco crolla, restano molte debolezze.", "Il Bianco cerca la spinta d5 per guadagnare altro spazio."]
  },
  {
    eco: "B03", name: "Difesa Alekhine: Variante di scambio", family: "Difesa Alekhine",
    moves: "e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 exd6 cxd6 Nc3 g6 Be3 Bg7", side: "black", level: "intermedio",
    description: "Il Bianco cambia in d6 e ottiene un vantaggio di spazio, mentre il Nero ha una struttura solida e pressione su d4.",
    ideas: ["Pressione sul pedone d4 con ...Bg7 e ...Nc6.", "Struttura simmetrica-asimmetrica con c4 contro d6.", "Il Bianco gioca Rc1, b3 e cerca di sfruttare lo spazio."]
  },
  {
    eco: "B04", name: "Difesa Alekhine: Variante moderna", family: "Difesa Alekhine",
    moves: "e4 Nf6 e5 Nd5 d4 d6 Nf3 g6 Bc4 Nb6 Bb3 Bg7 Ng5 e6", side: "black", level: "intermedio",
    description: "Il Bianco non insegue il Cavallo e si sviluppa in modo naturale con Nf3. Il Nero fianchetta e contesta il pedone e5.",
    ideas: ["Il pedone e5 è sia forza sia bersaglio.", "Il Nero colpisce con ...dxe5 e ...Nc6.", "Il Bianco può provare Ng5 e Qf3 contro f7."]
  },
  {
    eco: "B05", name: "Difesa Alekhine: Variante classica", family: "Difesa Alekhine",
    moves: "e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 h3 Bh5", side: "black", level: "intermedio",
    description: "Il Nero sviluppa l'Alfiere in g4 per pressare il Cavallo f3, che sostiene il centro. Posizione solida e strategica.",
    ideas: ["Pressione su d4 tramite il Cavallo f3 inchiodato.", "Rotture ...dxe5 e ...c5 contro il centro.", "Il Bianco ha spazio e prova ad attaccare con exd6 o d5."]
  },
  {
    eco: "B06", name: "Difesa Moderna: Linea principale", family: "Difesa Moderna",
    moves: "e4 g6 d4 Bg7 Nc3 d6 Be3 a6 Qd2 Nd7 f4 b5", side: "black", level: "intermedio",
    description: "Il Nero rinuncia al centro e fianchetta subito, rimandando ...Nf6. Gioco ipermoderno con espansione sul lato di Donna.",
    ideas: ["Il centro bianco viene attaccato più tardi con ...c5 o ...e5.", "Espansione con ...a6 e ...b5.", "Il Bianco tende ad arroccare lungo e attaccare con f4, Nf3, e5."]
  },
  {
    eco: "B07", name: "Difesa Pirc: Attacco 150", family: "Difesa Pirc",
    moves: "e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 c6 f3 b5 Bh6 Bxh6 Qxh6", side: "white", level: "intermedio",
    description: "Il Bianco costruisce un attacco diretto: Be3, Qd2, Bh6 per cambiare l'Alfiere g7 e poi h4-h5. Schema semplice e molto pericoloso.",
    ideas: ["Cambiare l'Alfiere g7 con Bh6.", "Attacco sulla colonna h con h4-h5.", "Arrocco lungo e pedoni all'attacco.", "Il Nero contrattacca con ...b5-b4 e ...Qa5."]
  },
  {
    eco: "B07", name: "Difesa Pirc: Variante Byrne", family: "Difesa Pirc",
    moves: "e4 d6 d4 Nf6 Nc3 g6 Bg5 Bg7 Qd2 h6 Bh4 c6", side: "white", level: "intermedio",
    description: "Il Bianco sviluppa l'Alfiere in g5 per ostacolare ...e5 e preparare l'arrocco lungo. Sistema flessibile che limita i piani neri.",
    ideas: ["Bg5 frena la spinta ...e5.", "Arrocco lungo e attacco sul lato di Re.", "Il Nero gioca ...c6, ...b5 e talvolta ...Qa5."]
  },
  {
    eco: "B08", name: "Difesa Pirc: Variante classica", family: "Difesa Pirc",
    moves: "e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O c6 a4 Nbd7", side: "both", level: "intermedio",
    description: "Approccio tranquillo del Bianco: sviluppo naturale e arrocco corto. La lotta è strategica, con il Nero che prepara ...e5.",
    ideas: ["Il Nero prepara ...e5 con ...Nbd7 e ...c6.", "a4 impedisce l'espansione nera con ...b5.", "Il Bianco mantiene un leggero vantaggio di spazio."]
  },
  {
    eco: "B09", name: "Difesa Pirc: Attacco Austriaco", family: "Difesa Pirc",
    moves: "e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Na6 O-O c5", side: "white", level: "avanzato",
    description: "Il Bianco costruisce un centro di tre pedoni con f4 e minaccia e5. Il Nero deve contrattaccare subito con ...c5 o ...Na6.",
    ideas: ["Spinta e5 per scacciare il Cavallo f6.", "Attacco di Re con Qe1-h4 e f5.", "Il Nero contrattacca il centro con ...c5."]
  },
  {
    eco: "B10", name: "Difesa Caro-Kann: Panov accelerata", family: "Difesa Caro-Kann",
    moves: "e4 c6 c4 d5 exd5 cxd5 cxd5 Nf6 Nc3 Nxd5", side: "both", level: "intermedio",
    description: "Il Bianco gioca c4 subito, prima di d4. Struttura aperta con gioco attivo dei pezzi e possibili pedoni isolati.",
    ideas: ["Sviluppo rapido e pressione su d5.", "Il Bianco può scegliere d4 o una struttura con d3.", "Il Nero riequilibra con ...Nc6 ed ...e6."]
  },
  {
    eco: "B11", name: "Difesa Caro-Kann: Variante dei due cavalli", family: "Difesa Caro-Kann",
    moves: "e4 c6 Nc3 d5 Nf3 Bg4 h3 Bxf3 Qxf3 e6 d3 Nf6 Be2 Nbd7 O-O", side: "white", level: "intermedio",
    description: "Il Bianco sviluppa i Cavalli prima di d4. Il Nero di solito cede l'Alfiere per il Cavallo f3, dando al Bianco la coppia degli Alfieri.",
    ideas: ["Il Bianco usa la coppia degli Alfieri e spinge f4 o e5.", "Il Nero ha una struttura solida con i pedoni su case chiare.", "Spesso la partita diventa strategica e lenta."]
  },
  {
    eco: "B12", name: "Difesa Caro-Kann: Variante avanzata", family: "Difesa Caro-Kann",
    moves: "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7", side: "black", level: "intermedio",
    description: "Il Bianco chiude il centro con e5; il Nero sviluppa l'Alfiere in f5 prima di giocare ...e6 e poi attacca la catena con ...c5.",
    ideas: ["L'Alfiere c8 va sviluppato fuori prima di ...e6.", "Rottura ...c5 contro la base della catena d4.", "Il Bianco gioca sul lato di Re o con c4 a seconda della variante."]
  },
  {
    eco: "B12", name: "Difesa Caro-Kann: Avanzata con 3...c5", family: "Difesa Caro-Kann",
    moves: "e4 c6 d4 d5 e5 c5 dxc5 Nc6 Nf3 Bg4 Bb5 e6", side: "black", level: "intermedio",
    description: "Il Nero attacca subito la catena con 3...c5, accettando di perdere un tempo per colpire d4 immediatamente.",
    ideas: ["Il Nero recupera il pedone c5 con ...e6 e ...Bxc5.", "Pressione sul pedone e5 isolato dal resto della catena.", "Il Bianco prova a mantenere il pedone in c5 con Be3 o b4."]
  },
  {
    eco: "B12", name: "Difesa Caro-Kann: Avanzata, Attacco Shirov", family: "Difesa Caro-Kann",
    moves: "e4 c6 d4 d5 e5 Bf5 Nc3 e6 g4 Bg6 Nge2 c5 h4", side: "white", level: "avanzato",
    description: "Il Bianco insegue l'Alfiere f5 con i pedoni g e h, guadagnando spazio sul lato di Re. Posizioni molto taglienti.",
    ideas: ["g4 e h4 per intrappolare o scacciare l'Alfiere.", "Il Nero contrattacca il centro con ...c5.", "Entrambi i Re possono diventare insicuri."]
  },
  {
    eco: "B12", name: "Difesa Caro-Kann: Variante Fantasy", family: "Difesa Caro-Kann",
    moves: "e4 c6 d4 d5 f3 e6 Nc3 Bb4 Bf4 Ne7", side: "white", level: "intermedio",
    description: "3.f3 difende e4 con un pedone per mantenere un grande centro. Linea aggressiva che indebolisce però il lato di Re bianco.",
    ideas: ["Il Bianco vuole mantenere i pedoni su d4 ed e4.", "Il Nero colpisce con ...e5, ...c5 o ...Qb6 sulle case scure.", "Attenzione alla diagonale g1-a7 indebolita da f3."]
  },
  {
    eco: "B13", name: "Difesa Caro-Kann: Variante di scambio", family: "Difesa Caro-Kann",
    moves: "e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7 Nd2 e6", side: "white", level: "principiante",
    description: "Struttura simile a un Gambetto di Donna rifiutato a colori invertiti: il Bianco attacca sul lato di Re, il Nero gioca l'attacco di minoranza.",
    ideas: ["Il Bianco usa la casa e5 e cerca l'attacco di Re.", "Il Nero gioca ...b5-b4 (attacco di minoranza).", "Qb3 attacca b7 e disturba lo sviluppo nero."]
  },
  {
    eco: "B14", name: "Difesa Caro-Kann: Attacco Panov-Botvinnik", family: "Difesa Caro-Kann",
    moves: "e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 cxd5 Nxd5 Bd3 Nc6 O-O O-O", side: "white", level: "intermedio",
    description: "Il Bianco gioca c4 e accetta spesso un pedone isolato in d4 in cambio di gioco attivo e attacco.",
    ideas: ["Pedone isolato in d4: forza dinamica nel mediogioco.", "Il Nero blocca in d5 e cerca di cambiare i pezzi.", "Attacco sul lato di Re con Re1, Qe2, Ne5."]
  },
  {
    eco: "B15", name: "Difesa Caro-Kann: Variante Tartakower", family: "Difesa Caro-Kann",
    moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ exf6 c3 Bd6 Bd3 O-O Ne2", side: "black", level: "intermedio",
    description: "Il Nero riprende con il pedone e accetta la maggioranza sul lato di Donna del Bianco in cambio di sviluppo rapido e gioco attivo.",
    ideas: ["Sviluppo veloce e Re al sicuro con l'arrocco corto.", "Nei finali la maggioranza bianca sul lato di Donna pesa.", "Il Nero deve cercare gioco nel mediogioco."]
  },
  {
    eco: "B16", name: "Difesa Caro-Kann: Variante Bronstein-Larsen", family: "Difesa Caro-Kann",
    moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ gxf6 c3 Bf5 Nf3 e6", side: "black", level: "avanzato",
    description: "Il Nero riprende con il pedone g aprendo la colonna g per un futuro attacco. Struttura rischiosa ma combattiva.",
    ideas: ["Colonna g semiaperta per la Torre nera.", "Il Nero arrocca spesso lungo.", "Il Bianco punta sulla struttura migliore e sul Re nero meno protetto."]
  },
  {
    eco: "B17", name: "Difesa Caro-Kann: Variante Karpov", family: "Difesa Caro-Kann",
    moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Ng5 Ngf6 Bd3 e6 N1f3 Bd6 Qe2 h6 Ne4 Nxe4 Qxe4", side: "black", level: "avanzato",
    description: "4...Nd7 prepara ...Ngf6 senza permettere il doppiaggio dei pedoni. Variante solida amata da Karpov; Ng5 è la risposta più aggressiva.",
    ideas: ["Il Nero cambia pezzi per alleggerire la posizione.", "Rottura liberatoria ...c5 o ...e5.", "Attenzione al sacrificio Nxe6 o Nxf7 nelle linee con Ng5."]
  },
  {
    eco: "B17", name: "Trappola: Matto soffocato nella Caro-Kann", family: "Trappole d'apertura",
    moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#", side: "white", level: "principiante",
    description: "Trappola: dopo Qe2 il pedone e7 è inchiodato sulla colonna e. Se il Nero gioca ...Ngf6 senza pensare, Nd6 è matto soffocato.",
    ideas: ["Con il Nero: dopo Qe2 non sviluppare in f6 col Cavallo g8, gioca prima ...Ndf6.", "Un pedone inchiodato non può catturare.", "Matto soffocato: il Re è chiuso dai propri pezzi."]
  },
  {
    eco: "B19", name: "Difesa Caro-Kann: Variante classica", family: "Difesa Caro-Kann",
    moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6 Bd2", side: "black", level: "intermedio",
    description: "Il Nero sviluppa l'Alfiere in f5 e poi in g6. Il Bianco guadagna spazio con h4-h5 e arrocca spesso lungo.",
    ideas: ["L'Alfiere c8 esce prima di ...e6: niente Alfiere cattivo.", "Il pedone h5 bianco dà spazio ma può diventare debole nel finale.", "Il Nero arrocca spesso lungo e gioca ...c5 o ...Ngf6-...Qc7."]
  },
  {
    eco: "B20", name: "Difesa Siciliana: Gambetto dell'ala", family: "Difesa Siciliana",
    moves: "e4 c5 b4 cxb4 a3 d5 exd5 Qxd5 Nf3 e5", side: "white", level: "intermedio",
    description: "Il Bianco sacrifica il pedone b per deviare il pedone c nero e conquistare il centro. Gambetto romantico, rischioso per entrambi.",
    ideas: ["Il Bianco cerca di costruire il centro con d4.", "Il Nero restituisce spesso materiale con ...d5 per sviluppare.", "Linee aperte sul lato di Donna per le Torri."]
  },
  {
    eco: "B21", name: "Difesa Siciliana: Gambetto Smith-Morra", family: "Difesa Siciliana",
    moves: "e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1 e5", side: "white", level: "intermedio",
    description: "Il Bianco sacrifica un pedone per ottenere sviluppo rapido e colonne aperte (c e d). Molto pericoloso per chi non lo conosce.",
    ideas: ["Torri su c1 e d1 contro d6 e la colonna c.", "Pressione su f7 e d6 con Bc4 e Qe2.", "Il Nero deve sviluppare con cura e non avidamente.", "Attenzione alla Trappola siberiana se il Nero piazza la Donna in c7."]
  },
  {
    eco: "B21", name: "Trappola siberiana (Smith-Morra)", family: "Trappole d'apertura",
    moves: "e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3 Nd4", side: "black", level: "principiante",
    description: "Trappola: dopo ...Ng4 il Nero minaccia Qh2 matto. Se il Bianco caccia il Cavallo con h3, il salto ...Nd4 attacca la Donna e il matto in h2 resta: il Bianco perde la Donna.",
    ideas: ["Donna c7 + Cavallo g4 = minaccia di matto in h2.", "...Nd4 è un attacco doppio: Donna e matto.", "Con il Bianco: contro ...Ng4 rispondi con g3 o Rd1 ragionando sulla minaccia."]
  },
  {
    eco: "B22", name: "Difesa Siciliana: Variante Alapin (2...Nf6)", family: "Difesa Siciliana",
    moves: "e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5", side: "white", level: "intermedio",
    description: "2.c3 prepara d4 per avere un centro di pedoni. Contro 2...Nf6 il Bianco spinge e5 e si arriva a posizioni simili all'Alekhine.",
    ideas: ["Il Bianco vuole un centro classico con d4.", "Il Nero attacca il pedone e5 con ...d6 e ...Nc6.", "Spesso nasce un pedone isolato in d4 per il Bianco."]
  },
  {
    eco: "B22", name: "Difesa Siciliana: Variante Alapin (2...d5)", family: "Difesa Siciliana",
    moves: "e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be3 cxd4 cxd4 Nc6 Nc3 Qd6", side: "white", level: "intermedio",
    description: "Il Nero colpisce subito il centro con 2...d5; dopo gli scambi la Donna nera è attiva in d5, ma il Bianco ottiene un pedone isolato con gioco libero.",
    ideas: ["Pedone isolato d4: attività contro rischio nel finale.", "Il Nero blocca in d5 e cambia i pezzi.", "Il Bianco attacca con Bd3, O-O, Re1 e talvolta d5."]
  },
  {
    eco: "B23", name: "Difesa Siciliana: Attacco Grand Prix", family: "Difesa Siciliana",
    moves: "e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bc4 e6 f5", side: "white", level: "intermedio",
    description: "Il Bianco gioca f4 e punta a un attacco diretto sul lato di Re, evitando la teoria della Siciliana aperta.",
    ideas: ["Spinta f5 per aprire la colonna f.", "Manovra Qe1-h4 e Bh6 per l'attacco.", "Il Nero contrattacca con ...d5 al centro o ...b5 sul lato di Donna."]
  },
  {
    eco: "B26", name: "Difesa Siciliana: Variante chiusa", family: "Difesa Siciliana",
    moves: "e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 Be3 e6 Qd2 Rb8 Nge2", side: "white", level: "intermedio",
    description: "Il Bianco non apre il centro e prepara un attacco lento sul lato di Re con f4-f5 e Bh6. Il Nero espande sul lato di Donna.",
    ideas: ["Il Bianco gioca f4, Nf3 o Nge2, O-O e f5.", "Qd2 e Bh6 per cambiare l'Alfiere g7.", "Il Nero avanza con ...Rb8, ...b5-b4."]
  },
  {
    eco: "B29", name: "Difesa Siciliana: Variante Nimzowitsch", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 Nf6 e5 Nd5 Nc3 e6 Nxd5 exd5 d4 Nc6 dxc5 Bxc5", side: "black", level: "avanzato",
    description: "2...Nf6 invita e5 come nell'Alekhine. Il Nero ottiene sviluppo rapido in cambio di una struttura con pedone d5 isolato.",
    ideas: ["Il Nero sviluppa velocemente e attacca il pedone e5.", "Il Bianco cerca di bloccare e attaccare il pedone d5.", "Posizioni concrete: serve precisione da entrambe le parti."]
  },
  {
    eco: "B30", name: "Difesa Siciliana: Rossolimo con 3...e6", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 Nc6 Bb5 e6 O-O Nge7 Re1 a6 Bf1 d5", side: "white", level: "intermedio",
    description: "Il Bianco sviluppa l'Alfiere in b5 per evitare la Siciliana aperta. Con 3...e6 il Nero prepara ...d5 per conquistare il centro.",
    ideas: ["Il Bianco può cambiare Bxc6 per rovinare la struttura nera.", "Il Nero prepara ...d5 con ...Nge7 e ...a6.", "Spinta e5 o d4 per il Bianco a seconda della posizione."]
  },
  {
    eco: "B31", name: "Difesa Siciliana: Variante Rossolimo", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 Nc6 Bb5 g6 O-O Bg7 Re1 e5 Bxc6 dxc6 d3 Qe7", side: "white", level: "intermedio",
    description: "Contro il fianchetto nero il Bianco cambia spesso in c6, lasciando al Nero pedoni doppiati ma la coppia degli Alfieri.",
    ideas: ["Bxc6 crea pedoni doppiati in c.", "Il Bianco gioca d3, h3, Be3 e Nbd2-c4 contro e5.", "Il Nero sfrutta gli Alfieri e la spinta ...f5."]
  },
  {
    eco: "B32", name: "Difesa Siciliana: Variante Kalashnikov", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5 Nb5 d6 N1c3 a6 Na3 b5 Nd5 Nge7", side: "black", level: "avanzato",
    description: "Il Nero spinge subito ...e5 e accetta la debolezza d5 in cambio di tempo e spazio. Parente stretta della Sveshnikov.",
    ideas: ["Il buco in d5 è compensato da un gioco attivo.", "Il Cavallo bianco in a3 è fuori gioco: il Nero lo sfrutta.", "Spinta ...f5 per attaccare il centro bianco."]
  },
  {
    eco: "B33", name: "Difesa Siciliana: Variante Sveshnikov", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Bxf6 gxf6 Nd5 f5", side: "black", level: "avanzato",
    description: "Il Nero accetta un buco in d5 e una struttura rovinata in cambio della coppia degli Alfieri e di un gioco dinamico. Apertura da campioni del mondo.",
    ideas: ["Spinta ...f5 per attaccare il centro bianco.", "La coppia degli Alfieri compensa le debolezze.", "Il Bianco domina d5 e recupera il Cavallo a3 con c3-Nc2.", "Errore tipico: lasciare al Bianco il controllo totale di d5."]
  },
  {
    eco: "B35", name: "Difesa Siciliana: Dragone accelerato", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7 Be3 Nf6 Bc4 O-O Bb3 a5", side: "black", level: "intermedio",
    description: "Il Nero fianchetta senza giocare ...d6, così da poter spingere ...d5 in un solo tempo. Evita l'Attacco jugoslavo classico.",
    ideas: ["Spinta liberatoria ...d5 in un solo tempo.", "...a5-a4 contro l'Alfiere b3.", "Attenzione al Legame Maroczy con c4."]
  },
  {
    eco: "B36", name: "Difesa Siciliana: Dragone accelerato, Legame Maroczy", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 c4 Nf6 Nc3 d6 Be2 Nxd4 Qxd4 Bg7 Be3 O-O Qd2", side: "white", level: "avanzato",
    description: "Il Bianco piazza i pedoni in c4 ed e4 per impedire ...d5 e ...b5. Il Nero ha una posizione solida ma con poco spazio.",
    ideas: ["I pedoni c4-e4 controllano d5.", "Il Nero gioca ...a5, ...Be6 e ...Qa5 per alleggerire.", "Rotture nere tipiche: ...b5 o ...f5, difficili da preparare."]
  },
  {
    eco: "B42", name: "Difesa Siciliana: Variante Kan", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Nf6 O-O Qc7 Qe2 d6 c4 g6", side: "black", level: "intermedio",
    description: "Sistema flessibile con ...e6 e ...a6: il Nero rimanda lo sviluppo dei Cavalli e sceglie la struttura in base alle mosse bianche.",
    ideas: ["Flessibilità: il Nero può scegliere fra Riccio e altre strutture.", "...a6 toglie b5 ai pezzi bianchi.", "Il Bianco gioca spesso c4 per il legame Maroczy."]
  },
  {
    eco: "B44", name: "Difesa Siciliana: Taimanov, struttura Maroczy", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nb5 d6 c4 Nf6 N1c3 a6 Na3 Be7 Be2 O-O", side: "white", level: "avanzato",
    description: "Il Bianco salta in b5 contro d6 e poi blocca con c4: si arriva a una struttura tipo Riccio, con spazio per il Bianco.",
    ideas: ["Il pedone d6 è il bersaglio principale.", "Il Nero prepara ...b6, ...Bb7 e la rottura ...d5 o ...b5.", "Il Cavallo a3 rientra spesso via c2."]
  },
  {
    eco: "B45", name: "Difesa Siciliana: Variante dei quattro cavalli", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Ndb5 Bb4 a3 Bxc3+ Nxc3 d5 exd5 exd5", side: "black", level: "intermedio",
    description: "Il Nero sviluppa rapidamente entrambi i Cavalli e contro Ndb5 risponde con ...Bb4 e ...d5, accettando un pedone isolato.",
    ideas: ["Sviluppo rapido e gioco attivo.", "Pedone isolato in d5 dopo gli scambi.", "Il Bianco ha la coppia degli Alfieri."]
  },
  {
    eco: "B48", name: "Difesa Siciliana: Variante Taimanov", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6 Qd2 Nf6 O-O-O Bb4 f3", side: "black", level: "avanzato",
    description: "Il Nero sviluppa il Cavallo in c6 e la Donna in c7, mantenendo flessibile il pedone d. Contro l'attacco inglese si gioca ad arrocchi opposti.",
    ideas: ["Flessibilità: ...d6 o ...d5 a seconda dei casi.", "...Bb4 inchioda il Cavallo c3 e preme su e4.", "Il Bianco attacca con g4-g5 e arrocco lungo."]
  },
  {
    eco: "B52", name: "Difesa Siciliana: Variante Mosca", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 O-O Nc6 c3 Nf6 Re1 e6 d4", side: "white", level: "intermedio",
    description: "Il Bianco evita la teoria della Najdorf con 3.Bb5+ e cambia l'Alfiere chiaro. Posizioni solide e strategiche.",
    ideas: ["Il Bianco costruisce il centro con c3 e d4.", "Gli scambi riducono il potenziale dinamico del Nero.", "Il Nero equilibra con ...e6 o ...g6 e un buon sviluppo."]
  },
  {
    eco: "B53", name: "Difesa Siciliana: Variante Chekhover", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Qxd4 Nc6 Bb5 Bd7 Bxc6 Bxc6 Nc3 Nf6 Bg5 e6 O-O-O", side: "white", level: "intermedio",
    description: "Il Bianco riprende con la Donna in d4 e, dopo ...Nc6, la protegge con Bb5. Gioco rapido con arrocco lungo.",
    ideas: ["Sviluppo veloce e arrocco lungo.", "Pressione sul pedone d6 con Rd1 o Rhe1.", "Il Nero ha la coppia degli Alfieri e una posizione solida."]
  },
  {
    eco: "B56", name: "Difesa Siciliana: Variante classica", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6", side: "black", level: "intermedio",
    description: "Il Nero sviluppa entrambi i Cavalli senza impegnarsi con ...a6, ...g6 o ...e6. Porta alle varianti Richter-Rauzer, Sozin e Boleslavsky.",
    ideas: ["Sviluppo naturale e flessibile.", "Il Nero sceglie poi fra ...e6, ...e5 o ...g6.", "Il Bianco sceglie fra Bg5, Bc4 e Be2."]
  },
  {
    eco: "B58", name: "Difesa Siciliana: Variante Boleslavsky", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Be2 e5 Nb3 Be7 O-O O-O", side: "black", level: "intermedio",
    description: "Contro il tranquillo 6.Be2 il Nero spinge ...e5 e accetta il buco in d5 in cambio di spazio e controllo del centro.",
    ideas: ["Il punto chiave è d5: il Nero lo controlla con ...Be6 e ...Nf6.", "La spinta ...d5 libera completamente il gioco nero.", "Il Bianco cerca di occupare d5 con Nd5 o Bf3."]
  },
  {
    eco: "B67", name: "Difesa Siciliana: Attacco Richter-Rauzer", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bg5 e6 Qd2 a6 O-O-O Bd7 f4 b5", side: "white", level: "avanzato",
    description: "Il Bianco sviluppa l'Alfiere in g5, la Donna in d2 e arrocca lungo. Partita ad arrocchi opposti con attacchi reciproci.",
    ideas: ["Bxf6 può rovinare la struttura nera.", "Attacco con f4, e5 o f5.", "Il Nero contrattacca con ...b5-b4 sul lato di Donna."]
  },
  {
    eco: "B70", name: "Difesa Siciliana: Variante del Dragone", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6", side: "black", level: "intermedio",
    description: "Il Nero fianchetta l'Alfiere di Re, la cui diagonale ricorda la coda di un drago. Una delle varianti più taglienti degli scacchi.",
    ideas: ["L'Alfiere g7 è il cuore della posizione nera.", "Contrattacco sulla colonna c con ...Rc8 e sacrifici di qualità in c3.", "Il Bianco sceglie fra attacco jugoslavo e sistemi tranquilli."]
  },
  {
    eco: "B73", name: "Difesa Siciliana: Dragone, Variante classica", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be2 Bg7 O-O O-O Be3 Nc6 Nb3 Be6", side: "black", level: "intermedio",
    description: "Il Bianco sceglie uno sviluppo tranquillo con arrocco corto. Gioco più posizionale del Dragone jugoslavo.",
    ideas: ["Il Nero gioca ...Be6, ...a5-a4 e ...Rc8.", "Il Bianco prova f4-f5 contro l'Alfiere e6.", "La spinta ...d5 libera la posizione nera."]
  },
  {
    eco: "B76", name: "Difesa Siciliana: Dragone, Attacco jugoslavo con 9.O-O-O", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 O-O-O d5", side: "black", level: "avanzato",
    description: "Contro l'arrocco lungo immediato il Nero sacrifica o cambia subito con ...d5, aprendo il centro prima che l'attacco bianco parta.",
    ideas: ["...d5 apre il centro contro il Re bianco in c1.", "Il Nero accetta spesso finali con un pedone in meno ma pezzi attivi.", "Il Bianco deve conoscere bene le linee forzate."]
  },
  {
    eco: "B78", name: "Difesa Siciliana: Dragone, Attacco jugoslavo", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5", side: "both", level: "avanzato",
    description: "La lotta più tagliente: il Bianco attacca con h4-h5 e Bh6, il Nero sulla colonna c con sacrifici di qualità in c3.",
    ideas: ["Il Bianco: h4-h5, Bh6 per cambiare l'Alfiere g7 e aprire la colonna h.", "Il Nero: ...Rc8, ...Ne5-c4 e ...Rxc3.", "Chi arriva prima vince: ogni tempo conta.", "L'Alfiere b3 protegge il Re bianco e attacca f7."]
  },
  {
    eco: "B80", name: "Difesa Siciliana: Scheveningen, Attacco inglese", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 Be3 a6 f3 b5 Qd2 Bb7 g4", side: "white", level: "avanzato",
    description: "Il Bianco usa lo schema Be3, f3, Qd2, g4 e arrocco lungo contro la struttura Scheveningen. Attacco di pedoni sul lato di Re.",
    ideas: ["g4-g5 per scacciare il Cavallo f6.", "Arrocco lungo e Torri sul lato di Re.", "Il Nero contrattacca con ...b5-b4 e ...Nbd7-b6."]
  },
  {
    eco: "B81", name: "Difesa Siciliana: Scheveningen, Attacco Keres", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 g4 h6 h4 Nc6 Rg1", side: "white", level: "avanzato",
    description: "Il Bianco spinge subito g4 per cacciare il Cavallo f6 e guadagnare spazio. Arma molto pericolosa contro la Scheveningen pura.",
    ideas: ["g4-g5 per scacciare il Cavallo e controllare il centro.", "Il Nero frena con ...h6, ma crea un gancio per il Bianco.", "Gioco tagliente e molto teorico."]
  },
  {
    eco: "B85", name: "Difesa Siciliana: Scheveningen classica", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 Be2 Be7 O-O O-O f4 Nc6 Be3 a6 Kh1 Qc7", side: "black", level: "avanzato",
    description: "Il Nero forma il piccolo centro e6-d6, solido e flessibile. Il Bianco attacca con f4, Qe1-g3 e la spinta e5 o g4.",
    ideas: ["Il piccolo centro e6-d6 controlla d5 ed e5.", "Rottura tipica nera: ...d5 o ...e5 al momento giusto.", "Il Bianco attacca con g4-g5 o con Qe1-g3."]
  },
  {
    eco: "B87", name: "Difesa Siciliana: Najdorf, Attacco Fischer-Sozin", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 Bb3 b5 O-O Be7 Qf3 Qc7", side: "white", level: "avanzato",
    description: "Il Bianco punta l'Alfiere su e6 e f7, preparando sacrifici in e6 o la spinta f4-f5. Arma prediletta di Fischer.",
    ideas: ["L'Alfiere b3 mira a e6: sacrifici Nxe6 o Bxe6.", "Spinta f4-f5 per aprire il centro.", "Il Nero gioca ...b5-b4 per cacciare il Cavallo c3."]
  },
  {
    eco: "B88", name: "Difesa Siciliana: Attacco Sozin", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bc4 e6 Bb3 Be7 Be3 O-O", side: "white", level: "avanzato",
    description: "Contro la Siciliana classica il Bianco piazza l'Alfiere in c4-b3 sulla diagonale di e6 e prepara f4-f5.",
    ideas: ["Pressione su e6 per indebolire il centro nero.", "Spinta f4-f5 o arrocco lungo (Velimirović).", "Il Nero cerca ...Na5 per cambiare l'Alfiere b3."]
  },
  {
    eco: "B89", name: "Difesa Siciliana: Attacco Velimirović", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bc4 e6 Be3 Be7 Qe2 a6 O-O-O Qc7 Bb3", side: "white", level: "avanzato",
    description: "La versione più violenta della Sozin: Donna in e2, arrocco lungo e attacco con g4-g5. Sacrifici in d5, e6 e f5 all'ordine del giorno.",
    ideas: ["Avanzata g4-g5 e Rhg1.", "Sacrifici tematici Nd5 o Nf5.", "Il Nero deve contrattaccare subito con ...b5 e ...Na5."]
  },
  {
    eco: "B90", name: "Difesa Siciliana: Variante Najdorf", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", side: "black", level: "intermedio",
    description: "5...a6 è la mossa più flessibile della Siciliana: impedisce Nb5 e Bb5 e prepara ...e5 o ...e6. L'apertura preferita di Fischer e Kasparov.",
    ideas: ["...a6 toglie le case b5 ai pezzi bianchi.", "Il Nero sceglie poi ...e5 o ...e6 secondo la mossa bianca.", "Espansione con ...b5 e pressione sulla colonna c."]
  },
  {
    eco: "B90", name: "Difesa Siciliana: Najdorf, Attacco inglese", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7 g4", side: "both", level: "avanzato",
    description: "Il Bianco gioca Be3, f3, Qd2 e arrocco lungo, poi attacca con g4-g5. Il Nero contrattacca sul lato di Donna con ...b5-b4.",
    ideas: ["Lotta per la casa d5: Nd5 o ...d5 cambiano tutto.", "Il Bianco spinge g4-g5 e h4.", "Il Nero gioca ...b5-b4 e ...Rc8, spesso sacrificando in c3."]
  },
  {
    eco: "B90", name: "Difesa Siciliana: Najdorf, Attacco Adams (6.h3)", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 h3 e5 Nde2 h5 g3 Be6", side: "white", level: "avanzato",
    description: "6.h3 prepara g4 per guadagnare spazio sul lato di Re. Linea moderna e ricca di idee nuove.",
    ideas: ["g4 per controllare f5 e cacciare il Cavallo f6.", "Il Nero frena con ...h5 indebolendo però g5.", "Il Bianco può riorganizzarsi con Bg2 e Nd5."]
  },
  {
    eco: "B92", name: "Difesa Siciliana: Najdorf, Variante Opocensky", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O Be3 Be6", side: "both", level: "intermedio",
    description: "Il Bianco sceglie uno sviluppo tranquillo con Be2 e arrocco corto. La lotta è strategica e ruota attorno alla casa d5.",
    ideas: ["La casa d5 è il punto chiave.", "Il Bianco gioca f4 o a4 per limitare ...b5.", "Il Nero libera con ...d5 se possibile."]
  },
  {
    eco: "B97", name: "Difesa Siciliana: Najdorf, Pedone avvelenato", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Qb6 Qd2 Qxb2 Rb1 Qa3", side: "black", level: "avanzato",
    description: "Il Nero cattura il pedone b2 con la Donna, perdendo tempo ma guadagnando materiale. Una delle linee più analizzate della storia.",
    ideas: ["Il Nero ha un pedone in più ma è indietro nello sviluppo.", "Il Bianco attacca con f5 o e5 e sacrifici al centro.", "Serve preparazione teorica precisa per entrambi."]
  },
  {
    eco: "B99", name: "Difesa Siciliana: Najdorf, Linea principale con 6.Bg5", family: "Difesa Siciliana",
    moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7 O-O-O Nbd7 g4 b5", side: "both", level: "avanzato",
    description: "L'attacco classico contro la Najdorf: Bg5, f4, Qf3 e arrocco lungo. Il Bianco attacca con g4-g5, il Nero con ...b5-b4.",
    ideas: ["Inchiodatura del Cavallo f6 e spinta e5 o g5.", "Il Nero contrattacca con ...b5 e ...Bb7 su e4.", "Sacrifici in e6, d5 o b5 sono frequenti."]
  },
  // ===================== C: Francese e 1.e4 e5 =====================
  {
    eco: "C00", name: "Difesa Francese: Posizione di base", family: "Difesa Francese",
    moves: "e4 e6 d4 d5", side: "black", level: "principiante",
    description: "Il Nero sostiene ...d5 con ...e6 e sfida subito il pedone e4. Difesa solida e controattaccante; il suo problema storico è l'Alfiere c8 chiuso dietro i pedoni.",
    ideas: ["Il Nero attacca la catena bianca con ...c5 e ...f6.", "L'Alfiere c8 va attivato con ...b6-Ba6 o dopo ...f6-e5.", "Il Bianco sceglie fra Nc3, Nd2, e5 ed exd5."]
  },
  {
    eco: "C00", name: "Attacco Est-Indiano contro la Francese", family: "Attacco Est-Indiano",
    moves: "e4 e6 d3 d5 Nd2 Nf6 Ngf3 c5 g3 Nc6 Bg2 Be7 O-O O-O Re1 b5 e5 Nd7", side: "white", level: "intermedio",
    description: "Il Bianco evita la teoria francese con uno schema fisso: d3, Nd2, g3, Bg2, O-O e la spinta e5. L'attacco arriva sul lato di Re.",
    ideas: ["e5 guadagna spazio e caccia il Cavallo f6.", "Attacco con Nf1-h2-g4, h4 e Bf4.", "Il Nero corre sul lato di Donna con ...b5-b4 e ...a5-a4."]
  },
  {
    eco: "C01", name: "Difesa Francese: Variante di scambio", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O", side: "both", level: "principiante",
    description: "Il Bianco cambia subito in d5: la struttura diventa simmetrica e l'Alfiere c8 nero si libera. Posizione tranquilla ma non per forza patta.",
    ideas: ["Struttura simmetrica: conta l'attività dei pezzi.", "L'Alfiere c8 nero è finalmente libero.", "Lotta per la colonna e e per la casa e5/e4."]
  },
  {
    eco: "C02", name: "Difesa Francese: Variante avanzata", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5", side: "black", level: "principiante",
    description: "Il Bianco spinge e5 e guadagna spazio; il Nero attacca la base della catena (d4) con ...c5, ...Nc6 e ...Qb6.",
    ideas: ["Attaccare la base della catena: d4.", "Rottura ...f6 contro la testa della catena (e5).", "Il Bianco difende d4 e attacca sul lato di Re.", "...c4 chiude il lato di Donna e prepara ...Na5-b3."]
  },
  {
    eco: "C02", name: "Difesa Francese: Avanzata, Gambetto Milner-Barry", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O Nxd4 Nxd4 Qxd4 Nc3", side: "white", level: "avanzato",
    description: "Il Bianco sacrifica il pedone d4 per un enorme vantaggio di sviluppo e minacce come Nb5. Gambetto pericoloso e tagliente.",
    ideas: ["Nb5 attacca la Donna e minaccia Nd6+.", "Il Re nero resta al centro.", "Il Nero deve restituire il materiale al momento giusto."]
  },
  {
    eco: "C02", name: "Trappola nella Francese avanzata", family: "Trappole d'apertura",
    moves: "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4 Nxd4 Qxd4 Bb5+", side: "white", level: "principiante",
    description: "Trappola: il Nero prende due volte in d4 ma dimentica lo scacco di scoperta: Bb5+ libera la colonna d e la Donna d1 cattura la Donna nera in d4.",
    ideas: ["Con il Nero: prima di ...Nxd4 gioca ...Bd7 per bloccare lo scacco in b5.", "Scacco di scoperta: l'Alfiere si sposta e libera la Donna.", "Lezione: controlla sempre le linee fra la tua Donna e la Donna avversaria."]
  },
  {
    eco: "C06", name: "Difesa Francese: Tarrasch chiusa", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6 exf6 Nxf6 Nf3 Bd6", side: "both", level: "intermedio",
    description: "Contro 3...Nf6 il Bianco spinge e5 e costruisce una catena solida. Il Nero colpisce con ...c5 e ...f6, ottenendo pezzi attivi ma un pedone e6 debole.",
    ideas: ["Il pedone arretrato e6 è il punto debole nero.", "La casa e5 è un avamposto per il Bianco.", "Il Nero ha gioco sulla colonna f e sulle case centrali."]
  },
  {
    eco: "C07", name: "Difesa Francese: Tarrasch, Variante 3...c5 4...Qxd5", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nd2 c5 exd5 Qxd5 Ngf3 cxd4 Bc4 Qd6 O-O Nf6 Nb3 Nc6 Nbxd4 Nxd4 Nxd4", side: "black", level: "intermedio",
    description: "Il Nero ottiene una maggioranza di pedoni al centro (e6 contro nessun pedone d bianco) in cambio di un leggero ritardo di sviluppo.",
    ideas: ["Il Nero ha la maggioranza centrale: utile nel finale.", "Il Bianco sfrutta il vantaggio di sviluppo e attacca.", "Il Nero deve evitare di perdere tempo con la Donna."]
  },
  {
    eco: "C09", name: "Difesa Francese: Tarrasch aperta", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nd2 c5 exd5 exd5 Ngf3 Nc6 Bb5 Bd6 O-O Ne7 dxc5 Bxc5 Nb3 Bd6", side: "white", level: "intermedio",
    description: "Il Nero accetta un pedone isolato in d5 in cambio di pezzi attivi. Il Bianco blocca in d4 e punta ai finali favorevoli.",
    ideas: ["Il Bianco blocca il pedone d5 con un Cavallo in d4.", "Il Nero cerca attività e attacco sul lato di Re.", "Gli scambi favoriscono il Bianco."]
  },
  {
    eco: "C10", name: "Difesa Francese: Variante Rubinstein", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6 Nxf6+ Nxf6 Bd3 c5", side: "black", level: "intermedio",
    description: "Il Nero cede il centro con ...dxe4 per ottenere una posizione solida e senza debolezze. Il Bianco ha più spazio e un leggero vantaggio di sviluppo.",
    ideas: ["Il Nero libera il gioco con ...c5.", "Lo sviluppo dell'Alfiere c8 in b7 è spesso la soluzione.", "Il Bianco può arroccare lungo e attaccare."]
  },
  {
    eco: "C10", name: "Difesa Francese: Variante Fort Knox", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nc3 dxe4 Nxe4 Bd7 Nf3 Bc6 Bd3 Nd7 O-O Ngf6", side: "black", level: "intermedio",
    description: "Il Nero risolve il problema dell'Alfiere c8 portandolo in c6, dove si cambia spesso con un pezzo bianco. Posizione solidissima.",
    ideas: ["L'Alfiere c6 si scambia per eliminare il pezzo cattivo nero.", "Struttura compatta, difficile da sfondare.", "Il Bianco ha la coppia degli Alfieri o più spazio."]
  },
  {
    eco: "C11", name: "Difesa Francese: Variante Steinitz", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5 Qd2", side: "both", level: "avanzato",
    description: "Il Bianco sostiene e5 con f4 e costruisce un forte centro. Il Nero attacca d4 e cerca l'arrocco o il gioco con ...a6-b5.",
    ideas: ["Il Bianco arrocca lungo e attacca sul lato di Re con f5 o g4.", "Il Nero contrattacca con ...a6, ...b5 e ...Qb6.", "La casa d4 è il centro della lotta."]
  },
  {
    eco: "C11", name: "Difesa Francese: Variante Burn", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nc3 Nf6 Bg5 dxe4 Nxe4 Be7 Bxf6 Bxf6 Nf3 Nd7 Qd2", side: "black", level: "intermedio",
    description: "Il Nero cede il centro dopo 4.Bg5 e ottiene la coppia degli Alfieri. Posizione solida con piani di rottura ...c5 o ...e5.",
    ideas: ["Coppia degli Alfieri per il Nero.", "Rotture ...c5 ed ...e5 per liberare il gioco.", "Il Bianco arrocca spesso lungo e gioca per lo spazio."]
  },
  {
    eco: "C12", name: "Difesa Francese: Variante MacCutcheon", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nc3 Nf6 Bg5 Bb4 e5 h6 Bd2 Bxc3 bxc3 Ne4 Qg4 g6", side: "black", level: "avanzato",
    description: "Il Nero contrattacca subito con ...Bb4 invece di difendersi. Linee molto tattiche, con arrocchi incerti.",
    ideas: ["Il Nero cede l'Alfiere per rovinare la struttura bianca.", "Il Bianco attacca g7 con Qg4.", "Il Re nero spesso resta al centro o va sul lato di Donna."]
  },
  {
    eco: "C13", name: "Difesa Francese: Attacco Alekhine-Chatard", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 h4 Bxg5 hxg5 Qxg5 Nh3", side: "white", level: "avanzato",
    description: "Il Bianco offre il pedone g5 per aprire la colonna h e ottenere un attacco rapido. Il Nero può accettare o declinare con ...c5 o ...a6.",
    ideas: ["Apertura della colonna h per la Torre.", "Il Cavallo h3 va in f4 con tempo sulla Donna.", "Il Nero deve restituire il materiale se l'attacco diventa troppo forte."]
  },
  {
    eco: "C14", name: "Difesa Francese: Variante classica", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5 Qd2 Nc6", side: "both", level: "intermedio",
    description: "Linea principale storica: dopo il cambio degli Alfieri scuri il Bianco sostiene e5 con f4, il Nero attacca d4 con ...c5.",
    ideas: ["Cambiato l'Alfiere scuro, le case scure nere sono più deboli.", "Il Nero attacca d4 con ...c5, ...Nc6 e ...Qb6.", "Il Bianco può arroccare lungo e attaccare sul lato di Re."]
  },
  {
    eco: "C15", name: "Difesa Francese: Variante Winawer", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nc3 Bb4", side: "black", level: "intermedio",
    description: "3...Bb4 inchioda il Cavallo c3 e minaccia ...dxe4. Le posizioni che ne derivano sono sbilanciate: il Nero rovina la struttura bianca, il Bianco ottiene la coppia degli Alfieri.",
    ideas: ["Inchiodatura del Cavallo c3 e pressione su e4.", "Dopo e5 il Nero colpisce con ...c5.", "Il Bianco spesso ottiene pedoni doppiati in c ma molto spazio."]
  },
  {
    eco: "C18", name: "Difesa Francese: Winawer, Pedone avvelenato", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7 Qxg7 Rg8 Qxh7 cxd4 Ne2 Nbc6 f4", side: "both", level: "avanzato",
    description: "Il Bianco prende i pedoni g7 e h7 con la Donna, il Nero distrugge il centro bianco. Linea caotica e teorica.",
    ideas: ["Il Bianco ha pedoni passati sul lato di Re (h).", "Il Nero attacca sul centro e sulla colonna c.", "Il Re nero resta al centro o va in d8."]
  },
  {
    eco: "C19", name: "Difesa Francese: Winawer, Variante posizionale", family: "Difesa Francese",
    moves: "e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Nf3 Nbc6 a4 Qa5 Qd2 Bd7", side: "white", level: "avanzato",
    description: "Invece di Qg4 il Bianco sviluppa con Nf3 e a4, preparando Ba3 per sfruttare la coppia degli Alfieri.",
    ideas: ["Ba3 punta alle case scure deboli del Nero.", "Il Nero gioca ...Qa5, ...Bd7 e ...c4 per chiudere.", "Lotta strategica lunga."]
  },
  {
    eco: "C20", name: "Trappola: Matto del barbiere", family: "Trappole d'apertura",
    moves: "e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#", side: "white", level: "principiante",
    description: "Trappola: la Donna e l'Alfiere attaccano insieme f7, difeso solo dal Re. Se il Nero non se ne accorge, Qxf7 è matto in quattro mosse.",
    ideas: ["f7 è il punto debole del Nero all'inizio: è difeso solo dal Re.", "Con il Nero: difendi con ...g6 o ...Qe7 prima di sviluppare in f6.", "Uscire presto con la Donna funziona solo contro chi non difende."]
  },
  {
    eco: "C20", name: "Matto del barbiere: come difendersi", family: "Trappole d'apertura",
    moves: "e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 Ne2 Bg7", side: "black", level: "principiante",
    description: "La difesa corretta contro Qh5 e Bc4: ...g6 caccia la Donna, poi ...Nf6 chiude la diagonale verso f7 e il Nero si sviluppa con tempo.",
    ideas: ["...g6 attacca la Donna e guadagna un tempo.", "...Nf6 blocca la Donna in f3 e difende f7.", "Poi sviluppo normale: ...Bg7, ...O-O, ...d6.", "Il Bianco ha perso tempo: il Nero sta bene."]
  },
  {
    eco: "C21", name: "Gambetto Danese", family: "Gambetto Danese",
    moves: "e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 d5 Bxd5 Nf6", side: "white", level: "intermedio",
    description: "Il Bianco sacrifica due pedoni per avere due Alfieri potentissimi puntati contro il Re nero. Il Nero deve restituire materiale con ...d5.",
    ideas: ["Gli Alfieri c4 e b2 puntano su f7 e g7.", "Il Nero restituisce materiale con ...d5 per sviluppare.", "Contro una difesa precisa il Bianco ha solo compenso, non vantaggio."]
  },
  {
    eco: "C22", name: "Partita del Centro", family: "Partita del Centro",
    moves: "e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6 Nc3 Bb4 Bd2 O-O O-O-O Re8", side: "white", level: "principiante",
    description: "Il Bianco riprende subito in d4 con la Donna, che però viene attaccata con tempo da ...Nc6. Gioco aperto con arrocchi opposti.",
    ideas: ["Il Bianco arrocca lungo e attacca sul lato di Re.", "Il Nero guadagna tempi attaccando la Donna.", "Pressione nera sul pedone e4 con ...Re8."]
  },
  {
    eco: "C24", name: "Partita d'Alfiere", family: "Partita d'Alfiere",
    moves: "e4 e5 Bc4 Nf6 d3 c6 Nf3 d5 Bb3 Bd6 Nc3", side: "white", level: "principiante",
    description: "Il Bianco sviluppa subito l'Alfiere verso f7 e mantiene la flessibilità. Spesso traspone nella Partita Italiana o nella Viennese.",
    ideas: ["Pressione su f7.", "Piano flessibile: f4 come nel Gambetto di Re o d3 tranquillo.", "Il Nero occupa il centro con ...c6 e ...d5."]
  },
  {
    eco: "C26", name: "Partita Viennese: Variante Mieses", family: "Partita Viennese",
    moves: "e4 e5 Nc3 Nf6 g3 d5 exd5 Nxd5 Bg2 Nxc3 bxc3 Bd6 Nf3 O-O O-O", side: "white", level: "intermedio",
    description: "Il Bianco fianchetta l'Alfiere di Re nella Viennese. Gioco posizionale con pressione sulla diagonale lunga.",
    ideas: ["L'Alfiere g2 preme sulla diagonale h1-a8.", "Il Bianco gioca d3/d4 e Rb1 contro b7.", "Il Nero ha un centro solido e sviluppo facile."]
  },
  {
    eco: "C27", name: "Partita Viennese: Variante Frankenstein-Dracula", family: "Partita Viennese",
    moves: "e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Nc6 Nb5 g6 Qf3 f5 Qd5 Qe7 Nxc7+ Kd8 Nxa8 b6", side: "black", level: "avanzato",
    description: "Il Nero sacrifica una Torre per intrappolare il Cavallo in a8 e ottenere un attacco devastante al centro. Linea folle e affascinante.",
    ideas: ["Il Cavallo a8 resta intrappolato.", "Il Nero ha pezzi attivi e centro forte.", "Linea da conoscere a memoria: un errore e si perde."]
  },
  {
    eco: "C29", name: "Partita Viennese: Gambetto Viennese", family: "Partita Viennese",
    moves: "e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3 f5", side: "white", level: "intermedio",
    description: "Il Bianco spinge f4 dopo aver sviluppato Nc3, come un Gambetto di Re ritardato. Il Nero risponde con ...d5 nel centro.",
    ideas: ["Il Bianco apre la colonna f e guadagna spazio con e5.", "Il Cavallo e4 nero è forte ma può essere attaccato.", "Gioco dinamico per entrambi."]
  },
  {
    eco: "C30", name: "Gambetto di Re rifiutato: Variante classica", family: "Gambetto di Re",
    moves: "e4 e5 f4 Bc5 Nf3 d6 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2", side: "black", level: "intermedio",
    description: "Il Nero rifiuta il gambetto con 2...Bc5, che impedisce al Bianco di arroccare facilmente occupando la diagonale g1-a7.",
    ideas: ["L'Alfiere c5 impedisce l'arrocco corto bianco.", "Il Nero sviluppa senza prendere rischi.", "Il Bianco cerca di costruire il centro con c3 e d4."]
  },
  {
    eco: "C32", name: "Gambetto di Re: Controgambetto Falkbeer", family: "Gambetto di Re",
    moves: "e4 e5 f4 d5 exd5 e4 d3 Nf6 dxe4 Nxe4 Nf3 Bc5 Qe2 Bf5", side: "black", level: "intermedio",
    description: "Il Nero risponde al gambetto con un controgambetto immediato al centro, puntando su sviluppo rapido e attacco.",
    ideas: ["Il pedone e4 nero ostacola lo sviluppo bianco.", "Attacco rapido contro il Re bianco con ...Bc5.", "Il Bianco deve stare attento alle inchiodature sulla colonna e."]
  },
  {
    eco: "C33", name: "Gambetto di Re: Gambetto d'Alfiere", family: "Gambetto di Re",
    moves: "e4 e5 f4 exf4 Bc4 Nf6 Nc3 c6 Bb3 d5 exd5 cxd5 d4", side: "white", level: "avanzato",
    description: "Il Bianco sviluppa l'Alfiere invece del Cavallo, accettando lo scacco ...Qh4+. Variante cara a Fischer e ai romantici.",
    ideas: ["Il Re bianco può andare in f1: l'arrocco non è indispensabile.", "Pressione su f7 e recupero del pedone f4.", "Il Nero contrattacca subito al centro con ...d5."]
  },
  {
    eco: "C34", name: "Gambetto di Re: Difesa Fischer", family: "Gambetto di Re",
    moves: "e4 e5 f4 exf4 Nf3 d6 d4 g5 h4 g4 Ng1 Nf6", side: "black", level: "avanzato",
    description: "Fischer la definì la confutazione del Gambetto di Re: 3...d6 toglie la casa e5 al Cavallo bianco prima di difendere il pedone con ...g5.",
    ideas: ["...d6 impedisce Ne5.", "Il Nero mantiene il pedone f4 con ...g5.", "Il Bianco recupera il pedone con Bxf4 dopo aver minato con h4."]
  },
  {
    eco: "C35", name: "Gambetto di Re: Difesa Cunningham", family: "Gambetto di Re",
    moves: "e4 e5 f4 exf4 Nf3 Be7 Bc4 Nf6 e5 Ng4 O-O", side: "black", level: "avanzato",
    description: "Il Nero minaccia ...Bh4+ per disturbare il Re bianco. Linea tattica e insidiosa.",
    ideas: ["Minaccia ...Bh4+ per spostare il Re bianco.", "Il Nero restituisce il pedone per sviluppo.", "Il Bianco attacca su f7 e con e5."]
  },
  {
    eco: "C36", name: "Gambetto di Re: Difesa moderna", family: "Gambetto di Re",
    moves: "e4 e5 f4 exf4 Nf3 d5 exd5 Nf6 Bb5+ c6 dxc6 bxc6 Bc4 Nd5", side: "black", level: "intermedio",
    description: "Il Nero restituisce il pedone con ...d5 per sviluppare velocemente. Difesa pratica e solida contro il Gambetto di Re.",
    ideas: ["Restituire il pedone per uno sviluppo rapido.", "Il Cavallo d5 è centralizzato e forte.", "Il Nero mantiene a volte il pedone f4."]
  },
  {
    eco: "C37", name: "Gambetto di Re: Gambetto Muzio", family: "Gambetto di Re",
    moves: "e4 e5 f4 exf4 Nf3 g5 Bc4 g4 O-O gxf3 Qxf3 Qf6", side: "white", level: "avanzato",
    description: "Il Bianco sacrifica un intero Cavallo per un attacco furioso su f7 lungo la colonna f. Pura tattica romantica.",
    ideas: ["La colonna f aperta e l'Alfiere c4 contro f7.", "Il Bianco sviluppa tutti i pezzi con tempo.", "Il Nero deve difendersi con precisione e restituire materiale."]
  },
  {
    eco: "C38", name: "Gambetto di Re: Gambetto Hanstein", family: "Gambetto di Re",
    moves: "e4 e5 f4 exf4 Nf3 g5 Bc4 Bg7 O-O d6 d4 h6 c3 Nc6", side: "white", level: "avanzato",
    description: "Il Nero mantiene il pedone f4 con la catena g5-h6 e l'Alfiere in g7. Il Bianco ha il centro e lo sviluppo.",
    ideas: ["Il Bianco mina la catena con h4 o g3.", "Il Nero ha un pedone in più ma il Re poco protetto.", "Il centro bianco d4-e4 è forte."]
  },
  {
    eco: "C39", name: "Gambetto di Re: Gambetto Kieseritzky", family: "Gambetto di Re",
    moves: "e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6 d4", side: "white", level: "avanzato",
    description: "Il Bianco attacca subito la catena nera con h4 e piazza il Cavallo in e5. Linea classica e teorica.",
    ideas: ["h4 mina la catena g5-f4.", "Il Cavallo e5 preme su f7 e g4.", "Il Nero contrattacca al centro con ...d5."]
  },
  {
    eco: "C40", name: "Gambetto Lettone", family: "Gambetto Lettone",
    moves: "e4 e5 Nf3 f5 Nxe5 Qf6 d4 d6 Nc4 fxe4 Nc3 Qg6", side: "black", level: "intermedio",
    description: "Il Nero gioca un Gambetto di Re a colori invertiti con un tempo in meno. Oggettivamente dubbio ma pieno di insidie.",
    ideas: ["Il Nero cerca un attacco rapido sulla colonna f.", "Il Bianco deve sviluppare con calma e colpire al centro.", "Il Re nero è vulnerabile sulla diagonale e8-h5."]
  },
  {
    eco: "C40", name: "Gambetto Elefante", family: "Gambetto Elefante",
    moves: "e4 e5 Nf3 d5 exd5 e4 Qe2 Nf6 d3 Be7 dxe4 O-O", side: "black", level: "intermedio",
    description: "Il Nero risponde a 2.Nf3 con il controgambetto 2...d5. Dubbio ma sorprendente e ricco di trappole.",
    ideas: ["Sviluppo rapido in cambio di un pedone.", "Il Bianco deve evitare inchiodature sulla colonna e.", "Il Nero spera in un attacco veloce."]
  },
  {
    eco: "C41", name: "Difesa Philidor: Variante Hanham (Lion)", family: "Difesa Philidor",
    moves: "e4 d6 d4 Nf6 Nc3 e5 Nf3 Nbd7 Bc4 Be7 O-O O-O Re1 c6 a4", side: "black", level: "intermedio",
    description: "Il Nero mantiene il punto e5 con ...d6 e ...Nbd7. Posizione solida e un po' passiva, ma molto difficile da sfondare.",
    ideas: ["Mantenere il pedone in e5 a ogni costo.", "Gioco sul lato di Donna con ...b5 o su quello di Re con ...Nh5-...f5.", "Il Bianco ha spazio e pressione su f7."]
  },
  {
    eco: "C41", name: "Difesa Philidor: Variante di scambio", family: "Difesa Philidor",
    moves: "e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Bf4 O-O Qd2 a6 O-O-O", side: "black", level: "principiante",
    description: "Il Nero cede il centro con ...exd4 e si sviluppa con calma. Il Bianco ha più spazio e spesso arrocca lungo per attaccare.",
    ideas: ["Il Nero cerca le rotture ...d5 o ...Re8 contro e4.", "Il Bianco arrocca lungo e spinge g4-g5.", "Posizione solida ma con meno spazio per il Nero."]
  },
  {
    eco: "C41", name: "Trappola di Légal", family: "Trappole d'apertura",
    moves: "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#", side: "white", level: "principiante",
    description: "Trappola: il Bianco sacrifica la Donna sfruttando l'inchiodatura del Cavallo f3. Se il Nero prende la Donna, arriva il matto con Alfiere e Cavalli.",
    ideas: ["Un'inchiodatura su un pezzo minore non è assoluta: il Cavallo può muovere.", "Con il Nero: dopo Nxe5 gioca ...dxe5 e accetta di perdere un pedone.", "Il matto nasce dalla collaborazione di tre pezzi minori."]
  },
  {
    eco: "C42", name: "Difesa Petrov: Variante classica", family: "Difesa Petrov",
    moves: "e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4 Nb4", side: "black", level: "intermedio",
    description: "Il Nero contrattacca e4 invece di difendere e5. Difesa solidissima usata ai massimi livelli, con struttura simmetrica.",
    ideas: ["Non prendere subito in e4: prima ...d6 per cacciare il Cavallo.", "Il Cavallo e4 nero è attivo ma va sostenuto.", "Il Bianco cerca di sfruttare il tempo in più con c4."]
  },
  {
    eco: "C42", name: "Difesa Petrov: Variante 5.Nc3", family: "Difesa Petrov",
    moves: "e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 O-O Qd2 Nd7 O-O-O", side: "white", level: "intermedio",
    description: "Il Bianco cambia i Cavalli e arrocca lungo, creando una posizione sbilanciata ad arrocchi opposti.",
    ideas: ["Arrocco lungo e attacco con h4 e g4.", "I pedoni doppiati in c proteggono il Re bianco.", "Il Nero contrattacca sul lato di Donna."]
  },
  {
    eco: "C42", name: "Trappola nella Difesa Petrov", family: "Trappole d'apertura",
    moves: "e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6 Nc6+", side: "white", level: "principiante",
    description: "Trappola: il Nero copia le mosse bianche prendendo in e4. Dopo Qe2 il Cavallo nero non può ritirarsi: Nc6+ è uno scacco di scoperta che vince la Donna.",
    ideas: ["Nella Petrov non copiare: dopo Nxe5 gioca prima ...d6.", "Scacco di scoperta: il pezzo che si muove attacca un altro bersaglio.", "Colonna e aperta con le Donne sulla stessa linea = pericolo."]
  },
  {
    eco: "C42", name: "Trappola: Gambetto Stafford", family: "Trappole d'apertura",
    moves: "e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Bg5 Nxe4 Bxd8 Bxf2+ Ke2 Bg4#", side: "black", level: "principiante",
    description: "Trappola: gambetto dubbio ma pieno di insidie. Se il Bianco prende la Donna in d8, il Nero dà matto con gli Alfieri.",
    ideas: ["Con il Bianco: dopo ...Nxe4 non prendere la Donna, gioca dxe4 o Be3.", "Gli Alfieri neri puntano su f2 e sulla diagonale verso il Re.", "Lezione: prima di prendere la Donna, controlla gli scacchi dell'avversario."]
  },
  {
    eco: "C43", name: "Difesa Petrov: Attacco Steinitz (3.d4)", family: "Difesa Petrov",
    moves: "e4 e5 Nf3 Nf6 d4 Nxe4 Bd3 d5 Nxe5 Nd7 Nxd7 Bxd7 O-O Bd6", side: "both", level: "intermedio",
    description: "Il Bianco apre subito il centro con 3.d4. Il Nero prende in e4 e riequilibra con ...d5.",
    ideas: ["Posizione aperta e simmetrica.", "Il Bianco punta sull'attività dei pezzi e su c4.", "Il Nero cambia i Cavalli per alleggerire."]
  },
  {
    eco: "C44", name: "Partita Ponziani", family: "Partita Ponziani",
    moves: "e4 e5 Nf3 Nc6 c3 Nf6 d4 Nxe4 d5 Ne7 Nxe5 Ng6", side: "white", level: "intermedio",
    description: "3.c3 prepara d4 per costruire un centro di pedoni. Apertura antica, oggi rara ma utile come sorpresa.",
    ideas: ["Il Bianco vuole un centro d4-e4.", "Il Nero contrattacca subito con ...Nf6 o ...d5.", "Il Cavallo b1 non può andare in c3: sviluppo più lento."]
  },
  {
    eco: "C44", name: "Partita Scozzese: Gambetto Scozzese", family: "Partita Scozzese",
    moves: "e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 O-O d6 c3 Bg4 Qb3", side: "white", level: "intermedio",
    description: "Il Bianco non riprende subito in d4 e sviluppa l'Alfiere su c4, cercando un attacco rapido su f7.",
    ideas: ["Pressione su f7 con Bc4 e Qb3.", "c3 apre linee in cambio di un pedone.", "Il Nero restituisce il pedone per svilupparsi."]
  },
  {
    eco: "C45", name: "Partita Scozzese: Variante Mieses", family: "Partita Scozzese",
    moves: "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6", side: "white", level: "intermedio",
    description: "Il Bianco cambia in c6 e spinge e5, guadagnando spazio. La linea moderna più popolare della Scozzese.",
    ideas: ["Il pedone e5 crea spazio ma diventa un bersaglio.", "Il Nero inchioda il pedone c4 con ...Ba6.", "La struttura nera con pedoni doppiati è solida ma passiva."]
  },
  {
    eco: "C45", name: "Partita Scozzese: Variante classica", family: "Partita Scozzese",
    moves: "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4 O-O O-O", side: "both", level: "intermedio",
    description: "Il Nero attacca il Cavallo d4 con ...Bc5 e ...Qf6. Gioco aperto con sviluppo rapido per entrambi.",
    ideas: ["Pressione nera sul Cavallo d4.", "Il Bianco difende con Be3 e c3.", "Spinte ...d5 o ...f5 per il Nero."]
  },
  {
    eco: "C47", name: "Partita dei quattro cavalli: Variante scozzese", family: "Partita dei quattro cavalli",
    moves: "e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Bb4 Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O O-O Bg5 c6", side: "both", level: "principiante",
    description: "Il Bianco apre il centro con d4 dopo aver sviluppato i quattro Cavalli. Posizione aperta e logica, buona per imparare.",
    ideas: ["Sviluppo rapido e centro aperto.", "Il Nero ha un centro di pedoni c6-d5.", "Inchiodatura Bg5 sul Cavallo f6."]
  },
  {
    eco: "C48", name: "Partita dei quattro cavalli: Variante Rubinstein", family: "Partita dei quattro cavalli",
    moves: "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Nd4 Ba4 Bc5 Nxe5 O-O Nd3 Bb6", side: "black", level: "intermedio",
    description: "Il Nero risponde a Bb5 con il contrattacco ...Nd4, sacrificando il pedone e5 per gioco attivo.",
    ideas: ["Il Cavallo d4 è forte e scomodo.", "Il Nero ottiene sviluppo e iniziativa.", "Il Bianco deve stare attento a non restare indietro."]
  },
  {
    eco: "C49", name: "Partita dei quattro cavalli: Variante simmetrica", family: "Partita dei quattro cavalli",
    moves: "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5 Bxc3 bxc3", side: "both", level: "intermedio",
    description: "Il Nero copia le mosse del Bianco. Posizione simmetrica in cui il tempo in più del Bianco pesa.",
    ideas: ["Inchiodature Bg5 sul Cavallo f6.", "Rotture d4 e f4 per il Bianco.", "Il Nero deve rompere la simmetria al momento giusto."]
  },
  {
    eco: "C50", name: "Partita Italiana: Giuoco Pianissimo", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3", side: "both", level: "principiante",
    description: "La versione lenta e moderna della Partita Italiana: il Bianco gioca d3 e prepara d4 con calma. Strategia, manovre e piccoli vantaggi.",
    ideas: ["Il Bianco prepara d4 con c3, Re1, h3.", "Manovra del Cavallo Nbd2-f1-g3.", "Il Nero equilibra con ...a6, ...Ba7 e ...h6.", "Attenzione all'inchiodatura Bg5 o ...Bg4."]
  },
  {
    eco: "C50", name: "Partita Italiana: Difesa Ungherese", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Be7 d4 exd4 Nxd4 d6 O-O Nf6 Nc3 O-O", side: "black", level: "principiante",
    description: "Il Nero sceglie l'Alfiere in e7 invece di c5: posizione solida, simile alla Philidor, che evita le complicazioni della Italiana.",
    ideas: ["Solidità prima di tutto.", "Il Nero libera il gioco con ...Re8 e ...Bf8 o ...d5.", "Il Bianco ha più spazio."]
  },
  {
    eco: "C50", name: "Trappola Blackburne Shilling", family: "Trappole d'apertura",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#", side: "black", level: "principiante",
    description: "Trappola: il Nero lascia il pedone e5 con ...Nd4. Se il Bianco lo prende avidamente e poi prende in f7, la Donna nera sfonda e arriva il matto soffocato in f3.",
    ideas: ["Con il Bianco: contro ...Nd4 gioca Nxd4 o O-O, non Nxe5.", "Con il Nero: ...Qg5 attacca il Cavallo e5 e il pedone g2.", "Matto soffocato: il Re è circondato dai propri pezzi."]
  },
  {
    eco: "C51", name: "Partita Italiana: Gambetto Evans rifiutato", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 a4 a6 Nc3 Nf6 Nd5", side: "black", level: "intermedio",
    description: "Il Nero rifiuta il pedone b4 ritirando l'Alfiere in b6. Il Bianco ha comunque spazio sul lato di Donna.",
    ideas: ["L'Alfiere b6 resta sulla diagonale verso f2.", "Il Bianco usa a4-a5 per disturbare l'Alfiere.", "Nd5 per cambiare l'Alfiere b6."]
  },
  {
    eco: "C52", name: "Partita Italiana: Gambetto Evans accettato", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 d6 Qb3 Qd7 dxe5 Bb6 Nbd2", side: "white", level: "intermedio",
    description: "Il Bianco sacrifica il pedone b4 per guadagnare tempo con c3 e d4, ottenendo un centro forte e un attacco rapido. Arma preferita di Kasparov in alcune partite.",
    ideas: ["c3 e d4 con tempo sull'Alfiere.", "Qb3 attacca f7.", "Il Nero deve sviluppare in fretta e restituire materiale se serve."]
  },
  {
    eco: "C54", name: "Partita Italiana: Giuoco Piano classico", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3 Nce7", side: "both", level: "principiante",
    description: "Il Bianco costruisce il centro con c3 e d4; il Nero lo sfida subito con ...d5. Gioco aperto con un pedone isolato per il Bianco.",
    ideas: ["Il Bianco ottiene un pedone isolato in d4 e gioco attivo.", "Il Nero blocca in d5 e cerca gli scambi.", "Qb3 attacca d5 e b7."]
  },
  {
    eco: "C54", name: "Partita Italiana: Attacco Moeller", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3 d5 Bf6 Re1 Ne7 Rxe4 d6", side: "white", level: "avanzato",
    description: "Il Bianco sacrifica un pedone per aprire il centro e attaccare il Re nero rimasto in e8. Linea tattica e antica.",
    ideas: ["Il pedone d5 crea problemi al Cavallo c6.", "Colonna e aperta contro il Re nero.", "Il Nero deve arroccare al più presto."]
  },
  {
    eco: "C55", name: "Partita Italiana: Due cavalli con 4.d3", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 a4", side: "both", level: "principiante",
    description: "Il Bianco evita le complicazioni di 4.Ng5 e gioca una struttura tranquilla con d3, come nel Pianissimo.",
    ideas: ["Manovra Nbd2-f1-g3.", "a4 per guadagnare spazio sul lato di Donna.", "Il Nero equilibra con ...Na5 per cambiare l'Alfiere c4."]
  },
  {
    eco: "C55", name: "Partita Italiana: Attacco Max Lange", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 O-O Bc5 e5 d5 exf6 dxc4 Re1+ Be6 Ng5 Qd5 Nc3 Qf5", side: "both", level: "avanzato",
    description: "Una delle linee più tattiche e teoriche dell'Italiana. Il Bianco sacrifica materiale per aprire il centro contro il Re nero.",
    ideas: ["Il pedone f6 e la Torre in e1 attaccano il Re.", "Il Nero ha materiale in più e deve consolidare.", "Linea da studiare a memoria."]
  },
  {
    eco: "C56", name: "Partita Italiana: Due cavalli con 4.d4", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 O-O Nxe4 Re1 d5 Bxd5 Qxd5 Nc3 Qa5 Nxe4 Be6", side: "both", level: "intermedio",
    description: "Il Bianco apre subito il centro. Dopo ...Nxe4 la colonna e diventa il campo di battaglia, con molte inchiodature.",
    ideas: ["Inchiodature sulla colonna e.", "Il Nero deve arroccare in fretta.", "Spesso si arriva a posizioni aperte con pezzi attivi."]
  },
  {
    eco: "C57", name: "Partita Italiana: Attacco Fegatello (Fried Liver)", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nb4", side: "white", level: "principiante",
    description: "Se il Nero riprende in d5 col Cavallo, il Bianco sacrifica il Cavallo in f7 e porta il Re nero al centro. Attacco classico che ogni principiante deve conoscere.",
    ideas: ["Il Re nero in e6 è esposto a tutti i pezzi bianchi.", "Pressione sul Cavallo d5 inchiodato.", "Con il Nero: dopo 5.exd5 gioca 5...Na5, non ...Nxd5.", "Il Bianco deve proseguire con d4, O-O e Re1."]
  },
  {
    eco: "C57", name: "Partita Italiana: Attacco Lolli", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 d4 exd4 O-O Be7 Nxf7 Kxf7 Qf3+ Ke6 Re1+", side: "white", level: "intermedio",
    description: "Variante di attacco contro ...Nxd5: il Bianco apre prima il centro con d4 e poi sacrifica in f7. Considerato ancora più forte del Fegatello puro.",
    ideas: ["Apertura del centro con d4 prima del sacrificio.", "Colonna e aperta contro il Re nero in e6.", "Il Nero è in grave pericolo: meglio evitare 5...Nxd5."]
  },
  {
    eco: "C57", name: "Partita Italiana: Controattacco Traxler", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Nxf7 Bxf2+ Kxf2 Nxe4+ Kg1 Qh4", side: "black", level: "avanzato",
    description: "Il Nero ignora la minaccia su f7 e contrattacca su f2. Linea folle, piena di sacrifici, molto analizzata con i motori.",
    ideas: ["Il Re bianco viene esposto in mezzo alla scacchiera.", "Il Nero sacrifica materiale per l'attacco.", "Serve preparazione precisa per entrambi."]
  },
  {
    eco: "C59", name: "Partita Italiana: Due cavalli, Variante 5...Na5", family: "Partita Italiana",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bd6", side: "black", level: "intermedio",
    description: "La risposta corretta a 4.Ng5: il Nero attacca l'Alfiere e sacrifica un pedone per sviluppo e spazio.",
    ideas: ["Il Nero ha iniziativa e pezzi attivi.", "Il Cavallo a5 caccia l'Alfiere e poi rientra.", "Il Bianco ha un pedone in più ma è passivo."]
  },
  {
    eco: "C60", name: "Partita Spagnola: Posizione di base", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5", side: "white", level: "principiante",
    description: "Lo spagnolo (Ruy López): l'Alfiere in b5 attacca il difensore del pedone e5. Una delle aperture più profonde e giocate della storia.",
    ideas: ["Pressione indiretta su e5 attaccando il Cavallo c6.", "Il Bianco prepara c3 e d4 per il centro.", "Il Nero sceglie fra ...a6, ...Nf6, ...f5 e altre difese."]
  },
  {
    eco: "C62", name: "Partita Spagnola: Difesa Steinitz", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 Nc3 Nf6 O-O Be7 Re1 exd4 Nxd4", side: "black", level: "intermedio",
    description: "Il Nero difende e5 con ...d6 subito. Posizione solida ma passiva, con il Bianco che gode di più spazio.",
    ideas: ["Difesa solida di e5.", "Il Nero deve spesso cedere il centro con ...exd4.", "Il Bianco ha spazio e piani chiari."]
  },
  {
    eco: "C63", name: "Partita Spagnola: Gambetto Schliemann", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 f5 Nc3 fxe4 Nxe4 d5 Nxe5 dxe4 Nxc6 Qg5", side: "black", level: "avanzato",
    description: "Il Nero gioca un controgambetto tagliente con 3...f5. Linee molto tattiche e rischiose per entrambi.",
    ideas: ["Il Nero apre la colonna f e cerca l'attacco.", "Il Re nero è esposto.", "Il Bianco deve conoscere la linea 4.Nc3."]
  },
  {
    eco: "C64", name: "Partita Spagnola: Difesa classica", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 Bc5 c3 Nf6 O-O O-O d4 Bb6 Re1", side: "black", level: "intermedio",
    description: "Il Nero sviluppa l'Alfiere in c5 come nell'Italiana. Il Bianco prepara d4 con c3 guadagnando un tempo sull'Alfiere.",
    ideas: ["L'Alfiere b6 resta attivo sulla diagonale verso f2.", "Il Bianco costruisce il centro con c3 e d4.", "Il Nero deve controllare la pressione su e5."]
  },
  {
    eco: "C65", name: "Partita Spagnola: Anti-Berlinese con d3", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O d6 h3 a6 Ba4", side: "white", level: "intermedio",
    description: "Il Bianco evita il muro berlinese con 4.d3, mantenendo i pezzi in gioco. Posizioni lente e strategiche.",
    ideas: ["Struttura d3-c3 come nel Pianissimo.", "Manovra Nbd2-f1-g3.", "Il Nero gioca ...a6, ...Ba7 e ...h6."]
  },
  {
    eco: "C65", name: "Trappola della canna da pesca (Spagnola)", family: "Trappole d'apertura",
    moves: "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Ng4 h3 h5 hxg4 hxg4 Nxe5 Qh4 f3 g3", side: "black", level: "principiante",
    description: "Trappola: il Nero offre il Cavallo in g4. Se il Bianco lo prende, la colonna h si apre e la Donna con il pedone g3 minaccia matto in h2.",
    ideas: ["Con il Bianco: non prendere il Cavallo con hxg4, gioca d4 o c3.", "Colonna h aperta + Donna = matto in h2.", "Lezione: aprire linee verso il proprio Re è pericoloso."]
  },
  {
    eco: "C67", name: "Partita Spagnola: Difesa Berlinese (Muro di Berlino)", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 Nc3 Ke8", side: "black", level: "avanzato",
    description: "Il Nero accetta un finale senza Donne in cui ha la coppia degli Alfieri ma perde il diritto all'arrocco. Kramnik la usò per battere Kasparov nel 2000.",
    ideas: ["Il Nero ha la coppia degli Alfieri e una struttura solida.", "Il Bianco ha la maggioranza sul lato di Re e il pedone e5.", "Il Re nero sta bene in e8 o c8.", "Per il Bianco la chiave è sfruttare e5 e la maggioranza."]
  },
  {
    eco: "C69", name: "Partita Spagnola: Variante di scambio", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4 c5 Nb3 Qxd1 Rxd1 Bg4 f3 Be6", side: "white", level: "intermedio",
    description: "Il Bianco cede la coppia degli Alfieri per rovinare la struttura nera. Nei finali la maggioranza bianca sul lato di Re è un vantaggio duraturo.",
    ideas: ["Maggioranza 4 contro 3 sul lato di Re per il Bianco.", "Il Nero ha la coppia degli Alfieri.", "Fischer la usava per arrivare a finali favorevoli."]
  },
  {
    eco: "C71", name: "Trappola dell'Arca di Noè (Spagnola)", family: "Trappole d'apertura",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4", side: "black", level: "principiante",
    description: "Trappola: l'Alfiere bianco in b3 rimane intrappolato dalla catena di pedoni a6-b5-c4, che ricorda la forma di un'arca.",
    ideas: ["Con il Bianco: non riprendere in d4 con la Donna.", "Catena di pedoni neri che chiude l'Alfiere.", "Lezione: controlla sempre le case di fuga dei tuoi Alfieri."]
  },
  {
    eco: "C77", name: "Partita Spagnola: Variante moderna con d3", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 d3 b5 Bb3 Be7 O-O d6 c3 O-O", side: "white", level: "intermedio",
    description: "Il Bianco gioca d3 e c3, rimandando d4. Struttura flessibile oggi molto popolare ad alto livello.",
    ideas: ["Il Bianco prepara d4 o resta con d3.", "Manovra Nbd2-f1-g3.", "Il Nero gioca ...Na5 per cambiare l'Alfiere b3."]
  },
  {
    eco: "C78", name: "Partita Spagnola: Variante Arkhangelsk", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O b5 Bb3 Bb7 Re1 Bc5 c3 d6 d4 Bb6", side: "black", level: "avanzato",
    description: "Il Nero sviluppa l'Alfiere in b7 e l'altro in c5 per pressare il centro. Linea dinamica e molto concreta.",
    ideas: ["Pressione su e4 e d4 con gli Alfieri.", "Il Nero cerca un gioco attivo invece della difesa passiva.", "Il Bianco attacca con a4 e Bg5."]
  },
  {
    eco: "C83", name: "Partita Spagnola: Variante aperta", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6 c3 Be7 Nbd2 O-O", side: "black", level: "avanzato",
    description: "Il Nero prende il pedone e4 e ottiene un gioco attivo con i pezzi. Il Bianco ha la maggioranza sul lato di Re e il pedone e5.",
    ideas: ["Il Cavallo e4 è attivo ma va sostenuto.", "Il Nero ha gioco sul lato di Donna.", "Il Bianco attacca con Nd4 e f4-f5."]
  },
  {
    eco: "C85", name: "Partita Spagnola: Scambio ritardato", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Bxc6 dxc6 d3 Nd7 Nbd2 O-O", side: "white", level: "intermedio",
    description: "Il Bianco cambia in c6 dopo che il Nero ha già giocato ...Be7: struttura simile alla variante di scambio ma più tranquilla.",
    ideas: ["Il Nero ha la coppia degli Alfieri.", "Il Bianco gioca per la struttura migliore.", "Manovre lente: Nc4, b3, Bb2."]
  },
  {
    eco: "C88", name: "Partita Spagnola: Anti-Marshall con 8.a4", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4 b4 d3 d6", side: "white", level: "avanzato",
    description: "Il Bianco evita il Gambetto Marshall giocando 8.a4 invece di 8.c3. Pressione sul pedone b5.",
    ideas: ["a4 attacca il pedone b5.", "Il Bianco evita il gambetto Marshall.", "Il Nero spinge ...b4 e gioca per il centro."]
  },
  {
    eco: "C89", name: "Partita Spagnola: Attacco Marshall", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1 Qh4 g3 Qh3", side: "black", level: "avanzato",
    description: "Il Nero sacrifica un pedone con 8...d5 per un attacco pericoloso contro il Re bianco. Teoria lunghissima, molto usata ai massimi livelli.",
    ideas: ["La Donna in h3 e gli Alfieri puntano sul Re bianco.", "Il Nero ha compenso duraturo per il pedone.", "Il Bianco deve difendersi con precisione e completare lo sviluppo."]
  },
  {
    eco: "C90", name: "Partita Spagnola: Variante chiusa", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O", side: "both", level: "intermedio",
    description: "La posizione di partenza della Spagnola Chiusa: il Bianco prepara h3 e d4, il Nero ha diversi sistemi (Chigorin, Breyer, Zaitsev).",
    ideas: ["Il Bianco prepara h3 e d4.", "Manovra Nbd2-f1-g3 per attaccare sul lato di Re.", "Il Nero gioca ...Na5, ...Nb8 o ...Bb7 a seconda del sistema."]
  },
  {
    eco: "C92", name: "Partita Spagnola: Variante Zaitsev", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Bb7 d4 Re8 Nbd2 Bf8 a4", side: "black", level: "avanzato",
    description: "Il Nero sviluppa l'Alfiere in b7 e mette pressione su e4. Linea ricca di sfumature, usata da Karpov.",
    ideas: ["Pressione su e4 con Bb7, Re8 e Bf8.", "Il Bianco può ripetere con Ng5 se non gioca h3.", "Gioco sul lato di Donna con a4."]
  },
  {
    eco: "C95", name: "Partita Spagnola: Variante Breyer", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 Nbd2 Bb7 Bc2 Re8", side: "black", level: "avanzato",
    description: "Il Nero riposiziona il Cavallo da c6 a d7 tramite b8: manovra lenta ma molto solida. Preferita da Spassky e Carlsen.",
    ideas: ["Il Cavallo in d7 sostiene e5 e libera c6.", "Il Nero prepara ...c5 o ...Bf8 e ...g6.", "Il Bianco manovra Nf1-g3 e gioca b4 o a4."]
  },
  {
    eco: "C97", name: "Partita Spagnola: Variante Chigorin", family: "Partita Spagnola",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7 Nbd2 Nc6", side: "black", level: "avanzato",
    description: "Il Nero caccia l'Alfiere b3 con ...Na5 e gioca ...c5 sul lato di Donna. Variante classica della Spagnola Chiusa.",
    ideas: ["Spazio sul lato di Donna con ...c5.", "Il Bianco spinge d5 o mantiene la tensione.", "Manovra Nf1-g3 e attacco sul lato di Re."]
  },
  // ===================== D: 1.d4 d5 (Gambetto di Donna, Slava, Londra) e Grünfeld =====================
  {
    eco: "D00", name: "Sistema di Londra: Linea principale", family: "Sistema di Londra",
    moves: "d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3", side: "white", level: "principiante",
    description: "Il Bianco sviluppa l'Alfiere in f4 prima di chiudere la catena con e3, poi completa la piramide c3-d4-e3. Sistema solido, facile da imparare e giocabile contro quasi tutto.",
    ideas: ["Piramide di pedoni c3-d4-e3 e Alfiere attivo in f4.", "Ne5 sostenuto da f4 e attacco sul lato di Re con Qf3-h3 o g4.", "Bg3 per rispondere al cambio ...Bd6.", "Attenzione a ...Qb6 contro il pedone b2."]
  },
  {
    eco: "D00", name: "Gambetto Blackmar-Diemer", family: "Gambetto Blackmar-Diemer",
    moves: "d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 e6 Bg5 Be7", side: "white", level: "intermedio",
    description: "Il Bianco sacrifica un pedone per aprire la colonna f e sviluppare rapidamente. Gambetto aggressivo, popolare nei circoli e nelle partite rapide.",
    ideas: ["Colonna f aperta per la Torre dopo l'arrocco.", "Attacco rapido con Bd3, Qe1-h4 e Ne5.", "Il Nero deve sviluppare con calma e restituire il pedone se necessario."]
  },
  {
    eco: "D02", name: "Sistema di Londra: Variante con ...c5 e ...Qb6", family: "Sistema di Londra",
    moves: "d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2 Bf5", side: "white", level: "intermedio",
    description: "La reazione più pungente contro il Londra: il Nero attacca subito b2 e chiude il lato di Donna con ...c4.",
    ideas: ["Il Nero sfrutta l'assenza dell'Alfiere c1 dalla difesa di b2.", "Qb3 o Qc2 per neutralizzare la pressione.", "Dopo ...c4 il Bianco prepara e4 per aprire il centro."]
  },
  {
    eco: "D05", name: "Sistema Colle", family: "Sistema Colle",
    moves: "d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O dxc5 Bxc5 e4", side: "white", level: "principiante",
    description: "Il Bianco costruisce una struttura solida con c3, d4, e3 e prepara la spinta e4 per aprire il centro contro il Re nero.",
    ideas: ["La spinta e4 è il piano chiave.", "L'Alfiere d3 punta su h7.", "Attenzione a non diventare troppo passivi: senza e4 il sistema perde forza."]
  },
  {
    eco: "D05", name: "Sistema Colle-Zukertort", family: "Sistema Colle",
    moves: "d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 b3 Nc6 Bb2 Bd6 O-O O-O Nbd2 b6 Ne5", side: "white", level: "intermedio",
    description: "Variante del Colle con b3 e Bb2: l'Alfiere di Donna mira al lato di Re nero. Ne5 e f4 preparano l'attacco.",
    ideas: ["Avamposto Ne5 sostenuto da f4.", "Attacco con Qf3-h3 e Rf3.", "Il Nero contesta e5 e cambia i pezzi."]
  },
  {
    eco: "D07", name: "Difesa Chigorin", family: "Difesa Chigorin",
    moves: "d4 d5 c4 Nc6 Nc3 dxc4 Nf3 Nf6 e4 Bg4 Be3 e6", side: "black", level: "intermedio",
    description: "Il Nero sviluppa il Cavallo davanti al pedone c e punta sul gioco dei pezzi invece che sulla struttura. Difesa originale e attiva.",
    ideas: ["Pressione su d4 con ...Nc6 e ...Bg4.", "Il Nero spesso cede la coppia degli Alfieri.", "Il Bianco costruisce il centro con e4."]
  },
  {
    eco: "D08", name: "Controgambetto Albin", family: "Controgambetto Albin",
    moves: "d4 d5 c4 e5 dxe5 d4 Nf3 Nc6 g3 Bg4 Bg2 Qd7 O-O O-O-O", side: "black", level: "intermedio",
    description: "Il Nero sacrifica il pedone e5 per piazzare un pedone fastidioso in d4. Gioco aggressivo con arrocco lungo nero.",
    ideas: ["Il pedone d4 ostacola lo sviluppo bianco.", "Arrocco lungo e attacco con ...h5-h4.", "Il Bianco restituisce il pedone e attacca sul lato di Donna."]
  },
  {
    eco: "D08", name: "Trappola di Lasker (Controgambetto Albin)", family: "Trappole d'apertura",
    moves: "d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+", side: "black", level: "principiante",
    description: "Trappola: se il Bianco gioca e3 senza pensare, il pedone nero avanza fino alla promozione con scacco. La sottopromozione a Cavallo vince tutto.",
    ideas: ["Promuovere a Cavallo dà scacco e vince materiale.", "Con il Bianco: dopo 3...d4 gioca Nf3, non e3.", "Un pedone avanzato in d4 può diventare un'arma letale."]
  },
  {
    eco: "D12", name: "Difesa Slava: Variante 4.e3 Bf5", family: "Difesa Slava",
    moves: "d4 d5 c4 c6 Nf3 Nf6 e3 Bf5 Nc3 e6 Nh4 Bg6 Nxg6 hxg6", side: "black", level: "intermedio",
    description: "Il Nero sviluppa l'Alfiere in f5 prima di ...e6. Il Bianco cerca di prendere la coppia degli Alfieri con Nh4.",
    ideas: ["Alfiere c8 attivo fuori dalla catena.", "Dopo Nxg6 il Nero ha la colonna h semiaperta.", "Struttura solida: niente debolezze evidenti."]
  },
  {
    eco: "D14", name: "Difesa Slava: Variante di scambio", family: "Difesa Slava",
    moves: "d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5 Nf3 e6 Qb3 Bb4", side: "both", level: "principiante",
    description: "Il Bianco cambia in d5 e crea una struttura simmetrica. Posizione tranquilla dove contano l'attività e la colonna c.",
    ideas: ["Struttura simmetrica: lotta per la colonna c.", "Qb3 attacca b7.", "Il Nero copia lo sviluppo con ...Bf5 ed ...e6."]
  },
  {
    eco: "D17", name: "Difesa Slava: Variante principale (Ceca)", family: "Difesa Slava",
    moves: "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 Ne5 e6 f3 Bb4 e4", side: "black", level: "avanzato",
    description: "Il Nero prende in c4 e sviluppa l'Alfiere in f5. Il Bianco recupera il pedone con Ne5 e costruisce un centro con f3 ed e4.",
    ideas: ["Il Nero colpisce il centro con ...Bb4 e ...Bxe4 o ...c5.", "Il Bianco vuole recuperare c4 e occupare il centro.", "Linee molto tattiche dopo e4."]
  },
  {
    eco: "D18", name: "Difesa Slava: Variante olandese", family: "Difesa Slava",
    moves: "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2 Nbd7", side: "black", level: "intermedio",
    description: "Il Bianco recupera il pedone con e3 e Bxc4. Il Nero ha uno sviluppo armonioso e una posizione solida.",
    ideas: ["Il Bianco prepara e4 per conquistare il centro.", "Il Nero controlla e4 con ...Bf5 e ...Bb4.", "Posizione equilibrata e strategica."]
  },
  {
    eco: "D20", name: "Gambetto di Donna accettato: Variante centrale", family: "Gambetto di Donna accettato",
    moves: "d4 d5 c4 dxc4 e4 e5 Nf3 exd4 Bxc4 Nc6 O-O Be6", side: "both", level: "intermedio",
    description: "Il Bianco occupa subito il centro con e4. Il Nero contrattacca con ...e5 aprendo il gioco.",
    ideas: ["Il Bianco ha un forte centro e sviluppo rapido.", "Il Nero contesta subito con ...e5 o ...Nf6.", "Pezzi attivi e partita aperta."]
  },
  {
    eco: "D20", name: "Trappola nel Gambetto di Donna accettato", family: "Trappole d'apertura",
    moves: "d4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5 Qf3", side: "white", level: "principiante",
    description: "Trappola: il Nero difende il pedone in più con ...b5 e ...c6. Dopo axb5 cxb5 la Donna in f3 attacca la Torre a8 lungo la diagonale ora aperta.",
    ideas: ["Con il Nero: non difendere il pedone c4 con ...b5, sviluppa i pezzi.", "Diagonale lunga aperta = Torre a8 in pericolo.", "Lezione: tenersi un pedone di gambetto spesso costa caro."]
  },
  {
    eco: "D27", name: "Gambetto di Donna accettato: Variante classica", family: "Gambetto di Donna accettato",
    moves: "d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6 dxc5 Qxd1 Rxd1 Bxc5", side: "black", level: "intermedio",
    description: "Il Nero cede temporaneamente il centro e lo riconquista con ...c5. Spesso si arriva a strutture con pedone isolato o a finali equilibrati.",
    ideas: ["Il Nero attacca d4 con ...c5.", "...a6 e ...b5 per guadagnare spazio sul lato di Donna.", "Il Bianco può accettare un pedone isolato in d4 per avere attività."]
  },
  {
    eco: "D30", name: "Gambetto di Donna rifiutato: Posizione di base", family: "Gambetto di Donna rifiutato",
    moves: "d4 d5 c4 e6", side: "black", level: "principiante",
    description: "Il Nero sostiene d5 con ...e6 e rifiuta il gambetto. Difesa classica e solidissima, base di molte strutture del Gioco di Donna.",
    ideas: ["Mantenere il pedone d5 al centro.", "Il problema principale è l'Alfiere c8 chiuso da e6.", "Rotture liberatorie ...c5 o ...e5."]
  },
  {
    eco: "D34", name: "Gambetto di Donna rifiutato: Difesa Tarrasch", family: "Gambetto di Donna rifiutato",
    moves: "d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7 O-O O-O Bg5", side: "black", level: "intermedio",
    description: "Il Nero accetta un pedone isolato in d5 in cambio di pezzi molto attivi. Il Bianco fianchetta per premere sul pedone isolato.",
    ideas: ["Il pedone d5 isolato dà spazio e case per i pezzi neri.", "Il Bianco blocca e attacca d5 con Bg2 e Rd1.", "Il Nero cerca l'attacco prima che arrivi il finale."]
  },
  {
    eco: "D36", name: "Gambetto di Donna rifiutato: Variante di scambio", family: "Gambetto di Donna rifiutato",
    moves: "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Qc2 O-O Nge2 Re8", side: "white", level: "intermedio",
    description: "La struttura Carlsbad: il Bianco può giocare l'attacco di minoranza con b4-b5 oppure f3 ed e4 al centro.",
    ideas: ["Attacco di minoranza: b4-b5 per creare un pedone debole in c6.", "Piano alternativo: f3 ed e4 con Nge2.", "Il Nero cerca gioco sul lato di Re con ...Ne4 o ...Nf8-g6."]
  },
  {
    eco: "D37", name: "Gambetto di Donna rifiutato: Variante 5.Bf4", family: "Gambetto di Donna rifiutato",
    moves: "d4 d5 c4 e6 Nc3 Nf6 Nf3 Be7 Bf4 O-O e3 c5 dxc5 Bxc5 a3 Nc6", side: "white", level: "intermedio",
    description: "Il Bianco sviluppa l'Alfiere in f4 invece di g5. Il Nero reagisce con ...c5 e si arriva spesso a posizioni con pedone isolato.",
    ideas: ["L'Alfiere f4 controlla e5 e c7.", "Il Nero libera il gioco con ...c5.", "Lotta per il centro e la colonna c."]
  },
  {
    eco: "D38", name: "Gambetto di Donna rifiutato: Variante Ragozin", family: "Gambetto di Donna rifiutato",
    moves: "d4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 Bg5 Nbd7 cxd5 exd5 e3 c5", side: "black", level: "avanzato",
    description: "Il Nero combina il Gambetto di Donna rifiutato con l'idea della Nimzo-Indiana: ...Bb4 inchioda il Cavallo c3.",
    ideas: ["Inchiodatura del Cavallo c3 e pressione su e4.", "Il Nero cede spesso la coppia degli Alfieri.", "Rottura ...c5 contro il centro bianco."]
  },
  {
    eco: "D41", name: "Gambetto di Donna rifiutato: Semi-Tarrasch", family: "Gambetto di Donna rifiutato",
    moves: "d4 d5 c4 e6 Nc3 Nf6 Nf3 c5 cxd5 Nxd5 e4 Nxc3 bxc3 cxd4 cxd4 Bb4+ Bd2 Bxd2+ Qxd2 O-O", side: "black", level: "avanzato",
    description: "Il Nero riprende col Cavallo in d5 evitando il pedone isolato. Il Bianco ottiene un centro mobile d4-e4.",
    ideas: ["Il Bianco ha il centro e prepara d5.", "Il Nero ha la maggioranza sul lato di Donna.", "Nei finali la maggioranza nera può essere decisiva."]
  },
  {
    eco: "D43", name: "Difesa Semi-Slava: Variante Mosca", family: "Difesa Semi-Slava",
    moves: "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 h6 Bxf6 Qxf6 e3 Nd7 Bd3 dxc4 Bxc4 g6", side: "black", level: "intermedio",
    description: "Il Nero ottiene la coppia degli Alfieri dopo Bxf6. Posizione solida dove il Bianco ha un po' più di spazio.",
    ideas: ["Coppia degli Alfieri a lungo termine per il Nero.", "Il Bianco gioca per e4 e il centro.", "Il Nero libera con ...e5 o ...c5."]
  },
  {
    eco: "D44", name: "Difesa Semi-Slava: Variante Botvinnik", family: "Difesa Semi-Slava",
    moves: "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 dxc4 e4 b5 e5 h6 Bh4 g5 Nxg5 hxg5 Bxg5 Nbd7", side: "both", level: "avanzato",
    description: "Una delle linee più complicate degli scacchi: sacrifici, pedoni passati e Re in pericolo da entrambe le parti.",
    ideas: ["Il Nero ha pedoni passati sul lato di Donna.", "Il Bianco ha un pedone passato in h e attacco.", "Teoria lunghissima: serve memoria e calcolo."]
  },
  {
    eco: "D47", name: "Difesa Semi-Slava: Variante Merano", family: "Difesa Semi-Slava",
    moves: "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 Bb7 O-O a6 e4 c5", side: "black", level: "avanzato",
    description: "Il Nero prende in c4 e guadagna tempo con ...b5, poi colpisce il centro con ...c5. Gioco dinamico e teorico.",
    ideas: ["...b5 e ...Bb7 attivano l'Alfiere di Donna.", "Rottura ...c5 contro il centro.", "Il Bianco spinge e4-e5 per guadagnare spazio."]
  },
  {
    eco: "D51", name: "Trappola dell'Elefante", family: "Trappole d'apertura",
    moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8", side: "black", level: "principiante",
    description: "Trappola: il Cavallo f6 sembra inchiodato, ma non lo è davvero. Se il Bianco prende il pedone d5, il Nero sacrifica la Donna e la recupera con ...Bb4+ restando con un pezzo in più.",
    ideas: ["L'inchiodatura Bg5 non è assoluta: il Cavallo può muovere.", "Con il Bianco: non prendere d5 col Cavallo.", "...Bb4+ è lo scacco intermedio che decide."]
  },
  {
    eco: "D52", name: "Gambetto di Donna rifiutato: Variante Cambridge Springs", family: "Gambetto di Donna rifiutato",
    moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5 Nd2 Bb4 Qc2 O-O", side: "black", level: "intermedio",
    description: "Il Nero sfrutta l'assenza dell'Alfiere c1 per attaccare c3 con la Donna e l'Alfiere. Variante attiva e ricca di trappole.",
    ideas: ["Pressione sul Cavallo c3 inchiodato.", "...dxc4 o ...Ne4 per guadagnare materiale.", "Il Bianco difende con Nd2 e Qc2."]
  },
  {
    eco: "D58", name: "Gambetto di Donna rifiutato: Variante Tartakower", family: "Gambetto di Donna rifiutato",
    moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5", side: "black", level: "avanzato",
    description: "Il Nero fianchetta l'Alfiere di Donna con ...b6, risolvendo il problema dell'Alfiere c8. Difesa solida usata da Karpov e Kasparov.",
    ideas: ["L'Alfiere va in b7 o e6.", "Il Nero gioca per ...c5 e i 'pedoni sospesi' c5-d5.", "Il Bianco preme su c5 e d5."]
  },
  {
    eco: "D67", name: "Gambetto di Donna rifiutato: Variante ortodossa", family: "Gambetto di Donna rifiutato",
    moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3 dxc4 Bxc4 Nd5 Bxe7 Qxe7", side: "black", level: "intermedio",
    description: "La manovra liberatoria di Capablanca: il Nero cambia pezzi con ...Nd5 per alleggerire la posizione e poi gioca ...e5.",
    ideas: ["Cambiare i pezzi per liberare la posizione.", "Spinta ...e5 dopo gli scambi.", "Il Bianco ha leggermente più spazio."]
  },
  {
    eco: "D80", name: "Difesa Grünfeld: Posizione di base", family: "Difesa Grünfeld",
    moves: "d4 Nf6 c4 g6 Nc3 d5", side: "black", level: "intermedio",
    description: "Il Nero lascia costruire un grande centro al Bianco per poi attaccarlo con pezzi e pedoni. Difesa ipermoderna molto dinamica.",
    ideas: ["Attaccare d4 con ...Bg7, ...c5 e ...Nc6.", "Il centro bianco diventa un bersaglio.", "Serve conoscere bene le linee principali."]
  },
  {
    eco: "D85", name: "Difesa Grünfeld: Variante di scambio", family: "Difesa Grünfeld",
    moves: "d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Rb1 O-O Be2 cxd4 cxd4 Qa5+ Bd2 Qxa2 O-O", side: "both", level: "avanzato",
    description: "Il Bianco costruisce il centro c3-d4-e4; il Nero lo attacca con ...c5 e ...Bg7. In questa linea moderna il Bianco sacrifica il pedone a2 per l'iniziativa.",
    ideas: ["Il centro bianco contro la pressione dei pezzi neri.", "Il pedone d5 passato può diventare decisivo.", "Il Nero gioca ...Qa5, ...Rd8 e ...Nc6 contro d4."]
  },
  {
    eco: "D97", name: "Difesa Grünfeld: Variante russa", family: "Difesa Grünfeld",
    moves: "d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4 a6 Be2 b5 Qb3", side: "both", level: "avanzato",
    description: "La Donna bianca riprende in c4 e sostiene un centro forte con e4. Il Nero contrattacca con ...a6 e ...b5 (Variante ungherese).",
    ideas: ["Il Bianco ha il centro ideale d4-e4.", "Il Nero attacca la Donna con ...b5 e prepara ...c5.", "Posizioni ricche e teoriche."]
  },
  // ===================== E: Catalana, Ovest-Indiana, Nimzo-Indiana, Est-Indiana =====================
  {
    eco: "E05", name: "Apertura Catalana: Variante aperta", family: "Apertura Catalana",
    moves: "d4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3 Be7 O-O O-O Qc2 a6 Qxc4 b5 Qc2 Bb7", side: "white", level: "intermedio",
    description: "Il Nero prende il pedone c4; il Bianco lo recupera con la Donna e conta sulla pressione dell'Alfiere g2 sulla diagonale lunga.",
    ideas: ["L'Alfiere g2 preme sulla diagonale h1-a8.", "Recupero del pedone c4 con Qc2 o Qa4.", "Il Nero libera il gioco con ...c5 dopo ...b5 e ...Bb7."]
  },
  {
    eco: "E08", name: "Apertura Catalana: Variante chiusa", family: "Apertura Catalana",
    moves: "d4 Nf6 c4 e6 g3 d5 Nf3 Be7 Bg2 O-O O-O Nbd7 Qc2 c6 Nbd2 b6 e4", side: "white", level: "intermedio",
    description: "Il Nero mantiene il pedone in d5 e gioca in modo solido. Il Bianco prepara e4 per conquistare il centro.",
    ideas: ["Spinta e4 per guadagnare spazio.", "Il Nero sviluppa l'Alfiere in b7 con ...b6.", "Lotta strategica sul controllo del centro."]
  },
  {
    eco: "E11", name: "Difesa Bogo-Indiana", family: "Difesa Bogo-Indiana",
    moves: "d4 Nf6 c4 e6 Nf3 Bb4+ Bd2 Qe7 g3 Nc6 Bg2 Bxd2+ Nbxd2 d6 O-O O-O", side: "black", level: "intermedio",
    description: "Il Nero dà scacco in b4 per cambiare l'Alfiere o disturbare lo sviluppo bianco. Difesa solida, alternativa alla Ovest-Indiana.",
    ideas: ["Cambio degli Alfieri scuri e struttura con ...d6 ed ...e5.", "Il Nero controlla e5 e la casa d4.", "Il Bianco ha più spazio ma meno pezzi da manovrare."]
  },
  {
    eco: "E15", name: "Difesa Ovest-Indiana: Variante 4...Ba6", family: "Difesa Ovest-Indiana",
    moves: "d4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7 Bg2 c6 Bc3 d5", side: "black", level: "intermedio",
    description: "Il Nero attacca subito il pedone c4 con l'Alfiere in a6, costringendo il Bianco a un leggero indebolimento con b3.",
    ideas: ["Pressione su c4 con ...Ba6.", "Il Nero prepara ...d5 e ...c6 per una struttura solida.", "Il Bianco lotta per e4."]
  },
  {
    eco: "E17", name: "Trappola di Monticelli (Ovest-Indiana)", family: "Trappole d'apertura",
    moves: "d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Bb4+ Bd2 Bxd2+ Qxd2 O-O Nc3 Ne4 Qc2 Nxc3 Ng5", side: "white", level: "intermedio",
    description: "Trappola: dopo ...Nxc3 il Bianco gioca Ng5, scoprendo l'Alfiere g2 contro b7 e minacciando matto in h7. Il Nero perde materiale.",
    ideas: ["Doppia minaccia: Qxh7 matto e Bxb7.", "Con il Nero: non prendere in c3 col Cavallo.", "Lezione: la diagonale lunga e la casa h7 sono collegate."]
  },
  {
    eco: "E19", name: "Difesa Ovest-Indiana: Variante classica", family: "Difesa Ovest-Indiana",
    moves: "d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O Nc3 Ne4 Qc2 Nxc3 Qxc3 c5", side: "black", level: "intermedio",
    description: "Il Nero controlla e4 con l'Alfiere in b7 e il Cavallo. Posizione solida dove il Nero cerca di alleggerire con gli scambi.",
    ideas: ["Controllo della casa e4.", "Scambi per ridurre la pressione bianca.", "Rotture ...c5 o ...d5."]
  },
  {
    eco: "E20", name: "Difesa Nimzo-Indiana: Posizione di base", family: "Difesa Nimzo-Indiana",
    moves: "d4 Nf6 c4 e6 Nc3 Bb4", side: "black", level: "intermedio",
    description: "Il Nero inchioda il Cavallo c3 per impedire e4. Una delle difese più rispettate: combina sviluppo rapido e pressione sul centro.",
    ideas: ["Inchiodatura del Cavallo c3 e controllo di e4.", "Il Nero spesso cede l'Alfiere per rovinare la struttura bianca.", "Strutture con pedoni doppiati in c."]
  },
  {
    eco: "E21", name: "Difesa Nimzo-Indiana: Variante Kasparov", family: "Difesa Nimzo-Indiana",
    moves: "d4 Nf6 c4 e6 Nc3 Bb4 Nf3 c5 g3 cxd4 Nxd4 O-O Bg2 d5 cxd5 Nxd5", side: "white", level: "avanzato",
    description: "Il Bianco sviluppa il Cavallo e fianchetta, puntando sulla pressione sulla diagonale lunga invece che sulla coppia degli Alfieri.",
    ideas: ["Pressione dell'Alfiere g2 sul lato di Donna.", "Il Bianco evita i pedoni doppiati.", "Il Nero gioca ...d5 per liberarsi."]
  },
  {
    eco: "E25", name: "Difesa Nimzo-Indiana: Variante Sämisch", family: "Difesa Nimzo-Indiana",
    moves: "d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 c5 f3 d5 cxd5 Nxd5 dxc5", side: "white", level: "avanzato",
    description: "Il Bianco costringe subito il Nero a cedere l'Alfiere e punta sulla coppia degli Alfieri e sul centro con f3 ed e4.",
    ideas: ["Coppia degli Alfieri e centro con e4.", "Il pedone c4 doppiato è il bersaglio del Nero.", "Il Nero blocca con ...c5, ...d6 e ...Ba6."]
  },
  {
    eco: "E32", name: "Difesa Nimzo-Indiana: Variante classica", family: "Difesa Nimzo-Indiana",
    moves: "d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6 Bg5 Bb7 f3 h6 Bh4 d5", side: "white", level: "intermedio",
    description: "4.Qc2 evita i pedoni doppiati: se il Nero cambia in c3, il Bianco riprende con la Donna. Il Bianco ottiene la coppia degli Alfieri.",
    ideas: ["Niente pedoni doppiati per il Bianco.", "Coppia degli Alfieri a lungo termine.", "Il Nero sfrutta il ritardo di sviluppo con ...d5 o ...c5."]
  },
  {
    eco: "E58", name: "Difesa Nimzo-Indiana: Variante Rubinstein", family: "Difesa Nimzo-Indiana",
    moves: "d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6 a3 Bxc3 bxc3 dxc4 Bxc4 Qc7", side: "both", level: "intermedio",
    description: "Il Bianco sviluppa con e3 in modo solido e classico. Posizioni ricche con centro mobile e strutture con pedoni doppiati.",
    ideas: ["Il Bianco prepara e4 per aprire il centro con la coppia degli Alfieri.", "Il Nero gioca ...e5 per bloccare.", "Pedoni doppiati in c: forza al centro, debolezza nel finale."]
  },
  {
    eco: "E63", name: "Difesa Est-Indiana: Variante del fianchetto (Panno)", family: "Difesa Est-Indiana",
    moves: "d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nc6 Nc3 a6 d5 Na5 Nd2 c5", side: "black", level: "avanzato",
    description: "Contro il fianchetto bianco il Nero gioca ...Nc6 e ...a6, preparando ...b5 sul lato di Donna.",
    ideas: ["Espansione con ...b5 e ...Rb8.", "Il Cavallo a5 attacca c4.", "Il Bianco controlla il centro con la diagonale g2."]
  },
  {
    eco: "E70", name: "Difesa Est-Indiana: Posizione di base", family: "Difesa Est-Indiana",
    moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6", side: "black", level: "intermedio",
    description: "Il Nero lascia al Bianco un grande centro e lo attacca più tardi con ...e5 o ...c5. Difesa combattiva amata da Fischer e Kasparov.",
    ideas: ["Rottura ...e5 o ...c5 contro il centro.", "Attacco sul lato di Re con ...f5 nelle posizioni chiuse.", "L'Alfiere g7 è il pezzo chiave."]
  },
  {
    eco: "E73", name: "Difesa Est-Indiana: Variante Averbakh", family: "Difesa Est-Indiana",
    moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 c5 d5 e6", side: "white", level: "avanzato",
    description: "Il Bianco sviluppa l'Alfiere in g5 per frenare ...e5 e ...f5. Approccio posizionale e scomodo per il Nero.",
    ideas: ["Bg5 ostacola le spinte nere.", "Il Bianco mantiene la flessibilità con il Cavallo g1.", "Il Nero contrattacca con ...c5 ed ...e6."]
  },
  {
    eco: "E77", name: "Difesa Est-Indiana: Attacco dei quattro pedoni", family: "Difesa Est-Indiana",
    moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5 d5 e6 Be2 exd5 cxd5 Bg4", side: "white", level: "avanzato",
    description: "Il Bianco costruisce un centro enorme con c4, d4, e4 e f4. Il Nero lo attacca subito con ...c5 ed ...e6, come in una Benoni.",
    ideas: ["Spinta e5 per sfondare.", "Il Nero contrattacca subito il centro.", "Posizioni tattiche e sbilanciate."]
  },
  {
    eco: "E87", name: "Difesa Est-Indiana: Variante Sämisch", family: "Difesa Est-Indiana",
    moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5 Qd2 f5 O-O-O", side: "white", level: "avanzato",
    description: "Il Bianco protegge e4 con f3 e prepara Be3, Qd2 e spesso l'arrocco lungo con attacco g4-h4.",
    ideas: ["Struttura solida e attacco con g4-h4.", "Il Nero gioca ...f5 o ...c5 per contrattaccare.", "Arrocchi opposti e lotte tattiche."]
  },
  {
    eco: "E92", name: "Difesa Est-Indiana: Variante di scambio", family: "Difesa Est-Indiana",
    moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 Qxd8 Rxd8 Bg5 Re8", side: "white", level: "intermedio",
    description: "Il Bianco cambia le Donne per evitare la complessità dell'Est-Indiana. Il finale è leggermente più comodo per il Bianco, ma molto solido per il Nero.",
    ideas: ["La casa d5 è un buon avamposto per il Bianco.", "Il Nero gioca ...c6, ...Na6-c5 e ...h6.", "Finale senza Donne: conta la struttura."]
  },
  {
    eco: "E92", name: "Difesa Est-Indiana: Variante Petrosian", family: "Difesa Est-Indiana",
    moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 d5 a5 Bg5 h6 Bh4 Na6", side: "white", level: "avanzato",
    description: "Il Bianco chiude subito il centro con d5 e inchioda il Cavallo f6 con Bg5, rendendo più difficile la spinta ...f5.",
    ideas: ["Bg5-h4 frena la rottura ...f5.", "Il Bianco gioca sul lato di Donna con c5.", "Il Nero usa la casa c5 per il Cavallo."]
  },
  {
    eco: "E97", name: "Difesa Est-Indiana: Attacco Bayonet", family: "Difesa Est-Indiana",
    moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 b4 Nh5 Re1", side: "white", level: "avanzato",
    description: "Il Bianco spinge subito b4 per accelerare l'attacco sul lato di Donna con c5. Il Nero risponde con ...Nh5 e ...f5.",
    ideas: ["Spinta c5 per aprire la colonna c.", "Il Nero attacca sul lato di Re con ...f5.", "Gara di velocità sui due lati."]
  },
  {
    eco: "E99", name: "Difesa Est-Indiana: Variante classica (Mar del Plata)", family: "Difesa Est-Indiana",
    moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 f3 f5 Be3 f4 Bf2 g5", side: "black", level: "avanzato",
    description: "La linea principale dell'Est-Indiana: il centro è chiuso e ciascuno attacca sul proprio lato. Il Nero avanza i pedoni contro il Re bianco.",
    ideas: ["Il Nero: ...f5-f4, ...g5-g4 e attacco al Re.", "Il Bianco: c5 e attacco sulla colonna c.", "Chi arriva prima vince.", "Non aprire il centro senza motivo."]
  },
];
