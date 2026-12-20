// Percorso di studio "da 100 a 2500 Elo": stadi, lezioni, esercizi e drill.
// Verificato con scripts/curriculum-verify.cjs (chess.js + Stockfish).
import type { Stage } from './types';

export const CURRICULUM: Stage[] = [
  {
    id: "s1",
    title: "Le fondamenta",
    eloFrom: 100,
    eloTo: 400,
    summary: "Si parte da zero: come si muovono i pezzi, cosa sono scacco, scacco matto e stallo, le mosse speciali e i primi due matti che ogni giocatore deve saper dare a occhi chiusi. Chiudiamo con la regola d'oro di questo livello: non regalare pezzi.",
    goals: [
      "Conoscere alla perfezione il movimento di ogni pezzo e le mosse speciali (arrocco, presa en passant, promozione)",
      "Distinguere senza esitazioni scacco, scacco matto e stallo",
      "Dare matto con Re e Donna contro Re in meno di 10 mosse",
      "Dare matto con Re e Torre contro Re senza aiuto",
      "Prima di ogni mossa, controllare se un tuo pezzo è rimasto indifeso"
    ],
    habits: [
      "Gioca ogni giorno 2-3 partite lente (almeno 10 minuti a testa): la fretta a questo livello è il nemico numero uno",
      "Risolvi 10 esercizi di matto in 1 al giorno, finché li vedi in pochi secondi",
      "Ripeti il matto di Re e Donna e quello di Re e Torre contro il motore finché ti riescono 5 volte di fila",
      "Prima di toccare un pezzo, chiediti: \"Il pezzo che muovo resta protetto? Cosa lascio indifeso?\"",
      "Dopo ogni partita persa, trova il momento in cui hai perso materiale: è quasi sempre lì che si decide"
    ],
    recommendedBotElo: 300,
    lessons: [
      {
        id: "s1-l1",
        title: "La scacchiera e i pezzi",
        minutes: 10,
        content: [
          { type: "h", text: "La scacchiera" },
          { type: "p", text: "La scacchiera ha 64 case, 8 **colonne** (dalla a alla h) e 8 **traverse** (da 1 a 8). Ogni casa ha un nome: e4 è la casa sulla colonna e e sulla traversa 4. Si dispone sempre con la casa bianca in basso a destra: \"bianca a destra\" è la prima regola da ricordare." },
          { type: "board", fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", caption: "La posizione iniziale. La Donna bianca sta sulla casa bianca (d1), quella nera sulla casa nera (d8): la Donna vuole il suo colore.", highlights: ["d1", "d8"] },
          { type: "h", text: "Come si muovono i pezzi" },
          { type: "list", items: [
            "**Re**: una casa in qualsiasi direzione. Non può mai andare su una casa attaccata.",
            "**Donna**: quante case vuole in orizzontale, verticale e diagonale. È il pezzo più forte.",
            "**Torre**: quante case vuole in orizzontale e verticale.",
            "**Alfiere**: quante case vuole in diagonale. Resta sempre sullo stesso colore.",
            "**Cavallo**: si muove a \"L\" (due case in una direzione e una di lato) ed è l'unico pezzo che salta gli altri.",
            "**Pedone**: avanza di una casa (di due dalla posizione iniziale) e cattura in diagonale. Non torna mai indietro."
          ] },
          { type: "board", fen: "7k/8/8/3N4/8/8/8/K7 w - - 0 1", caption: "Il Cavallo in d5 controlla otto case. Nota che salta sempre su una casa di colore diverso da quella di partenza.", arrows: ["d5c7", "d5e7", "d5f6", "d5f4", "d5e3", "d5c3", "d5b4", "d5b6"] },
          { type: "tip", text: "Il Cavallo al centro controlla 8 case, nell'angolo solo 2. Da qui il proverbio: \"Cavallo sul bordo, Cavallo balordo\"." },
          { type: "h", text: "Catturare" },
          { type: "p", text: "Si cattura spostando il proprio pezzo sulla casa occupata da un pezzo avversario, che viene tolto dalla scacchiera. Tutti i pezzi catturano come si muovono, tranne il pedone, che cattura in diagonale in avanti." },
          { type: "exercise", exercise: {
            fen: "6k1/5ppp/8/3q4/8/2N5/5PPP/6K1 w - - 0 1",
            prompt: "La Donna nera è finita in una casa sbagliata. Catturala!",
            solution: ["c3d5"],
            hint: "Il Cavallo salta a L: da c3 quali case raggiunge?",
            explanation: "Cd5 cattura la Donna. Il Cavallo da c3 controlla a2, a4, b1, b5, d1, d5, e2 ed e4: la Donna in d5 era in presa."
          } },
          { type: "exercise", exercise: {
            fen: "4k3/6r1/8/8/8/8/1B3PPP/6K1 w - - 0 1",
            prompt: "Trova il pezzo nero indifeso e catturalo.",
            solution: ["b2g7"],
            hint: "L'Alfiere in b2 guarda lungo la grande diagonale.",
            explanation: "Axg7: l'Alfiere percorre tutta la diagonale b2-g7 e cattura la Torre, che nessuno difendeva."
          } },
          { type: "exercise", exercise: {
            fen: "4k3/1pp5/8/8/n7/8/5PPP/R5K1 w - - 0 1",
            prompt: "Con quale mossa la Torre vince un pezzo?",
            solution: ["a1a4"],
            hint: "Guarda la colonna a.",
            explanation: "Txa4: la Torre sale lungo la colonna a e cattura il Cavallo. Il pedone b7 difenderebbe a6, non a4."
          } }
        ]
      },
      {
        id: "s1-l2",
        title: "Scacco, scacco matto e stallo",
        minutes: 10,
        content: [
          { type: "h", text: "Lo scacco" },
          { type: "p", text: "Quando un pezzo attacca il Re avversario si dice che il Re è **sotto scacco**. Lo scacco va sempre parato subito, e ci sono solo tre modi per farlo:" },
          { type: "list", items: [
            "**Spostare il Re** su una casa non attaccata.",
            "**Catturare** il pezzo che dà scacco.",
            "**Interporre** un pezzo tra il Re e chi dà scacco (impossibile contro il Cavallo e contro uno scacco a contatto)."
          ] },
          { type: "p", text: "Se nessuno dei tre modi funziona, è **scacco matto** e la partita finisce. Se invece chi deve muovere non è sotto scacco ma non ha nessuna mossa legale, è **stallo**: la partita è patta, anche con un'intera Donna di vantaggio." },
          { type: "board", fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", caption: "La Torre va in a8: il Re nero è chiuso dai suoi stessi pedoni. È il celebre matto del corridoio.", arrows: ["a1a8"] },
          { type: "board", fen: "k7/2Q5/1K6/8/8/8/8/8 b - - 0 1", caption: "Stallo! Il Nero deve muovere, non è sotto scacco ma ogni casa del Re è controllata. Patta: un errore che costa mezzo punto (anzi uno intero).", highlights: ["a8"] },
          { type: "warn", text: "Quando hai tanto materiale in più, prima di ogni mossa controlla che il Re avversario abbia almeno una casa libera, a meno che tu non stia dando scacco matto." },
          { type: "exercise", exercise: {
            fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
            prompt: "Matto in una mossa.",
            solution: ["a1a8"],
            hint: "Il Re nero non può fuggire in avanti: i suoi pedoni gli tolgono le case.",
            explanation: "Ta8#: scacco lungo l'ottava traversa e i pedoni f7, g7, h7 imprigionano il Re. Matto del corridoio."
          } },
          { type: "exercise", exercise: {
            fen: "6rk/6pp/8/6N1/8/8/6PP/6K1 w - - 0 1",
            prompt: "Matto in una mossa con il Cavallo.",
            solution: ["g5f7"],
            hint: "Il Re nero è circondato dai suoi pezzi: basta uno scacco che non si possa parare.",
            explanation: "Cf7#: il Cavallo dà scacco e il Re non ha case libere perché Torre e pedoni gliele occupano. È il matto affogato."
          } },
          { type: "exercise", exercise: {
            fen: "r5k1/5p1p/6pQ/8/8/2B5/5PPP/6K1 w - - 0 1",
            prompt: "Matto in una mossa: usa la collaborazione tra Donna e Alfiere.",
            solution: ["h6g7"],
            hint: "Quale casa vicina al Re è difesa dall'Alfiere?",
            explanation: "Dg7#: la Donna è protetta dall'Alfiere in c3 lungo la grande diagonale, quindi il Re non può catturarla."
          } },
          { type: "exercise", exercise: {
            fen: "k7/8/1K6/8/8/8/7Q/8 w - - 0 1",
            prompt: "Matto in una mossa.",
            solution: ["h2h8"],
            hint: "Il Re bianco toglie già a7 e b7. Serve uno scacco che copra anche b8.",
            explanation: "Dh8#: la Donna dà scacco lungo l'ottava traversa e controlla b8; a7 e b7 sono coperte dal Re bianco."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/5ppp/8/8/8/8/5PPP/4Q1K1 w - - 0 1",
            prompt: "Matto in una con la Donna.",
            solution: ["e1e8"],
            hint: "Il Re nero non ha case di fuga in avanti.",
            explanation: "De8#: la Donna controlla tutta l'ottava traversa e il Re è chiuso dai propri pedoni."
          } },
          { type: "exercise", exercise: {
            fen: "1q4k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1",
            prompt: "Tocca al Nero: matto in una.",
            solution: ["b8b1"],
            hint: "Anche il Re bianco è chiuso dai suoi pedoni.",
            explanation: "Db1#: lo stesso matto del corridoio, questa volta sulla prima traversa. Vale per entrambi i colori!"
          } }
        ]
      },
      {
        id: "s1-l3",
        title: "Le mosse speciali",
        minutes: 10,
        content: [
          { type: "h", text: "L'arrocco" },
          { type: "p", text: "L'arrocco è l'unica mossa in cui si muovono due pezzi: il Re si sposta di due case verso una Torre e la Torre lo scavalca. L'arrocco corto porta il Re in g1 (g8) e la Torre in f1 (f8), quello lungo il Re in c1 (c8) e la Torre in d1 (d8)." },
          { type: "list", items: [
            "Re e Torre non devono essersi mai mossi.",
            "Le case tra Re e Torre devono essere libere.",
            "Il Re non può essere sotto scacco, né passare o arrivare su una casa attaccata."
          ] },
          { type: "line", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O", caption: "Dopo aver sviluppato Cavallo e Alfiere, il Bianco arrocca corto: Re al sicuro e Torre verso il centro." },
          { type: "h", text: "La promozione" },
          { type: "p", text: "Il pedone che arriva sull'ultima traversa si trasforma in Donna, Torre, Alfiere o Cavallo, a scelta. Quasi sempre si sceglie la Donna; il Cavallo serve in rari casi per dare scacco o evitare lo stallo." },
          { type: "h", text: "La presa en passant" },
          { type: "p", text: "Se un pedone avanza di due case e finisce accanto a un pedone avversario, quest'ultimo può catturarlo come se si fosse mosso di una sola casa. Va fatto **subito**, alla mossa successiva, altrimenti il diritto si perde." },
          { type: "line", fen: "rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2", moves: "f5 exf6", caption: "Il Nero spinge f7-f5 accanto al pedone e5: il Bianco cattura en passant e il pedone finisce in f6." },
          { type: "exercise", exercise: {
            fen: "8/k7/7p/6pP/8/8/K7/8 w - g6 0 1",
            prompt: "Il Nero ha appena giocato g7-g5. Trova la mossa che vince.",
            solution: ["h5g6"],
            hint: "Il pedone g5 è appena arrivato accanto al tuo pedone h5...",
            explanation: "hxg6 en passant! Il pedone g6 corre verso g8 e nessuno lo ferma. Se il Bianco non cattura, il pedone nero g5 va a promuovere e il pedone h5 resta bloccato da h6."
          } },
          { type: "exercise", exercise: {
            fen: "8/1P1k4/8/8/8/8/6K1/8 w - - 0 1",
            prompt: "Il Re nero corre verso il tuo pedone. Qual è la mossa giusta?",
            solution: ["b7b8q"],
            hint: "Se aspetti, il Re nero va in c7 e cattura il pedone.",
            explanation: "b8=D: promozione a Donna subito, prima che il Re nero arrivi in c7. Adesso hai Re e Donna contro Re, un matto che imparerai tra poco."
          } }
        ]
      },
      {
        id: "s1-l4",
        title: "Il matto di Re e Donna",
        minutes: 12,
        content: [
          { type: "p", text: "Re e Donna contro Re è il primo finale da imparare: capita spesso dopo una promozione e va chiuso senza errori. Il metodo ha due fasi: **restringere** il Re avversario con la Donna e poi **avvicinare** il tuo Re." },
          { type: "h", text: "Fase 1: la gabbia" },
          { type: "p", text: "Metti la Donna a una mossa di Cavallo dal Re nero: così gli togli molte case senza dare scacco. Ogni volta che il Re nero si sposta, segui con la Donna restando a \"distanza di Cavallo\". La gabbia si restringe finché il Re è sul bordo." },
          { type: "board", fen: "8/8/8/4k3/8/2Q5/8/4K3 b - - 0 1", caption: "La Donna in c3 tiene il Re nero dentro un rettangolo: le traverse 1-3 e le colonne a-c gli sono vietate.", highlights: ["c3", "e5"] },
          { type: "h", text: "Fase 2: arriva il Re" },
          { type: "p", text: "Quando il Re avversario è sul bordo, ferma la Donna e porta il tuo Re vicino. Il matto arriva con la Donna che dà scacco sul bordo, protetta dal Re o con il Re di fronte al Re avversario." },
          { type: "warn", text: "Il pericolo principale è lo stallo: quando il Re nero ha solo due o tre case, controlla sempre che dopo la tua mossa possa ancora muoversi." },
          { type: "line", fen: "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1", moves: "Qg7#", caption: "Un matto tipico: la Donna davanti al Re nero, protetta dal Re bianco." },
          { type: "exercise", exercise: {
            fen: "k7/2K5/8/8/8/8/8/6Q1 w - - 0 1",
            prompt: "Matto in una mossa. Attenzione: c'è una mossa naturale che dà stallo!",
            solution: ["g1a1"],
            hint: "Il Re nero ha solo la casa a7 libera. Serve uno scacco che la copra.",
            explanation: "Da1#: scacco sulla colonna a, che copre anche a7; b7 e b8 sono del Re bianco. Attenzione a Db6?? che dà stallo: il Nero non è sotto scacco e non ha mosse."
          } },
          { type: "exercise", exercise: {
            fen: "4k3/8/4K3/8/8/8/8/6Q1 w - - 0 1",
            prompt: "Matto in una mossa.",
            solution: ["g1g8"],
            hint: "I Re sono uno di fronte all'altro: al Re nero restano solo le case dell'ottava traversa.",
            explanation: "Dg8#: la Donna controlla tutta l'ottava traversa, mentre il Re bianco toglie d7, e7 e f7."
          } },
          { type: "drill", fen: "8/8/8/4k3/8/8/8/3QK3 w - - 0 1", goal: "win", caption: "Dai matto con Re e Donna. Obiettivo: meno di 10 mosse, senza stallo." },
          { type: "exercise", exercise: {
            fen: "k7/8/1K6/8/8/8/8/3Q4 w - - 0 1",
            prompt: "Matto in una con Re e Donna.",
            solution: ["d1d8"],
            hint: "Il Re bianco controlla già a7 e b7. Quale scacco toglie anche b8?",
            explanation: "Dd8#: la Donna dà scacco lungo l'ottava traversa e controlla b8, mentre il Re b6 copre a7 e b7. Attenzione agli altri scacchi: Da4+ o Dd5+ lasciano libera la casa b8."
          } }
        ]
      },
      {
        id: "s1-l5",
        title: "Il matto di Re e Torre",
        minutes: 12,
        content: [
          { type: "p", text: "Con la Torre il matto richiede più pazienza, ma il metodo è semplice e va imparato a memoria: la Torre taglia il Re avversario, il tuo Re si avvicina e, quando i due Re sono uno di fronte all'altro, la Torre dà scacco sul bordo." },
          { type: "h", text: "Il metodo" },
          { type: "list", items: [
            "Con la Torre **taglia** il Re nero su una porzione di scacchiera (una traversa o una colonna).",
            "Porta il tuo Re in **opposizione**: davanti al Re nero, con una casa in mezzo.",
            "Quando il Re nero è in opposizione, dai **scacco** con la Torre: il Re arretra di una fila.",
            "Se il Re nero non si mette in opposizione, fai una **mossa d'attesa** con la Torre, restando lontano dal Re avversario.",
            "Ripeti finché il Re nero è sul bordo: lì lo scacco è matto."
          ] },
          { type: "board", fen: "4k3/8/4K3/8/8/8/8/R7 w - - 0 1", caption: "I Re sono in opposizione: Ta8 è matto.", arrows: ["a1a8"] },
          { type: "line", fen: "3k4/8/4K3/8/8/8/8/7R w - - 0 1", moves: "Rh7 Kc8 Kd6 Kb8 Kc6 Ka8 Kb6 Kb8 Rh8#", caption: "Il Re nero sul bordo: la Torre lo tiene sull'ottava traversa, il Re bianco lo insegue fino all'angolo e il matto arriva sulla traversa." },
          { type: "tip", text: "Tieni la Torre lontana dal Re avversario: così non può attaccarla. Se la attacca, spostala sull'altro lato della scacchiera, restando sulla stessa fila." },
          { type: "exercise", exercise: {
            fen: "8/8/8/8/k1K5/8/8/7R w - - 0 1",
            prompt: "Matto in una mossa.",
            solution: ["h1a1"],
            hint: "Il Re nero è sul bordo: la Torre deve dare scacco sulla colonna a.",
            explanation: "Ta1#: la Torre controlla tutta la colonna a, mentre il Re bianco in c4 toglie b3, b4 e b5."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/8/6K1/8/8/8/8/1R6 w - - 0 1",
            prompt: "Matto in una mossa.",
            solution: ["b1b8"],
            hint: "I due Re sono uno di fronte all'altro.",
            explanation: "Tb8#: i Re sono in opposizione, quindi il Re nero non può avanzare, e la Torre gli toglie tutta l'ottava traversa."
          } },
          { type: "drill", fen: "8/8/8/4k3/8/8/8/R3K3 w - - 0 1", goal: "win", caption: "Dai matto con Re e Torre. Usa il metodo: taglio, opposizione, scacco." },
          { type: "exercise", exercise: {
            fen: "1k6/8/1K6/8/8/8/8/7R w - - 0 1",
            prompt: "Matto in una con la Torre.",
            solution: ["h1h8"],
            hint: "Il Re bianco toglie già al Re nero le case della settima traversa.",
            explanation: "Th8#: i Re sono in opposizione e la Torre dà scacco su tutta l'ottava traversa."
          } },
          { type: "exercise", exercise: {
            fen: "k7/8/1K6/8/8/8/8/2R5 w - - 0 1",
            prompt: "Matto in una.",
            solution: ["c1c8"],
            hint: "Il Re nero è nell'angolo: quale scacco gli toglie anche b8?",
            explanation: "Tc8#: la Torre controlla l'ottava traversa (compresa b8), mentre il Re bianco copre a7 e b7."
          } },
          { type: "exercise", exercise: {
            fen: "r5k1/8/8/8/8/8/5PPP/6K1 b - - 0 1",
            prompt: "Tocca al Nero: matto in una.",
            solution: ["a8a1"],
            hint: "I pedoni bianchi chiudono il loro Re.",
            explanation: "Ta1#: il Re bianco non può avanzare perché i suoi pedoni occupano f2, g2 e h2. È il matto del corridoio, che rivedrai spesso."
          } },
          { type: "exercise", exercise: {
            fen: "k7/2K5/8/8/8/8/8/1R6 w - - 0 1",
            prompt: "Matto in una con la Torre.",
            solution: ["b1a1"],
            hint: "Il Re bianco controlla già b7 e b8.",
            explanation: "1.Ta1#: la Torre dà scacco sulla colonna a e il Re c7 copre le case b7 e b8. Attenzione a 1.Tb8+?, che non è matto: il Re fugge in a7."
          } },
          { type: "exercise", exercise: {
            fen: "K7/2k5/8/8/8/8/8/6r1 b - - 0 1",
            prompt: "Tocca al Nero: matto in una.",
            solution: ["g1a1"],
            hint: "È la stessa figura dell'esercizio precedente, a colori invertiti.",
            explanation: "1...Ta1#: il Re nero toglie al Re bianco le case b7 e b8, la Torre controlla tutta la colonna a."
          } }
        ]
      },
      {
        id: "s1-l6",
        title: "Non lasciare pezzi in presa",
        minutes: 10,
        content: [
          { type: "p", text: "Sotto i 400 punti la maggior parte delle partite si decide perché qualcuno lascia un pezzo in presa: lo mette dove può essere catturato gratis. La buona notizia è che si corregge con una semplice abitudine." },
          { type: "h", text: "Le due domande" },
          { type: "list", items: [
            "**Cosa vuole fare l'avversario con la sua ultima mossa?** Ha attaccato un mio pezzo? Minaccia un matto?",
            "**La casa dove voglio muovere è sicura?** Chi la attacca e chi la difende?"
          ] },
          { type: "p", text: "Un pezzo è **in presa** quando è attaccato e non è difeso, oppure quando è attaccato da un pezzo di valore inferiore (un pedone che attacca il tuo Cavallo, per esempio)." },
          { type: "board", fen: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3", caption: "Il pedone e5 è attaccato dal Cavallo f3 ma è difeso dal Cavallo c6: catturarlo con il Cavallo costerebbe un pezzo per un pedone.", arrows: ["f3e5", "c6e5"] },
          { type: "exercise", exercise: {
            fen: "rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
            prompt: "Dopo 1.e4 e5 2.Cf3 il Nero ha giocato 2...Dh4?? Punisci l'errore.",
            solution: ["f3h4"],
            hint: "Quale tuo pezzo attacca la casa h4?",
            explanation: "Cxh4: il Cavallo da f3 controlla h4 e la Donna nera non era difesa. Una Donna vale circa 9 pedoni: la partita è decisa."
          } },
          { type: "exercise", exercise: {
            fen: "rnbqkb1r/pppp1Bpp/5n2/4p3/4P3/8/PPPP1PPP/RNBQK1NR b KQkq - 0 3",
            prompt: "Il Bianco ha giocato Axf7+ senza alcun appoggio. Gioca il Nero: come rispondi?",
            solution: ["e8f7"],
            hint: "L'Alfiere in f7 è difeso da qualche pezzo bianco?",
            explanation: "Rxf7: l'Alfiere non era difeso, quindi il Re lo cattura in sicurezza. Il Nero ha un pezzo in più per un pedone. Re7? invece lascerebbe scappare l'Alfiere."
          } },
          { type: "exercise", exercise: {
            fen: "rn1qkbnr/ppp2ppp/3p4/4pb2/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 1 4",
            prompt: "Il Nero ha sviluppato l'Alfiere in f5 senza controllare. Vinci un pezzo.",
            solution: ["e4f5"],
            hint: "Il pedone cattura in diagonale.",
            explanation: "exf5: il pedone e4 cattura l'Alfiere. Nota invece che Cxe5? sarebbe un errore: e5 è difeso dal pedone d6."
          } },
          { type: "exercise", exercise: {
            fen: "4k3/8/8/3r4/4P3/8/8/4K3 w - - 0 1",
            prompt: "Il Nero ha lasciato la Torre accanto al tuo pedone. Cosa giochi?",
            solution: ["e4d5"],
            hint: "Il pedone cattura in diagonale.",
            explanation: "exd5: il pedone cattura la Torre. Anche il pezzo più piccolo può catturare quello più grande: controlla sempre le catture di pedone."
          } },
          { type: "exercise", exercise: {
            fen: "4k3/8/8/1b6/8/8/8/4KQ2 w - - 0 1",
            prompt: "Il Nero ha lasciato un pezzo indifeso. Trovalo.",
            solution: ["f1b5"],
            hint: "Guarda le diagonali della Donna.",
            explanation: "1.Dxb5+: l'Alfiere b5 non era difeso da nessun pezzo. Prima di ogni mossa chiediti: quali pezzi dell'avversario sono indifesi?"
          } },
          { type: "exercise", exercise: {
            fen: "4k3/5ppp/8/8/2n5/8/1Q3PPP/6K1 b - - 0 1",
            prompt: "Tocca al Nero: il Bianco ha appena lasciato la Donna in presa.",
            solution: ["c4b2"],
            hint: "Il Cavallo salta: controlla le sue case.",
            explanation: "1...Cxb2: la Donna b2 era attaccata dal Cavallo c4. Le mosse del Cavallo sono le più facili da dimenticare: controllale sempre."
          } }
        ]
      }
    ]
  }
  ,
  {
    id: "s2",
    title: "Giocare con un piano: i primi principi",
    eloFrom: 400,
    eloTo: 700,
    summary: "Ora che conosci le regole, impari a giocare l'apertura come un giocatore vero: centro, sviluppo, arrocco. Scopri quanto vale ogni pezzo, come si contano gli scambi e la routine che separa chi vince da chi regala: scacchi, catture, minacce. Completano lo stadio i matti più famosi dell'apertura e il matto con due Torri.",
    goals: [
      "Applicare i principi d'apertura: controllo del centro, sviluppo rapido dei pezzi minori, arrocco entro le prime 10 mosse",
      "Conoscere il valore dei pezzi e valutare correttamente uno scambio",
      "Usare a ogni mossa la routine scacchi-catture-minacce, per te e per l'avversario",
      "Riconoscere ed evitare i trabocchetti più comuni (matto del barbiere, matto di Legal, trappola dell'elefante)",
      "Dare matto con due Torri (matto a scala) senza esitazioni"
    ],
    habits: [
      "15 esercizi al giorno di livello 500-800, cercando sempre prima scacchi e catture",
      "Gioca partite da 15+10: usa il tempo per la routine scacchi-catture-minacce prima di ogni mossa",
      "Dopo ogni partita, conta quante mosse hai impiegato per sviluppare tutti i pezzi minori e arroccare",
      "Scegli una sola apertura col Bianco (1.e4 e5 2.Cf3) e una col Nero e giocala sempre per un mese",
      "Una volta a settimana ripassa i matti base contro il motore (Donna, Torre, due Torri)"
    ],
    recommendedBotElo: 600,
    lessons: [
      {
        id: "s2-l1",
        title: "I tre principi dell'apertura",
        minutes: 12,
        content: [
          { type: "p", text: "L'apertura non è un elenco di mosse da memorizzare: è una gara per preparare i pezzi alla battaglia. Tre principi ti bastano per giocare bene le prime dieci mosse di qualsiasi partita." },
          { type: "list", items: [
            "**Controlla il centro** (e4, d4, e5, d5) con i pedoni e con i pezzi: dal centro i pezzi raggiungono ogni settore della scacchiera.",
            "**Sviluppa i pezzi minori**: prima i Cavalli, poi gli Alfieri, verso il centro. Ogni mossa dovrebbe portare un pezzo nuovo in gioco.",
            "**Metti al sicuro il Re** con l'arrocco, di solito entro la decima mossa."
          ] },
          { type: "line", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O", caption: "Partita Italiana: entrambi i giocatori occupano il centro, sviluppano i pezzi minori e arroccano. Un'apertura modello." },
          { type: "h", text: "Gli errori tipici" },
          { type: "list", items: [
            "Muovere lo stesso pezzo due volte senza motivo.",
            "Far uscire la Donna troppo presto: viene inseguita e tu perdi tempi.",
            "Muovere troppi pedoni, soprattutto davanti al proprio Re (f2/f7!).",
            "Andare a caccia di pedoni prima di aver finito lo sviluppo."
          ] },
          { type: "warn", text: "Il pedone f7 (f2 per il Bianco) all'inizio è difeso solo dal Re. Non indebolirlo senza motivo: è il bersaglio preferito dei principianti." },
          { type: "line", moves: "e4 e5 Nf3 f6 Nxe5 fxe5 Qh5+ Ke7 Qxe5+ Kf7 Bc4+", caption: "Difesa Damiano: 2...f6? indebolisce il Re. Il Bianco sacrifica un Cavallo e scatena un attacco devastante." },
          { type: "exercise", exercise: {
            fen: "rnbqkbnr/pppp2pp/8/4p3/4P3/8/PPPP1PPP/RNBQKB1R w KQkq - 0 4",
            prompt: "Dopo 1.e4 e5 2.Cf3 f6? 3.Cxe5! fxe5 il Re nero è scoperto. Trova la mossa più forte.",
            solution: ["d1h5"],
            hint: "Cerca uno scacco che sfrutti la diagonale aperta verso il Re.",
            explanation: "Dh5+! Se 4...g6 5.Dxe5+ forchetta Re e Torre h8. Se 4...Re7 5.Dxe5+ Rf7 6.Ac4+ con un attacco vincente. La lezione: le mosse di pedone davanti al Re si pagano."
          } },
          { type: "exercise", exercise: {
            fen: "rnbqkbnr/p3pppp/8/1p6/2pP4/4P3/1P3PPP/RNBQKBNR w KQkq - 0 6",
            prompt: "Il Nero ha difeso il pedone in più di Gambetto di Donna con ...b5 e ...c6, trascurando lo sviluppo. Punisci!",
            solution: ["d1f3"],
            hint: "La Torre a8 è indifesa e la diagonale verso di lei è aperta.",
            explanation: "Df3! attacca la Torre a8 lungo la grande diagonale. Il Nero non ha un modo comodo di difenderla: 6...Cc6 7.Dxc6+ vince un pezzo. Chi pensa ai pedoni invece che allo sviluppo paga caro."
          } },
          { type: "exercise", exercise: {
            fen: "r1bqkb1r/pppn1ppp/5n2/3N2B1/3P4/8/PP2PPPP/R2QKBNR b KQkq - 0 6",
            prompt: "Trappola di Rubinstein nel Gambetto di Donna: il Bianco ha appena preso in d5 contando sull'inchiodatura del Cavallo f6. Tocca al Nero.",
            solution: ["f6d5"],
            hint: "L'inchiodatura è solo apparente: dopo la cattura della Donna arriva uno scacco.",
            explanation: "6...Cxd5! 7.Axd8 Ab4+ 8.Dd2 Axd2+ 9.Rxd2 Rxd8 e il Nero resta con un pezzo in più. Un'inchiodatura sulla Donna non è assoluta: il pezzo inchiodato può muoversi se la contropartita è più forte."
          } },
          { type: "exercise", exercise: {
            fen: "r1bqkbnr/2p2ppp/p2p4/1p6/3QP3/1B6/PPP2PPP/RNB1K2R b KQkq - 0 8",
            prompt: "Trappola dell'Arca di Noè nella Spagnola: la Donna bianca ha appena ripreso in d4. Tocca al Nero.",
            solution: ["c7c5"],
            hint: "L'Alfiere b3 ha poche case: un pedone nero può chiuderlo.",
            explanation: "8...c5! 9.Dd5 Ae6 10.Dc6+ Ad7 11.Dd5 c4 e l'Alfiere b3 è intrappolato dai pedoni neri. Uscire presto con la Donna nel centro aperto costa tempo e materiale."
          } }
        ]
      },
      {
        id: "s2-l2",
        title: "Il valore dei pezzi e gli scambi",
        minutes: 10,
        content: [
          { type: "p", text: "Per decidere se uno scambio conviene serve una scala dei valori. Non è una legge assoluta, ma è il punto di partenza di ogni calcolo." },
          { type: "list", items: [
            "Pedone = 1",
            "Cavallo = 3",
            "Alfiere = 3 (un po' di più in posizioni aperte)",
            "Torre = 5",
            "Donna = 9",
            "Re = inestimabile: perderlo significa perdere la partita"
          ] },
          { type: "p", text: "Vincere una Torre in cambio di un Cavallo o di un Alfiere si chiama **guadagnare la qualità** (circa 2 punti). Due pezzi minori valgono di solito più di una Torre e un pedone, soprattutto in mediogioco." },
          { type: "h", text: "Contare gli scambi" },
          { type: "p", text: "Quando su una casa ci sono più pezzi che si attaccano, conta: quanti attaccanti, quanti difensori e quanto valgono. Cattura sempre per primo con il pezzo di **minor valore**, e fermati quando la cattura successiva ti farebbe perdere materiale." },
          { type: "tip", text: "Quando sei in vantaggio di materiale, scambia i pezzi (non i pedoni): meno pezzi ci sono, più il tuo vantaggio pesa. Quando sei in svantaggio, evita gli scambi e cerca complicazioni." },
          { type: "exercise", exercise: {
            fen: "6k1/pp4pp/3p1n2/4r3/8/3N4/PP3PPP/R5K1 w - - 0 1",
            prompt: "La Torre nera è difesa dal pedone d6. Conviene catturarla?",
            solution: ["d3e5"],
            hint: "Confronta il valore del tuo pezzo con quello che catturi.",
            explanation: "Cxe5! dxe5: dai un Cavallo (3) per una Torre (5) e guadagni la qualità. Anche se la Torre era difesa, lo scambio è nettamente favorevole."
          } },
          { type: "exercise", exercise: {
            fen: "r1bqkb1r/pppn1ppp/5n2/3N2B1/3P4/8/PP2PPPP/R2QKBNR b KQkq - 0 6",
            prompt: "Gambetto di Donna: il Bianco ha appena catturato 6.Cxd5?, pensando che il Cavallo f6 sia inchiodato alla Donna. Cosa gioca il Nero?",
            solution: ["f6d5"],
            hint: "Conta: se il Bianco prende la Donna, hai una risposta con scacco?",
            explanation: "Cxd5! È la trappola dell'elefante: dopo 7.Axd8 Ab4+ 8.Dd2 Axd2+ 9.Rxd2 Rxd8 il Nero ha dato la Donna ma ne ha recuperata un'altra, e alla fine ha un pezzo in più. Contare gli scambi fino in fondo è decisivo."
          } },
          { type: "exercise", exercise: {
            fen: "3q1rk1/b1p2ppp/1rBpb3/p3p2n/P3P3/2PPBN1P/1P2QPP1/R3K2R w KQ - 7 16",
            prompt: "Il Nero ha lasciato la Torre b6 sulla diagonale del tuo Alfiere. Cosa giochi?",
            solution: ["e3b6"],
            hint: "Una Torre vale più di un Alfiere, anche se è difesa.",
            explanation: "16.Axb6! Axb6 e il Bianco ha vinto la qualità: Torre (5) per Alfiere (3). Uno scambio conviene quando prendi un pezzo che vale più di quello che cedi."
          } }
        ]
      },
      {
        id: "s2-l3",
        title: "Scacchi, catture, minacce",
        minutes: 12,
        content: [
          { type: "p", text: "I giocatori forti non \"vedono\" più mosse dei principianti per magia: seguono una routine. Prima di ogni mossa passano in rassegna, in quest'ordine, le mosse più forzanti." },
          { type: "list", items: [
            "**Scacchi**: tutti gli scacchi che puoi dare, anche quelli che sembrano assurdi.",
            "**Catture**: tutte le catture possibili, contando gli scambi.",
            "**Minacce**: le mosse che attaccano qualcosa (un pezzo, un matto, una promozione)."
          ] },
          { type: "p", text: "La stessa routine va fatta **per l'avversario**: dopo la sua mossa chiediti quali scacchi, catture e minacce ha a disposizione. Così eviterai la maggior parte delle sviste." },
          { type: "board", fen: "r5k1/6pp/5p2/8/8/8/5PPP/3Q2K1 w - - 0 1", caption: "Tocca al Bianco. Il primo scacco della lista è Dd5+: la Donna attacca il Re e, nello stesso momento, la Torre a8.", arrows: ["d1d5", "d5g8", "d5a8"] },
          { type: "exercise", exercise: {
            fen: "r5k1/6pp/5p2/8/8/8/5PPP/3Q2K1 w - - 0 1",
            prompt: "Applica la routine: parti dagli scacchi e vinci materiale.",
            solution: ["d1d5", "g8f8", "d5a8"],
            hint: "Uno scacco della Donna attacca anche la Torre indifesa.",
            explanation: "1.Dd5+ Rf8 2.Dxa8+: lo scacco obbliga il Re a spostarsi e la Donna cattura la Torre. Gli scacchi vanno sempre controllati per primi."
          } },
          { type: "exercise", exercise: {
            fen: "r1bqkbnr/pppp1ppp/8/4N3/2BnP3/8/PPPP1PPP/RNBQK2R b KQkq - 0 4",
            prompt: "Il Bianco ha appena catturato 4.Cxe5?, credendo di vincere un pedone. Tocca al Nero: trova la minaccia doppia.",
            solution: ["d8g5"],
            hint: "Una mossa di Donna attacca contemporaneamente il Cavallo e il pedone g2.",
            explanation: "4...Dg5! (trappola Blackburne-Shilling) attacca il Cavallo e5 e il pedone g2, dietro al quale c'è la Torre h1. Se 5.Cxf7? Dxg2 6.Tf1 Dxe4+ 7.Ae2 Cf3#."
          } },
          { type: "exercise", exercise: {
            fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
            prompt: "Il Nero ha appena giocato 3...Cf6??, attaccando la tua Donna. Controlla prima gli scacchi!",
            solution: ["h5f7"],
            hint: "Il pedone f7 è attaccato da Donna e Alfiere e difeso solo dal Re.",
            explanation: "Dxf7#: il matto del barbiere. Il Nero ha pensato solo ad attaccare la Donna senza chiedersi quali scacchi avesse il Bianco."
          } },
          { type: "exercise", exercise: {
            fen: "r1bqkb1r/ppppnppp/5n2/1B2N3/4P3/3P4/PPP2PPP/RNBQK2R b KQkq - 0 5",
            prompt: "Trappola di Mortimer nella Spagnola: il Bianco ha appena preso il pedone e5. Tocca al Nero.",
            solution: ["c7c6"],
            hint: "Attacca l'Alfiere: dove andrà, arriverà uno scacco doppio della Donna.",
            explanation: "5...c6! Se 6.Aa4 Da5+ con attacco doppio al Re e al Cavallo e5. Il Bianco può solo giocare 6.Cxf7 Rxf7, ma ha dato un pezzo per due pedoni. Prima di prendere un pedone, controlla gli scacchi dell'avversario."
          } },
          { type: "exercise", exercise: {
            fen: "r1b1kb1r/ppqp1ppp/2n1p3/8/2B1P1n1/2N2N1P/PP2QPP1/R1B2RK1 b kq - 0 9",
            prompt: "Trappola siberiana nel Gambetto Smith-Morra: il Bianco ha appena giocato h3 per cacciare il Cavallo g4. Tocca al Nero.",
            solution: ["c6d4"],
            hint: "Guarda la diagonale c7-h2: Donna e Cavallo g4 puntano entrambi su h2.",
            explanation: "9...Cd4! Attacca la Donna e2 e prepara ...Dh2#. Se 10.Cxd4 Dh2#; se 10.hxg4 Cxe2+ e il Nero vince la Donna. Il Cavallo f3 è l'unico difensore di h2: è sovraccarico."
          } },
          { type: "exercise", exercise: {
            fen: "r1b1kbnr/pp3ppp/4p3/3pP3/3q4/3B4/PP3PPP/RNBQK2R w KQkq - 0 9",
            prompt: "Difesa Francese: il Nero ha appena preso in d4 con la Donna. Controlla scacchi, catture e minacce.",
            solution: ["d3b5"],
            hint: "Uno scacco dell'Alfiere scopre la Donna d1.",
            explanation: "9.Ab5+! L'Alfiere dà scacco e libera la colonna d: dopo la risposta del Nero, 10.Dxd4 vince la Donna. Attacco di scoperta con scacco."
          } },
          { type: "exercise", exercise: {
            fen: "rnbqkbn1/ppppp3/7r/6pp/3P1p2/3BP1B1/PPP2PPP/RN1QK1NR w KQq - 2 7",
            prompt: "Olandese, Gambetto Staunton: il Nero ha spinto i pedoni dell'ala di Re. Matto in due.",
            solution: ["d1h5", "h6h5", "d3g6"],
            hint: "La diagonale e8-h5 è aperta e l'Alfiere d3 guarda g6.",
            explanation: "7.Dxh5+! Txh5 8.Ag6#. Il Re nero non ha case di fuga perché i suoi pedoni hanno abbandonato l'arrocco."
          } }
        ]
      },
      {
        id: "s2-l4",
        title: "I matti più famosi dell'apertura",
        minutes: 12,
        content: [
          { type: "p", text: "Alcuni matti si ripetono così spesso che hanno un nome. Conoscerli ti fa vincere partite in poche mosse e, soprattutto, ti impedisce di caderci." },
          { type: "h", text: "Il matto dell'imbecille" },
          { type: "line", moves: "f3 e5 g4 Qh4#", caption: "Il matto più rapido possibile: due mosse di pedone che aprono la diagonale e1-h4." },
          { type: "exercise", exercise: {
            fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2",
            prompt: "Il Bianco ha giocato 1.f3 e 2.g4. Matto in una.",
            solution: ["d8h4"],
            hint: "La diagonale verso il Re bianco è spalancata.",
            explanation: "Dh4#: il Re bianco non ha case di fuga e niente può interporsi lungo la diagonale h4-e1."
          } },
          { type: "h", text: "Il matto di Legal" },
          { type: "p", text: "Un classico dell'Ottocento: il Bianco \"lascia\" la Donna perché ha visto un matto con i pezzi minori." },
          { type: "line", moves: "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#", caption: "Matto di Legal: l'Alfiere nero cattura la Donna, ma tre pezzi minori bianchi danno matto." },
          { type: "exercise", exercise: {
            fen: "rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6",
            prompt: "Il Nero ha preso la tua Donna con 5...Axd1?. Matto in due mosse.",
            solution: ["c4f7", "e8e7", "c3d5"],
            hint: "Comincia con uno scacco sul punto debole f7.",
            explanation: "6.Axf7+ Re7 7.Cd5#. Il Re nero è circondato dai suoi pezzi e dai Cavalli bianchi. Il Nero avrebbe dovuto giocare 5...dxe5, perdendo solo un pedone."
          } },
          { type: "h", text: "Matti con i Cavalli" },
          { type: "exercise", exercise: {
            fen: "r1bqkb1r/pp1npppp/2p2n2/8/3PN3/8/PPP1QPPP/R1B1KBNR w KQkq - 3 6",
            prompt: "Difesa Caro-Kann: il Nero ha giocato 5...Cgf6??. Matto in una!",
            solution: ["e4d6"],
            hint: "Il pedone e7 è inchiodato dalla Donna in e2.",
            explanation: "Cd6#: il pedone e7 non può catturare perché è inchiodato al Re dalla Donna e2, e il Re non ha case libere."
          } },
          { type: "exercise", exercise: {
            fen: "r1b1k2r/ppppqppp/2n5/4n3/1PP2B2/5N2/1P1NPPPP/R2QKB1R b KQkq - 0 8",
            prompt: "Gambetto di Budapest: il Bianco ha appena preso l'Alfiere con 8.axb4??. Matto in una.",
            solution: ["e5d3"],
            hint: "Il pedone e2 non può catturare in d3: perché?",
            explanation: "Cd3#! Il pedone e2 è inchiodato dalla Donna e7 lungo la colonna e, e il Re bianco è chiuso dai suoi stessi pezzi. È la celebre trappola di Kieninger."
          } },
          { type: "exercise", exercise: {
            fen: "r1b1k1nr/pppp1ppp/2n5/4P3/8/2Q2N2/PqP1PPPP/RN2KB1R b KQkq - 0 8",
            prompt: "Gambetto Englund: la Donna bianca ha appena ripreso in c3. Matto in una.",
            solution: ["b2c1"],
            hint: "La Donna bianca ha lasciato sguarnita la prima traversa.",
            explanation: "Dc1#: la Donna dà scacco lungo la prima traversa e controlla anche d1 e d2; le altre case del Re sono occupate dai suoi stessi pezzi (Af1, pedoni e2 e f2) e nessun pezzo bianco può catturare o interporsi."
          } },
          { type: "exercise", exercise: {
            fen: "r1bq1rk1/pppp1ppp/2n5/2b1p2Q/8/3BP3/PPPP1PPP/RNB1K1NR w KQ - 0 1",
            prompt: "Il Nero ha arroccato senza un Cavallo in f6. Matto in una.",
            solution: ["h5h7"],
            hint: "Donna e Alfiere puntano sulla stessa casa.",
            explanation: "Dxh7#: la Donna è protetta dall'Alfiere d3 e il Re non ha case di fuga (f8 è occupata dalla Torre). Il Cavallo in f6 è il miglior difensore dell'arrocco: non toglierlo senza motivo."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/5p1p/5PpQ/8/8/8/6PP/6K1 w - - 0 1",
            prompt: "Matto in una.",
            solution: ["h6g7"],
            hint: "Il pedone f6 è un alleato prezioso.",
            explanation: "Dg7#: la Donna è protetta dal pedone f6. Un pedone in f6 (o f3 per il Nero) davanti all'arrocco è spesso il preludio del matto."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/6pp/8/8/8/5pPq/5P1P/6K1 b - - 0 1",
            prompt: "Tocca al Nero: matto in una.",
            solution: ["h3g2"],
            hint: "È lo stesso schema dell'esercizio precedente, a colori invertiti.",
            explanation: "Dg2#: la Donna è protetta dal pedone f3 e il Re bianco non può fuggire."
          } },
          { type: "exercise", exercise: {
            fen: "3rkr2/8/8/8/2Q5/8/5PPP/6K1 w - - 0 1",
            prompt: "Il Re nero è stretto tra le sue Torri. Matto in una.",
            solution: ["c4e6"],
            hint: "Le Torri occupano le case di fuga laterali.",
            explanation: "De6#: è il matto \"a spalline\" (epaulette): le due Torri tolgono d8 e f8, la Donna controlla d7, e7 e f7."
          } },
          { type: "exercise", exercise: {
            fen: "r1bqkb1r/pppp1pp1/2n5/1B2N3/4P1p1/8/PPPP1PP1/RNBQ1RK1 b kq - 0 7",
            prompt: "Trappola della canna da pesca nella Spagnola: il Bianco ha preso il Cavallo in g4 e poi il pedone e5. Tocca al Nero.",
            solution: ["d8h4"],
            hint: "La colonna h è aperta e la Torre h8 è già al suo posto.",
            explanation: "7...Dh4! con la Torre h8 dietro, il Nero minaccia ...Dh2# e ...Dh1#. Il Bianco non ha una difesa sufficiente: per esempio 8.f4 g3 e il matto arriva comunque. Aprire la colonna h davanti al proprio Re arroccato è pericoloso."
          } },
          { type: "exercise", exercise: {
            fen: "r1bqk2r/ppp2ppp/2p2n2/2b3B1/4P3/3P4/PPP2PPP/RN1QKB1R b KQkq - 2 6",
            prompt: "Gambetto Stafford: il Bianco ha appena inchiodato il Cavallo f6 con Ag5. Tocca al Nero.",
            solution: ["f6e4"],
            hint: "L'inchiodatura sulla Donna non è assoluta.",
            explanation: "6...Cxe4! Se 7.Axd8?? Axf2+ 8.Re2 Ag4# (matto di Légal a colori invertiti). Dopo 7.De2 Dxg5 il Nero ha guadagnato un pezzo."
          } },
          { type: "exercise", exercise: {
            fen: "rn1qkbnr/p1ppp1pp/1p6/5P2/3P4/3B4/PPP2PbP/RNBQK1NR w KQkq - 0 5",
            prompt: "Difesa Owen: il Nero ha appena preso in g2 con l'Alfiere, minacciando la Torre h1. Tocca al Bianco.",
            solution: ["d1h5"],
            hint: "La diagonale h5-e8 è aperta: il pedone f7 non c'è più.",
            explanation: "5.Dh5+! g6 6.fxg6 e il Bianco minaccia gxh7+ e Dxh7. Il Nero ha preso materiale ma ha il Re senza difese: la Torre h1 può aspettare."
          } },
          { type: "exercise", exercise: {
            fen: "rnbqk1nr/ppp2p1p/3b4/8/6p1/2N5/PPPPP1PP/R1BQKBNR b KQkq - 1 6",
            prompt: "Gambetto From contro l'apertura Bird: il Bianco ha ritirato il Cavallo in g1. Tocca al Nero: matto in tre.",
            solution: ["d8h4", "g2g3", "d6g3", "h2g3", "h4g3"],
            hint: "La diagonale e1-h4 è aperta.",
            explanation: "6...Dh4+! 7.g3 Axg3+ 8.hxg3 Dxg3#. Spingere il pedone f nelle prime mosse indebolisce la diagonale e1-h4."
          } }
        ]
      },
      {
        id: "s2-l5",
        title: "Arrocco e sicurezza del Re",
        minutes: 10,
        content: [
          { type: "p", text: "Un Re rimasto al centro, con la colonna e aperta, è un bersaglio. L'arrocco lo mette al riparo dietro i pedoni e porta una Torre verso il centro: due vantaggi in una sola mossa." },
          { type: "list", items: [
            "Arrocca presto, soprattutto se il centro si sta aprendo.",
            "Dopo l'arrocco non spingere i pedoni davanti al Re senza un motivo concreto: ogni spinta crea case deboli.",
            "Se il tuo avversario non ha arroccato, apri il centro: le colonne aperte portano le tue Torri verso il suo Re."
          ] },
          { type: "line", moves: "e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6 Nc6+", caption: "Difesa Petrov: Re e Donna neri sulla stessa colonna e. Il Cavallo si sposta con scacco di scoperta e la Donna e2 attacca la Donna nera." },
          { type: "exercise", exercise: {
            fen: "rnbqkb1r/pppp1ppp/5n2/4N3/8/8/PPPPQPPP/RNB1KB1R w KQkq - 2 5",
            prompt: "Re e Donna neri sono sulla colonna e, davanti alla tua Donna. Vinci la Donna!",
            solution: ["e5c6"],
            hint: "Il Cavallo e5 è l'unico ostacolo tra le due Donne: spostalo con scacco.",
            explanation: "Cc6+! Scacco di scoperta della Donna e2 e il Cavallo attacca anche la Donna d8: dopo 5...Ae7 6.Cxd8 il Bianco ha vinto la Donna. Il Re rimasto in centro sulla colonna aperta è costato carissimo."
          } },
          { type: "exercise", exercise: {
            fen: "r3k2r/ppp1qppp/8/8/8/1BN2N2/PPPB1PPP/5RK1 w - - 0 1",
            prompt: "Il Nero ha perso il diritto di arroccare e il suo Re è ancora sulla colonna e. Sfruttalo.",
            solution: ["f1e1"],
            hint: "Metti la Torre sulla colonna del Re.",
            explanation: "Te1! inchioda la Donna al Re: il Nero deve cederla per la Torre. Un Re in centro sulla colonna aperta è sempre a rischio."
          } }
        ]
      },
      {
        id: "s2-l6",
        title: "Il matto con due Torri",
        minutes: 8,
        content: [
          { type: "p", text: "Con due Torri (o Donna e Torre) il matto è il più semplice di tutti e non serve nemmeno il Re: le Torri avanzano a turno, come i pioli di una scala, spingendo il Re avversario verso il bordo." },
          { type: "list", items: [
            "Una Torre taglia il Re su una traversa, l'altra dà scacco sulla traversa successiva.",
            "Le Torri avanzano alternandosi, una fila alla volta.",
            "Se il Re avversario si avvicina a una Torre, spostala sull'altro lato della scacchiera, sulla stessa fila."
          ] },
          { type: "line", fen: "8/8/8/4k3/8/8/R7/1R4K1 w - - 0 1", moves: "Ra5+ Kd6 Rb6+ Kc7 Rh6 Kd7 Ra7+ Ke8 Rh8#", caption: "Matto a scala: quando il Re nero minaccia la Torre in b6, la Torre si sposta lontano sulla stessa traversa e il lavoro riprende." },
          { type: "exercise", exercise: {
            fen: "4k3/R7/8/8/8/8/8/1R4K1 w - - 0 1",
            prompt: "Matto in una con le due Torri.",
            solution: ["b1b8"],
            hint: "La Torre a7 toglie già tutta la settima traversa.",
            explanation: "Tb8#: la Torre a7 controlla la settima traversa, la Torre b8 dà scacco sull'ottava. Il Re non ha scampo."
          } },
          { type: "drill", fen: "8/8/3k4/8/8/8/8/R5RK w - - 0 1", goal: "win", caption: "Matto a scala con due Torri: spingi il Re nero sul bordo alternando le Torri." },
          { type: "drill", fen: "8/8/4k3/8/4K3/8/4P3/8 w - - 0 1", goal: "win", caption: "Anticipazione dello stadio successivo: Re e pedone contro Re. Il tuo Re è davanti al pedone, quindi si vince. Porta il pedone a promozione." }
        ]
      }
    ]
  }
  ,
  {
    id: "s3",
    title: "La tattica di base",
    eloFrom: 700,
    eloTo: 1000,
    summary: "Tra 700 e 1000 le partite si vincono con la tattica. In questo stadio impari i motivi fondamentali (forchetta, inchiodatura, infilata, attacco doppio, matto del corridoio) finché diventano automatici, e un metodo semplice per scegliere la mossa quando non c'è nessuna combinazione.",
    goals: [
      "Riconoscere a colpo d'occhio forchette, inchiodature, infilate e attacchi doppi",
      "Individuare i pezzi indifesi (tuoi e dell'avversario) a ogni mossa",
      "Sfruttare e prevenire il matto del corridoio",
      "Scambiare quando sei in vantaggio di materiale e convertire un pezzo in più",
      "Avere un piano semplice quando non ci sono tattiche: migliorare il pezzo peggiore"
    ],
    habits: [
      "20 puzzle al giorno sotto i 1000: velocità e ripetizione costruiscono l'archivio dei motivi",
      "Una volta a settimana, una sessione lenta: 5 puzzle più difficili, risolti per intero prima di muovere",
      "Gioca a cadenza 15+10 e, dopo ogni partita, cerca con il motore solo le tattiche che hai mancato",
      "Annota su un quaderno ogni motivo tattico che ti è costato una partita",
      "Prima di ogni mossa: \"Quali pezzi sono indifesi? Dove sono i Re?\""
    ],
    recommendedBotElo: 900,
    lessons: [
      {
        id: "s3-l1",
        title: "La forchetta",
        minutes: 12,
        content: [
          { type: "p", text: "La **forchetta** è un attacco contemporaneo a due (o più) pezzi avversari con un solo pezzo. L'avversario può salvarne uno solo. Tutti i pezzi possono fare forchette, ma il re delle forchette è il Cavallo: salta, attacca in otto direzioni e non può essere bloccato." },
          { type: "board", fen: "r1q3k1/5ppp/8/3N4/8/8/5PPP/3R2K1 w - - 0 1", caption: "Il Cavallo in e7 darebbe scacco al Re g8 e attaccherebbe la Donna c8 nello stesso momento.", arrows: ["d5e7", "e7g8", "e7c8"] },
          { type: "tip", text: "Il bersaglio ideale della forchetta è il Re, perché lo scacco obbliga l'avversario a rispondere e non gli lascia il tempo di salvare l'altro pezzo. Cerca sempre case da cui il tuo Cavallo attacchi il Re e un pezzo di valore." },
          { type: "exercise", exercise: {
            fen: "r1q3k1/5ppp/8/3N4/8/8/5PPP/3R2K1 w - - 0 1",
            prompt: "Il Nero ha una Donna in più, ma il tuo Cavallo può ristabilire l'equilibrio. Come?",
            solution: ["d5e7", "g8h8", "e7c8"],
            hint: "Cerca una casa da cui il Cavallo dia scacco e attacchi la Donna.",
            explanation: "1.Ce7+ Rh8 2.Cxc8: forchetta di Re e Donna. Il Bianco recupera la Donna e la partita torna in equilibrio."
          } },
          { type: "exercise", exercise: {
            fen: "r3k3/pp3ppp/8/1N6/8/8/PP3PPP/6K1 w - - 0 1",
            prompt: "Vinci la Torre con una forchetta.",
            solution: ["b5c7", "e8d8", "c7a8"],
            hint: "Il Cavallo in c7 attaccherebbe e8 e a8.",
            explanation: "1.Cc7+ Rd8 2.Cxa8: il Cavallo dà scacco e prende la Torre. Il Re nero arriverà forse a catturare il Cavallo in a8, ma il Bianco ha comunque guadagnato la qualità."
          } },
          { type: "exercise", exercise: {
            fen: "r4rk1/pp3ppp/2n1b3/8/3PP3/2N5/PP3PPP/R4RK1 w - - 0 1",
            prompt: "Anche il pedone sa fare la forchetta. Trova la mossa che vince un pezzo.",
            solution: ["d4d5"],
            hint: "Un pedone che avanza attacca due case in diagonale.",
            explanation: "d5! attacca il Cavallo c6 e l'Alfiere e6. Il pedone è difeso da e4 e dal Cavallo c3: il Nero salverà un pezzo, ma perderà l'altro."
          } },
          { type: "exercise", exercise: {
            fen: "3r3k/6pp/8/6N1/8/8/6PP/6K1 w - - 0 1",
            prompt: "Forchetta di Cavallo: vinci la Torre.",
            solution: ["g5f7", "h8g8", "f7d8"],
            hint: "Cerca uno scacco del Cavallo che attacchi anche d8.",
            explanation: "1.Cf7+ Rg8 2.Cxd8: il Cavallo dà scacco al Re h8 e attacca la Torre d8 nello stesso momento."
          } },
          { type: "exercise", exercise: {
            fen: "2r3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1",
            prompt: "Il Cavallo può dare scacco e attaccare la Torre nello stesso momento.",
            solution: ["d5e7"],
            hint: "Cerca la casa da cui il Cavallo attacca sia g8 sia c8.",
            explanation: "1.Ce7+! e dopo la mossa del Re 2.Cxc8. Il Cavallo in e7 attacca contemporaneamente g8, c8, c6, d5, f5 e g6."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/5ppp/8/8/3n4/8/5PPP/2Q3K1 b - - 0 1",
            prompt: "Tocca al Nero: forchetta di Cavallo.",
            solution: ["d4e2"],
            hint: "Re in g1 e Donna in c1: c'è una casa che li attacca entrambi.",
            explanation: "1...Ce2+! e dopo la mossa del Re 2...Cxc1. Re e Donna sulla stessa traversa a distanza di Cavallo sono un bersaglio classico."
          } },
          { type: "exercise", exercise: {
            fen: "4q1k1/5p1p/8/8/4N3/8/5PPP/6K1 w - - 0 1",
            prompt: "Il Re nero ha perso il pedone g7. Trova la forchetta.",
            solution: ["e4f6"],
            hint: "Il Cavallo può dare scacco da una casa che non è controllata da pedoni.",
            explanation: "1.Cf6+! e dopo la mossa del Re 2.Cxe8. Senza il pedone g7, la casa f6 è indifesa e il Cavallo forca Re e Donna."
          } }
        ]
      },
      {
        id: "s3-l2",
        title: "L'inchiodatura",
        minutes: 12,
        content: [
          { type: "p", text: "Un pezzo è **inchiodato** quando non può muoversi perché scoprirebbe un pezzo più importante che sta dietro di lui. Se dietro c'è il Re l'inchiodatura è **assoluta** (muoversi è illegale); se c'è un altro pezzo è **relativa** (muoversi è legale ma costa materiale)." },
          { type: "board", fen: "r1bqkbnr/ppp2ppp/2np4/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4", caption: "L'Alfiere b5 inchioda il Cavallo c6 al Re e8: il Cavallo non può muoversi.", arrows: ["b5e8"], highlights: ["c6"] },
          { type: "h", text: "Come si sfrutta un'inchiodatura" },
          { type: "list", items: [
            "**Attacca il pezzo inchiodato**, preferibilmente con un pedone: non può scappare.",
            "**Aumenta la pressione**: aggiungi attaccanti finché i difensori non bastano più.",
            "Ricorda che un pezzo inchiodato **non difende** davvero le case che sembra controllare."
          ] },
          { type: "exercise", exercise: {
            fen: "6k1/6pp/8/3q4/8/1P6/P3BPPP/6K1 w - - 0 1",
            prompt: "La Donna nera e il Re sono sulla stessa diagonale. Approfittane.",
            solution: ["e2c4"],
            hint: "Metti un pezzo difeso sulla diagonale d5-g8.",
            explanation: "Ac4! inchioda la Donna al Re. Il Nero può solo catturare 1...Dxc4 2.bxc4, cedendo la Donna per un Alfiere."
          } },
          { type: "exercise", exercise: {
            fen: "4k3/5ppp/3p4/4n3/8/8/5PPP/4R1K1 w - - 0 1",
            prompt: "Il Cavallo e5 è inchiodato al Re dalla Torre. Come lo vinci?",
            solution: ["f2f4"],
            hint: "Attacca il pezzo inchiodato con il pezzo meno prezioso che hai.",
            explanation: "f4! Il Cavallo non può muoversi (lascerebbe il Re sotto scacco) e il pedone lo cattura alla mossa successiva. Il Nero recupera al massimo un pedone."
          } },
          { type: "exercise", exercise: {
            fen: "r3k2r/ppp1qppp/8/8/8/1BN2N2/PPPB1PPP/5RK1 w - - 0 1",
            prompt: "Inchiodatura sulla colonna: vinci materiale.",
            solution: ["f1e1"],
            hint: "Donna e Re neri sono sulla colonna e.",
            explanation: "Te1! inchioda la Donna e7 al Re e8. La Torre è difesa dall'Alfiere d2: il Nero perde la Donna per una Torre."
          } },
          { type: "exercise", exercise: {
            fen: "4k3/3q4/8/8/P7/8/5PPP/5BK1 w - - 0 1",
            prompt: "Donna e Re neri sono sulla stessa diagonale. Approfittane.",
            solution: ["f1b5"],
            hint: "Un'inchiodatura assoluta: la Donna non può spostarsi.",
            explanation: "1.Ab5! La Donna d7 è inchiodata al Re e8 e non può lasciare la diagonale: il Nero perde la Donna per l'Alfiere (il pedone a4 protegge b5)."
          } },
          { type: "exercise", exercise: {
            fen: "5bk1/5ppp/8/p7/8/8/3Q4/4K3 b - - 0 1",
            prompt: "Tocca al Nero: Donna e Re bianchi sono sulla stessa diagonale.",
            solution: ["f8b4"],
            hint: "Inchioda la Donna al Re.",
            explanation: "1...Ab4! La Donna d2 è inchiodata al Re e1 e il Nero la vince per l'Alfiere (il pedone a5 protegge b4)."
          } }
        ]
      },
      {
        id: "s3-l3",
        title: "L'infilata",
        minutes: 10,
        content: [
          { type: "p", text: "L'**infilata** è un'inchiodatura al contrario: il pezzo più prezioso sta davanti. Quando si sposta, il pezzo che sta dietro resta esposto e viene catturato. L'infilata più comune è lo scacco al Re con un pezzo indifeso alle sue spalle." },
          { type: "board", fen: "8/8/3k3r/8/8/8/5PPP/R5K1 w - - 0 1", caption: "Ta6+ dà scacco lungo la sesta traversa: il Re deve spostarsi e la Torre h6 cade.", arrows: ["a1a6", "a6h6"] },
          { type: "exercise", exercise: {
            fen: "8/8/3k3r/8/8/8/5PPP/R5K1 w - - 0 1",
            prompt: "Vinci la Torre nera.",
            solution: ["a1a6", "d6d7", "a6h6"],
            hint: "Re e Torre neri sono sulla stessa traversa.",
            explanation: "1.Ta6+ Rd7 2.Txh6: lo scacco costringe il Re a togliersi dalla traversa e la Torre alle sue spalle è indifesa."
          } },
          { type: "exercise", exercise: {
            fen: "4k2q/3pp1p1/8/8/8/8/5PPP/Q5K1 w - - 0 1",
            prompt: "Re e Donna neri sono sull'ottava traversa. Trova l'infilata.",
            solution: ["a1a8", "e8f7", "a8h8"],
            hint: "La colonna a è libera fino all'ottava traversa.",
            explanation: "1.Da8+ Rf7 2.Dxh8: scacco sull'ottava traversa, il Re si sposta e la Donna h8 viene catturata."
          } },
          { type: "exercise", exercise: {
            fen: "r7/8/8/3k4/8/6P1/5P1P/5BK1 w - - 0 1",
            prompt: "Anche l'Alfiere può fare l'infilata. Vinci la Torre.",
            solution: ["f1g2", "d5d4", "g2a8"],
            hint: "Re in d5 e Torre in a8 sono sulla grande diagonale chiara.",
            explanation: "1.Ag2+ Rd4 2.Axa8: l'Alfiere dà scacco lungo la diagonale h1-a8 e cattura la Torre che sta dietro al Re."
          } },
          { type: "exercise", exercise: {
            fen: "6q1/8/4k3/8/8/8/4B1PP/7K w - - 0 1",
            prompt: "Re e Donna neri sono sulla stessa diagonale. Trova l'infilata.",
            solution: ["e2c4", "e6f5", "c4g8"],
            hint: "Dai scacco lungo la diagonale c4-g8.",
            explanation: "1.Ac4+! Il Re deve lasciare la diagonale e 2.Axg8 cattura la Donna che stava dietro di lui."
          } },
          { type: "exercise", exercise: {
            fen: "8/5ppp/8/4k2r/8/8/5PPP/R5K1 w - - 0 1",
            prompt: "Re e Torre neri sono sulla quinta traversa. Trova l'infilata.",
            solution: ["a1a5"],
            hint: "Uno scacco lungo la traversa costringe il Re a scoprire la Torre.",
            explanation: "1.Ta5+! Il Re deve spostarsi e 2.Txh5 vince la Torre. L'infilata è l'inchiodatura al contrario: il pezzo più prezioso sta davanti."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/2b2ppp/8/8/8/2K5/6PP/Q7 b - - 0 1",
            prompt: "Tocca al Nero: Re e Donna bianchi sono sulla grande diagonale.",
            solution: ["c7e5"],
            hint: "Uno scacco d'Alfiere lungo la diagonale a1-h8.",
            explanation: "1...Ae5+! Il Re bianco deve lasciare la diagonale e 2...Axa1 cattura la Donna."
          } },
          { type: "exercise", exercise: {
            fen: "r5k1/5ppp/8/8/4K2R/8/5PPP/8 b - - 0 1",
            prompt: "Tocca al Nero: Re e Torre bianchi sono sulla quarta traversa.",
            solution: ["a8a4"],
            hint: "Uno scacco orizzontale.",
            explanation: "1...Ta4+! Il Re bianco deve spostarsi e 2...Txh4 vince la Torre."
          } },
          { type: "exercise", exercise: {
            fen: "q5k1/5ppp/8/8/8/8/3PP1P1/4K2Q b - - 0 1",
            prompt: "Tocca al Nero: Re e Donna bianchi sono sulla prima traversa.",
            solution: ["a8a1"],
            hint: "Scacco lungo la colonna a e poi lungo la traversa.",
            explanation: "1...Da1+! Il Re bianco deve lasciare la prima traversa (2.Rf2) e 2...Dxh1 cattura la Donna."
          } }
        ]
      },
      {
        id: "s3-l4",
        title: "L'attacco doppio e i pezzi indifesi",
        minutes: 10,
        content: [
          { type: "p", text: "Un vecchio detto inglese recita: \"Loose pieces drop off\", i pezzi indifesi cadono. Quasi ogni combinazione sfrutta un pezzo non protetto. La Donna, che si muove in otto direzioni, è l'arma perfetta per l'attacco doppio: scacco al Re e attacco a un pezzo sciolto." },
          { type: "list", items: [
            "A ogni mossa fai l'inventario: quali pezzi miei e dell'avversario sono indifesi?",
            "Un pezzo indifeso sulla stessa linea del Re avversario è un invito a nozze.",
            "Proteggere i propri pezzi a vicenda (catena di difese) rende la posizione solida."
          ] },
          { type: "exercise", exercise: {
            fen: "4k3/pp3ppp/8/b7/4P3/8/PP3PPP/3Q2K1 w - - 0 1",
            prompt: "L'Alfiere nero in a5 è indifeso. Vincilo.",
            solution: ["d1a4", "e8f8", "a4a5"],
            hint: "Uno scacco della Donna che attacchi anche a5.",
            explanation: "1.Da4+! Rf8 2.Dxa5: la Donna dà scacco sulla diagonale a4-e8 e attacca l'Alfiere. Il Nero non può salvare entrambi."
          } },
          { type: "exercise", exercise: {
            fen: "3q2k1/pp3ppp/8/4p3/B7/8/PP3PPP/4K3 b - - 0 1",
            prompt: "Ora tocca al Nero: l'Alfiere bianco in a4 è indifeso.",
            solution: ["d8a5", "e1e2", "a5a4"],
            hint: "Cerca uno scacco che attacchi anche a4.",
            explanation: "1...Da5+ 2.Re2 Dxa4: stessa idea con i colori invertiti. Un pezzo sciolto e il Re su una diagonale aperta sono il bersaglio dell'attacco doppio."
          } },
          { type: "exercise", exercise: {
            fen: "4k3/pp4pp/8/8/8/8/bPP2PPP/2K5 w - - 0 1",
            prompt: "L'Alfiere nero ha appena mangiato un pedone in a2. Intrappolalo!",
            solution: ["b2b3"],
            hint: "Togli all'Alfiere l'unica via di fuga.",
            explanation: "1.b3! L'Alfiere non ha più case: b1 è controllata dal Re e b3 dal pedone c2. Se 1...Axb3 2.cxb3, altrimenti 2.Rb2 e l'Alfiere cade. Un pezzo indifeso e senza case di fuga è un pezzo perso."
          } }
        ]
      },
      {
        id: "s3-l5",
        title: "Il matto del corridoio",
        minutes: 10,
        content: [
          { type: "p", text: "Il **matto del corridoio** (o della prima/ottava traversa) colpisce il Re arroccato quando i pedoni davanti a lui non si sono mossi: una Torre o la Donna sull'ultima traversa ed è finita. A questo livello è uno dei motivi più frequenti in assoluto." },
          { type: "board", fen: "2r3k1/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1", caption: "Le Torri bianche raddoppiate sulla colonna e contro una sola Torre nera che difende l'ottava traversa.", arrows: ["e2e8"] },
          { type: "exercise", exercise: {
            fen: "2r3k1/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1",
            prompt: "Matto in due mosse.",
            solution: ["e2e8", "c8e8", "e1e8"],
            hint: "La Torre nera è l'unico difensore dell'ottava traversa: eliminala.",
            explanation: "1.Te8+ Txe8 2.Txe8#. Due attaccanti contro un difensore: il secondo arriva sull'ottava traversa e dà matto."
          } },
          { type: "exercise", exercise: {
            fen: "r2q2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1",
            prompt: "Matto in due: non aver paura di sacrificare la Donna.",
            solution: ["d2d8", "a8d8", "d1d8"],
            hint: "Se la Torre a8 cattura in d8, chi difende l'ottava traversa?",
            explanation: "1.Dxd8+! Txd8 2.Txd8#. La Torre nera viene attirata in d8 e la Torre bianca dà matto. Il Re è chiuso dai propri pedoni."
          } },
          { type: "exercise", exercise: {
            fen: "4r1k1/4rppp/8/8/8/8/5PPP/2R3K1 b - - 0 1",
            prompt: "Tocca al Nero. Matto in due.",
            solution: ["e7e1", "c1e1", "e8e1"],
            hint: "Anche il Re bianco non ha \"finestra\".",
            explanation: "1...Te1+ 2.Txe1 Txe1#. Per evitare questi matti, al momento giusto si crea una casa di fuga per il Re con h3 (o ...h6)."
          } },
          { type: "tip", text: "Prevenzione: quando le Torri iniziano a scambiarsi e i pezzi pesanti si avvicinano, spendi un tempo per h3 (...h6). Questa \"finestra\" ti salva da molte sconfitte." },
          { type: "exercise", exercise: {
            fen: "3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1",
            prompt: "Tocca al Nero: matto in una.",
            solution: ["d8d1"],
            hint: "Il Re bianco non ha la \"finestra\".",
            explanation: "Td1#: il matto del corridoio colpisce anche il Bianco. Una sola mossa di pedone (h3 o g3) lo avrebbe evitato."
          } }
        ]
      },
      {
        id: "s3-l6",
        title: "Quando non c'è tattica: un piano semplice",
        minutes: 10,
        content: [
          { type: "p", text: "Molte posizioni non contengono combinazioni. In quei momenti i giocatori deboli muovono a caso, quelli più forti seguono un metodo semplice." },
          { type: "list", items: [
            "**Sicurezza prima di tutto**: controlla scacchi, catture e minacce dell'avversario.",
            "**Trova il tuo pezzo peggiore** e chiediti dove starebbe meglio. Migliorarlo è quasi sempre una buona mossa.",
            "**Occupa le colonne aperte** con le Torri.",
            "**Con un vantaggio di materiale, scambia i pezzi** e avvicinati al finale.",
            "**Attacca dove sei più forte**: nel settore dove hai più pezzi e più spazio."
          ] },
          { type: "line", fen: "r4rk1/pp3ppp/2n1b3/8/3PP3/2N5/PP3PPP/R4RK1 w - - 0 1", moves: "d5 Ne5 dxe6 fxe6 Rad1 Rad8 Rxd8 Rxd8 Rd1", caption: "Dopo aver vinto un pezzo, il Bianco occupa la colonna aperta e scambia le Torri: con meno pezzi in campo il pezzo in più pesa sempre di più." },
          { type: "warn", text: "Il vantaggio di materiale non si converte da solo. Il pericolo maggiore, dopo aver vinto un pezzo, è rilassarsi e lasciarne in presa un altro. Continua la routine fino all'ultima mossa." },
          { type: "drill", fen: "6k1/5pp1/7p/8/8/8/5PPP/3R2K1 w - - 0 1", goal: "win", caption: "Hai una Torre in più. Porta a casa la vittoria: attiva il Re, crea un pedone passato o caccia il Re avversario." }
        ]
      }
    ]
  }
  ,
  {
    id: "s4",
    title: "Tattica avanzata e finali di pedoni",
    eloFrom: 1000,
    eloTo: 1300,
    summary: "Superati i motivi di base, impari le combinazioni che spaccano davvero le partite: scacco di scoperta e scacco doppio, deviazione, adescamento, eliminazione del difensore e mossa intermedia. In parallelo entri nel mondo dei finali di pedoni, dove regola del quadrato e opposizione decidono tutto.",
    goals: [
      "Usare scacchi di scoperta e scacchi doppi, e riconoscere quando l'avversario li prepara",
      "Combinare deviazione, adescamento ed eliminazione del difensore in sequenze di 2-3 mosse",
      "Considerare sempre la mossa intermedia prima di ricatturare automaticamente",
      "Conoscere i matti tipici: Anastasia, arabo, Boden, affogato",
      "Applicare regola del quadrato e opposizione nei finali di Re e pedone"
    ],
    habits: [
      "15 puzzle al giorno tra 1100 e 1400, più 3 puzzle \"difficili\" calcolati fino in fondo senza muovere i pezzi",
      "Prima di ogni ricattura chiediti: \"C'è uno scacco o una minaccia più forte?\"",
      "Due volte a settimana, 20 minuti di finali di pedoni contro il motore",
      "Gioca almeno 3 partite a settimana a 30 minuti o più e commentale per iscritto",
      "Ogni domenica, ripassa i motivi tattici che hai sbagliato durante la settimana"
    ],
    recommendedBotElo: 1200,
    lessons: [
      {
        id: "s4-l1",
        title: "Scacco di scoperta e scacco doppio",
        minutes: 12,
        content: [
          { type: "p", text: "Nell'**attacco di scoperta** un pezzo si sposta e libera la linea di un altro pezzo (Torre, Alfiere o Donna) che sta dietro. Se il pezzo che si scopre dà scacco si parla di **scacco di scoperta**: il pezzo che si muove è libero di fare quello che vuole, perché l'avversario deve prima occuparsi del Re." },
          { type: "p", text: "Se anche il pezzo che si muove dà scacco, è uno **scacco doppio**: l'unica difesa è muovere il Re, perché non si possono catturare o bloccare due pezzi contemporaneamente." },
          { type: "board", fen: "4k3/qp3ppp/8/4N3/8/8/PP3PPP/4R1K1 w - - 0 1", caption: "Il Cavallo e5 copre la Torre e1. Dove deve andare per fare il massimo danno?", arrows: ["e1e8"], highlights: ["e5"] },
          { type: "exercise", exercise: {
            fen: "4k3/qp3ppp/8/4N3/8/8/PP3PPP/4R1K1 w - - 0 1",
            prompt: "Vinci la Donna con uno scacco di scoperta.",
            solution: ["e5c6", "e8d7", "c6a7"],
            hint: "Il Cavallo deve liberare la colonna e e, nello stesso tempo, attaccare la Donna.",
            explanation: "1.Cc6+! scopre lo scacco della Torre e il Cavallo attacca la Donna a7. Il Nero deve parare lo scacco e 2.Cxa7 vince la Donna. Nota che bxc6 non è possibile: il Nero è sotto scacco."
          } },
          { type: "line", moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Kc7 Bd8#", caption: "Réti - Tartakower, Vienna 1910: la Donna si sacrifica in d8 e lo scacco doppio di Alfiere e Torre chiude la partita." },
          { type: "exercise", exercise: {
            fen: "rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 9",
            prompt: "Réti - Tartakower, 1910. Il Bianco ha il Re e la Torre sulla colonna d. Matto in tre!",
            solution: ["d3d8", "e8d8", "d2g5", "d8c7", "g5d8"],
            hint: "Attira il Re nero sulla colonna d, poi sfrutta lo scacco doppio.",
            explanation: "1.Dd8+!! Rxd8 2.Ag5++ (scacco doppio di Alfiere e Torre: il Re deve muoversi) Rc7 3.Ad8#. Se 2...Re8 3.Td8#."
          } },
          { type: "exercise", exercise: {
            fen: "r2q1rk1/ppp2ppp/8/8/8/3B4/PPP1QPPP/3R2K1 w - - 0 1",
            prompt: "L'Alfiere d3 nasconde la Torre d1, che guarda la Donna nera. Come sfruttarlo al meglio?",
            solution: ["d3h7", "g8h7", "d1d8"],
            hint: "Sposta l'Alfiere con scacco: il Nero non avrà tempo di salvare la Donna.",
            explanation: "1.Axh7+! Rxh7 2.Txd8: l'attacco di scoperta della Torre sulla Donna funziona perché l'Alfiere si muove con scacco. Il Bianco vince la Donna per Torre e Alfiere."
          } },
          { type: "exercise", exercise: {
            fen: "4k3/8/8/8/4N3/8/q7/4R1K1 w - - 0 1",
            prompt: "La Torre e1 è dietro al Cavallo, sulla colonna del Re nero. Vinci la Donna.",
            solution: ["e4c3"],
            hint: "Il Cavallo si sposta con scacco di scoperta: scegli la casa da cui attacca la Donna.",
            explanation: "1.Cc3+! Scacco di scoperta della Torre e attacco alla Donna a2. Se 1...De6 2.Txe6+; altrimenti 2.Cxa2."
          } },
          { type: "exercise", exercise: {
            fen: "4r1k1/pp3ppp/8/8/4n3/8/QP3PPP/4K3 b - - 0 1",
            prompt: "Tocca al Nero: la Torre e8 è dietro al Cavallo, sulla colonna del Re bianco.",
            solution: ["e4c3"],
            hint: "Scacco di scoperta e, nello stesso momento, attacco alla Donna.",
            explanation: "1...Cc3+! La Torre dà scacco di scoperta e il Cavallo attacca la Donna a2: dopo la mossa del Re, 2...Cxa2."
          } },
          { type: "exercise", exercise: {
            fen: "4r1k1/5ppp/8/4n3/8/8/5PPP/4Q1K1 b - - 0 1",
            prompt: "Tocca al Nero: la Torre e8 e la Donna e1 sono sulla stessa colonna, separate dal tuo Cavallo.",
            solution: ["e5f3"],
            hint: "La mossa di scoperta deve essere con scacco, altrimenti la Donna bianca cattura per prima.",
            explanation: "1...Cf3+! 2.gxf3 Txe1+ e il Nero vince la Donna. Attenzione a 1...Cd3??: 2.Dxe8# perché il Re nero non ha la finestra."
          } }
        ]
      },
      {
        id: "s4-l2",
        title: "Deviazione e adescamento",
        minutes: 12,
        content: [
          { type: "p", text: "La **deviazione** allontana un pezzo avversario da un compito importante (difendere una casa, bloccare un pedone, proteggere il Re). L'**adescamento** fa il contrario: attira un pezzo, spesso il Re, su una casa dove sarà vittima di una tattica." },
          { type: "list", items: [
            "Chiediti: quale pezzo avversario svolge un compito vitale? Posso costringerlo a muoversi?",
            "Chiediti: se il Re (o la Donna) fosse su quella casa, avrei una forchetta, un'infilata o un matto?",
            "I sacrifici di deviazione e adescamento sono quasi sempre con scacco o con una cattura: forzano la risposta."
          ] },
          { type: "exercise", exercise: {
            fen: "3r2k1/3P1ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
            prompt: "La Torre d8 blocca il pedone. Matto in due.",
            solution: ["e1e8", "d8e8", "d7e8q"],
            hint: "Costringi la Torre nera a lasciare la casa d8.",
            explanation: "1.Te8+! Txe8 2.dxe8=D#. La Torre viene deviata dal suo compito di bloccare il pedone, che promuove con matto."
          } },
          { type: "exercise", exercise: {
            fen: "4r1k1/5ppp/8/8/8/8/3p1PPP/3R2K1 b - - 0 1",
            prompt: "Tocca al Nero. Matto in due.",
            solution: ["e8e1", "d1e1", "d2e1q"],
            hint: "Stessa idea della deviazione: la Torre d1 ha due compiti.",
            explanation: "1...Te1+! 2.Txe1 dxe1=D#. La Torre bianca deve fermare il pedone e difendere la prima traversa: non può fare entrambe le cose."
          } },
          { type: "h", text: "Adescamento: il matto affogato di Philidor" },
          { type: "exercise", exercise: {
            fen: "4r2k/6pp/7N/8/2Q5/8/5PPP/6K1 w - - 0 1",
            prompt: "Matto in due: attira la Torre nera nella casa sbagliata.",
            solution: ["c4g8", "e8g8", "h6f7"],
            hint: "La casa g8 è difesa dal Cavallo h6.",
            explanation: "1.Dg8+!! Txg8 (il Re non può prendere: g8 è difesa dal Cavallo) 2.Cf7#. La Torre è stata adescata in g8 e il Re è soffocato dai suoi stessi pezzi."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/5ppp/8/2q5/8/7n/6PP/4R2K b - - 0 1",
            prompt: "Tocca al Nero: matto in due con l'adescamento.",
            solution: ["c5g1", "e1g1", "h3f2"],
            hint: "Attira la Torre in g1: poi il Re bianco sarà murato.",
            explanation: "1...Dg1+! 2.Txg1 Cf2#. La Torre catturando chiude l'ultima casa del Re: è il matto affogato."
          } }
        ]
      },
      {
        id: "s4-l3",
        title: "Eliminazione del difensore e mossa intermedia",
        minutes: 12,
        content: [
          { type: "p", text: "Se un pezzo avversario difende tutto, **eliminalo**: catturalo, anche al prezzo di materiale, e ciò che difendeva crollerà. Un pezzo che deve difendere due cose contemporaneamente è **sovraccarico**: attacca una delle due e l'altra resterà scoperta." },
          { type: "exercise", exercise: {
            fen: "3qr1k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1",
            prompt: "La Torre e8 è difesa solo dalla Donna. Matto in due.",
            solution: ["e2e8", "d8e8", "e1e8"],
            hint: "Due attaccanti contro un difensore sulla casa e8.",
            explanation: "1.Dxe8+! Dxe8 2.Txe8#. La Donna nera era l'unico difensore della Torre e dell'ottava traversa: eliminata lei, il matto del corridoio è inevitabile."
          } },
          { type: "h", text: "La mossa intermedia" },
          { type: "p", text: "La **mossa intermedia** (in tedesco Zwischenzug) è una mossa inattesa inserita in una sequenza che sembrava obbligata, tipicamente al posto di una ricattura. Di solito è uno scacco o una minaccia più grande, dopo la quale la ricattura arriva comunque, ma in condizioni migliori." },
          { type: "line", moves: "d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+", caption: "Trappola di Lasker nel Controgambetto Albin: invece di riprendere l'Alfiere, il Nero spinge il pedone e promuove a Cavallo con scacco." },
          { type: "exercise", exercise: {
            fen: "rnbqk1nr/ppp2ppp/8/4P3/1BP5/8/PP2KpPP/RN1Q1BNR b kq - 1 7",
            prompt: "Controgambetto Albin: il Nero ha un pedone in f2. Qual è la mossa più forte?",
            solution: ["f2g1n"],
            hint: "Promuovere a Donna permetterebbe Dxd8+. Ma esiste una promozione con scacco...",
            explanation: "7...fxg1=C+! promuove a Cavallo con scacco. Dopo 8.Re1 Dh4+ (oppure 8.Txg1 Ag4+ vincendo la Donna) il Nero ha un pezzo in più e un attacco micidiale. Promuovere a Donna avrebbe permesso 8.Dxd8+."
          } },
          { type: "exercise", exercise: {
            fen: "4r1k1/4qppp/8/8/8/8/5PPP/3QR1K1 b - - 0 1",
            prompt: "Tocca al Nero. La Torre e1 è difesa solo dalla Donna. Matto in due.",
            solution: ["e7e1", "d1e1", "e8e1"],
            hint: "Elimina il difensore della prima traversa.",
            explanation: "1...Dxe1+! 2.Dxe1 Txe1#. La Donna bianca era l'unico difensore della casa e1: eliminata, la prima traversa crolla."
          } }
        ]
      },
      {
        id: "s4-l4",
        title: "I matti tipici",
        minutes: 12,
        content: [
          { type: "p", text: "Riconoscere uno schema di matto ti permette di \"vedere\" combinazioni lunghe senza calcolarle mossa per mossa. Ecco i più frequenti, con il nome con cui li troverai nei libri." },
          { type: "list", items: [
            "**Matto di Anastasia**: Cavallo in e7 e Torre (o Donna) sulla colonna h contro il Re in h7/h8.",
            "**Matto arabo**: Torre e Cavallo contro il Re nell'angolo.",
            "**Matto di Boden**: due Alfieri su diagonali incrociate contro il Re arroccato lungo.",
            "**Matto affogato**: il Cavallo dà matto a un Re circondato dai propri pezzi."
          ] },
          { type: "exercise", exercise: {
            fen: "5r1k/4Nppp/8/7Q/8/4R3/5PPP/6K1 w - - 0 1",
            prompt: "Matto di Anastasia in due mosse.",
            solution: ["h5h7", "h8h7", "e3h3"],
            hint: "Apri la colonna h al prezzo della Donna.",
            explanation: "1.Dxh7+!! Rxh7 2.Th3#. Il Cavallo e7 toglie g6 e g8, il pedone g7 blocca il Re e la Torre dà matto sulla colonna h."
          } },
          { type: "exercise", exercise: {
            fen: "7k/R7/5N2/8/8/8/5PPP/6K1 w - - 0 1",
            prompt: "Matto arabo in una mossa.",
            solution: ["a7h7"],
            hint: "Il Cavallo f6 difende una casa chiave accanto al Re.",
            explanation: "Th7#: la Torre è protetta dal Cavallo, che controlla anche g8. Il Re nell'angolo non ha scampo."
          } },
          { type: "exercise", exercise: {
            fen: "2k1rb1r/ppp3pp/2n2q2/3B1b2/5P2/2P1BQ2/PP1N1P1P/2KR3R b - - 0 14",
            prompt: "Schulder - Boden, 1853. Il Nero ha il Re bianco arroccato lungo nel mirino. Matto in due.",
            solution: ["f6c3", "b2c3", "f8a3"],
            hint: "Gli Alfieri neri vorrebbero le diagonali a3-c1 e f5-b1. Apri la strada con un sacrificio.",
            explanation: "1...Dxc3+!! 2.bxc3 Aa3#: l'Alfiere f5 controlla b1 e d3, l'Alfiere a3 dà scacco e c2/d2 sono occupate. È il matto di Boden."
          } },
          { type: "exercise", exercise: {
            fen: "4r2k/6pp/8/6N1/2Q5/8/5PPP/6K1 w - - 0 1",
            prompt: "Il matto affogato completo: matto in quattro.",
            solution: ["g5f7", "h8g8", "f7h6", "g8h8", "c4g8", "e8g8", "h6f7"],
            hint: "Inizia con uno scacco di Cavallo, poi uno scacco doppio.",
            explanation: "1.Cf7+ Rg8 2.Ch6++ (scacco doppio di Cavallo e Donna) Rh8 3.Dg8+!! Txg8 4.Cf7#. Lo schema di Philidor: va ricordato a memoria."
          } },
          { type: "exercise", exercise: {
            fen: "r5rk/6pp/8/4N3/8/8/6PP/6K1 w - - 0 1",
            prompt: "Matto in una.",
            solution: ["e5f7"],
            hint: "Il Re nero è murato dai suoi pezzi.",
            explanation: "Cf7#: matto affogato. Torre g8 e pedoni g7 e h7 tolgono al Re ogni casa di fuga."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/6pp/8/8/4n3/8/6PP/R5RK b - - 0 1",
            prompt: "Tocca al Nero: matto in una con il Cavallo.",
            solution: ["e4f2"],
            hint: "Il Re bianco è chiuso dai suoi stessi pezzi.",
            explanation: "1...Cf2#: matto affogato. La Torre g1 e i pedoni g2 e h2 tolgono al Re ogni via di fuga."
          } },
          { type: "exercise", exercise: {
            fen: "7k/5K1p/8/8/8/6B1/8/8 w - - 0 1",
            prompt: "Matto in una con Re e Alfiere: il pedone nero aiuta il Bianco.",
            solution: ["g3e5"],
            hint: "Il pedone h7 toglie al Re nero la sua unica casa libera.",
            explanation: "1.Ae5#: l'Alfiere dà scacco sulla grande diagonale, il Re f7 controlla g7 e g8 e il pedone h7 blocca l'ultima casa. Da solo, Re e Alfiere non danno matto: serve l'aiuto di un pezzo avversario."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/R7/8/8/8/8/8/1R4K1 w - - 0 1",
            prompt: "Matto in una con due Torri.",
            solution: ["b1b8"],
            hint: "Una Torre controlla la settima traversa, l'altra dà scacco.",
            explanation: "1.Tb8#: è il matto \"a scala\" con due Torri. La Torre a7 toglie al Re tutta la settima traversa."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/5ppp/4r3/8/7q/8/4nPPP/5R1K b - - 0 1",
            prompt: "Tocca al Nero: il matto di Anastasia, a colori invertiti. Matto in due.",
            solution: ["h4h2", "h1h2", "e6h6"],
            hint: "Il Cavallo e2 toglie al Re le case g1 e g3.",
            explanation: "1...Dxh2+! 2.Rxh2 Th6#. Il Cavallo e2 e il pedone g2 chiudono il Re sulla colonna h."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/5ppp/8/8/8/5n2/r7/7K b - - 0 1",
            prompt: "Tocca al Nero: matto arabo in una.",
            solution: ["a2h2"],
            hint: "Il Cavallo protegge h2 e controlla g1.",
            explanation: "1...Th2#: la Torre è protetta dal Cavallo f3, che controlla anche g1."
          } },
          { type: "exercise", exercise: {
            fen: "7k/7p/8/8/8/8/8/2B3RK w - - 0 1",
            prompt: "Matto in una: la Torre controlla già la colonna g.",
            solution: ["c1b2"],
            hint: "Usa la grande diagonale.",
            explanation: "1.Ab2#: è il matto di Morphy. La Torre g1 toglie g7 e g8, il pedone h7 blocca il suo stesso Re."
          } },
          { type: "exercise", exercise: {
            fen: "5rk1/5p1p/6pQ/6N1/8/8/5PPP/6K1 w - - 0 1",
            prompt: "Matto in una.",
            solution: ["h6h7"],
            hint: "Donna e Cavallo lavorano insieme.",
            explanation: "1.Dxh7#: la Donna è protetta dal Cavallo g5 e la Torre f8 toglie al Re la casa di fuga."
          } },
          { type: "exercise", exercise: {
            fen: "6k1/5ppp/8/8/6n1/6Pq/5P1P/5RK1 b - - 0 1",
            prompt: "Tocca al Nero: matto in una.",
            solution: ["h3h2"],
            hint: "Donna e Cavallo, come nell'esercizio precedente.",
            explanation: "1...Dxh2#: la Donna è protetta dal Cavallo g4, e la Torre f1 toglie al Re la casa f1."
          } }
        ]
      },
      {
        id: "s4-l5",
        title: "Finali di pedoni: la regola del quadrato",
        minutes: 10,
        content: [
          { type: "p", text: "Re contro pedone passato: il Re riesce a fermarlo? Invece di contare le mosse, disegna mentalmente il **quadrato del pedone**: un quadrato che ha come lato la distanza tra il pedone e la casa di promozione. Se il Re può entrare nel quadrato (con la sua mossa), il pedone viene fermato." },
          { type: "board", fen: "8/8/8/P7/4k3/8/8/6K1 w - - 0 1", caption: "Il quadrato del pedone a5 è a5-d5-d8-a8. Se tocca al Nero, il Re entra con ...Rd5. Se tocca al Bianco, a6 rimpicciolisce il quadrato e il Re resta fuori.", highlights: ["a5", "d5", "d8", "a8"] },
          { type: "exercise", exercise: {
            fen: "8/8/8/P7/4k3/8/8/6K1 w - - 0 1",
            prompt: "Tocca al Bianco: vinci.",
            solution: ["a5a6"],
            hint: "Una sola mossa impedisce al Re nero di entrare nel quadrato.",
            explanation: "a6! Il nuovo quadrato è a6-c6-c8-a8 e il Re nero, da e4, non può entrarci: il pedone promuove. Qualsiasi mossa di Re permetterebbe ...Rd5 e il pedone sarebbe perso."
          } },
          { type: "h", text: "Lo studio di Réti" },
          { type: "p", text: "Il Re può inseguire due obiettivi con la stessa mossa: avvicinarsi al pedone avversario e, contemporaneamente, al proprio. È il segreto del famoso studio di Réti (1921), che sembra perso ma è patta." },
          { type: "exercise", exercise: {
            fen: "7K/8/k1P5/7p/8/8/8/8 w - - 0 1",
            prompt: "Studio di Réti: il Bianco muove e patta.",
            solution: ["h8g7"],
            hint: "Il Re deve marciare in diagonale: inseguire il pedone h5 e insieme sostenere il pedone c6.",
            explanation: "1.Rg7! h4 2.Rf6 Rb6 (2...h3 3.Re7 h2 4.c7 e il pedone bianco promuove a sua volta) 3.Re5! e il Re entra nel quadrato del pedone h o difende il pedone c6. Patta: in diagonale il Re percorre due strade al prezzo di una."
          } },
          { type: "drill", fen: "7K/8/k1P5/7p/8/8/8/8 w - - 0 1", goal: "draw", caption: "Gioca lo studio di Réti contro il motore e ottieni la patta." }
        ]
      },
      {
        id: "s4-l6",
        title: "Finali di pedoni: l'opposizione",
        minutes: 12,
        content: [
          { type: "p", text: "Due Re sono in **opposizione** quando stanno sulla stessa colonna (o traversa) con una casa in mezzo. Chi **non** deve muovere \"ha l'opposizione\": l'altro Re è costretto a cedere il passo. Nei finali di Re e pedone l'opposizione decide se si vince o si pareggia." },
          { type: "list", items: [
            "**Attaccante**: porta il Re davanti al pedone, non spingere il pedone troppo presto.",
            "**Case chiave**: se il Re dell'attaccante raggiunge una delle tre case due traverse davanti al pedone (es. d6, e6, f6 per un pedone in e4), la vittoria è garantita.",
            "**Difensore**: resta davanti al pedone e prendi l'opposizione ogni volta che il Re avversario si avvicina.",
            "Con il pedone di Torre (colonna a o h) il difensore pareggia quasi sempre se raggiunge l'angolo."
          ] },
          { type: "board", fen: "4k3/8/8/4K3/4P3/8/8/8 b - - 0 1", caption: "Il Nero muove: deve prendere l'opposizione a distanza con ...Re7! Gli altri tratti perdono.", highlights: ["e7", "e5"] },
          { type: "exercise", exercise: {
            fen: "4k3/8/8/4K3/4P3/8/8/8 b - - 0 1",
            prompt: "Il Nero muove e patta.",
            solution: ["e8e7"],
            hint: "Metti il Re di fronte al Re bianco con un numero dispari di case in mezzo.",
            explanation: "1...Re7! Opposizione: se 2.Rd5 Rd7 3.e5 Re7 4.e6 Re8! 5.Rd6 Rd8 6.e7+ Re8 7.Re6 stallo. Dopo 1...Rd7? 2.Rf6! oppure 1...Rf7? 2.Rd6! il Re bianco raggiunge le case chiave e vince."
          } },
          { type: "exercise", exercise: {
            fen: "8/8/4k3/8/4PK2/8/8/8 b - - 0 1",
            prompt: "Il Nero muove e patta.",
            solution: ["e6f6"],
            hint: "Il Re bianco vuole andare avanti in f5. Impediscilo.",
            explanation: "1...Rf6! prende l'opposizione e impedisce al Re bianco di avanzare. Dopo 2.e5+ Re6 3.Re4 Re7! (opposizione a distanza: con il pedone in quinta, il Re si ritira in linea retta) il Nero tiene. 1...Rd6? 2.Rf5! perde."
          } },
          { type: "drill", fen: "4k3/8/8/4K3/4P3/8/8/8 b - - 0 1", goal: "draw", caption: "Difendi con il Nero: opposizione e ritirata davanti al pedone fino allo stallo." },
          { type: "drill", fen: "8/8/3k4/8/8/3K4/3P4/8 w - - 0 1", goal: "win", caption: "Con il Bianco: porta il Re davanti al pedone, conquista l'opposizione (usa la mossa di pedone come tempo di riserva) e promuovi." }
        ]
      }
    ]
  }
  ,
  {
    id: "s5",
    title: "Strategia di base e finali di Torre",
    eloFrom: 1300,
    eloTo: 1600,
    summary: "La tattica ormai è un'arma che sai usare: ora serve capire cosa fare nelle posizioni tranquille. Impari a leggere la struttura pedonale, a sfruttare case deboli, avamposti e colonne aperte, a distinguere i pezzi buoni da quelli cattivi. In più, le due posizioni di Torre più importanti della storia: Lucena e Philidor. E costruisci un repertorio d'apertura che sia davvero tuo.",
    goals: [
      "Valutare una struttura pedonale: pedoni isolati, doppiati, arretrati, passati e catene",
      "Individuare case deboli e piazzare i pezzi sugli avamposti",
      "Conquistare colonne aperte e settima traversa con le Torri",
      "Vincere la posizione di Lucena e pareggiare quella di Philidor contro il motore",
      "Avere un repertorio d'apertura coerente, con idee e piani tipici, per Bianco e Nero"
    ],
    habits: [
      "Ogni giorno 10 puzzle tra 1400 e 1700 e una posizione strategica: scrivi un piano prima di guardare la soluzione",
      "Analizza ogni partita persa senza motore per 15 minuti, poi confronta le tue conclusioni con il motore",
      "Ripeti Lucena e Philidor contro il motore una volta a settimana, finché li giochi senza pensare",
      "Studia 2 partite commentate a settimana nelle aperture del tuo repertorio",
      "Gioca a cadenze lente (almeno 30+0): la strategia richiede tempo per pensare"
    ],
    recommendedBotElo: 1500,
    lessons: [
      {
        id: "s5-l1",
        title: "Le strutture pedonali",
        minutes: 14,
        content: [
          { type: "p", text: "Philidor diceva che i pedoni sono l'anima degli scacchi. I pezzi si spostano in un attimo, i pedoni no: per questo la struttura pedonale decide i piani di entrambi i giocatori per tutta la partita." },
          { type: "list", items: [
            "**Pedone isolato**: senza pedoni amici sulle colonne vicine. Non può essere difeso da altri pedoni e la casa davanti a lui è un ottimo avamposto per l'avversario.",
            "**Pedoni doppiati**: due pedoni sulla stessa colonna. Sono lenti e spesso deboli, ma aprono una colonna per le Torri.",
            "**Pedone arretrato**: rimasto indietro rispetto ai vicini e non più difendibile da pedoni. È un bersaglio su una colonna semiaperta.",
            "**Pedone passato**: nessun pedone avversario può fermarlo. Più avanza, più vale. \"I pedoni passati vanno spinti\" (Nimzowitsch).",
            "**Catena di pedoni**: pedoni in diagonale che si difendono a vicenda. Si attacca alla base."
          ] },
          { type: "board", fen: "r1bq1rk1/pp2bppp/2n2n2/3p4/3P4/2NB1N2/PP3PPP/R1BQ1RK1 w - - 0 10", caption: "Il pedone isolato d4: dà spazio e attività al Bianco, ma la casa d5 è un ottimo punto d'appoggio per il Nero.", highlights: ["d4", "d5"] },
          { type: "board", fen: "r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R b KQkq - 1 5", caption: "Catena di pedoni nella Francese (d4-e5). Il Nero attacca la base con ...c5 (e talvolta ...f6).", arrows: ["c5d4", "f7f6"] },
          { type: "h", text: "La maggioranza e lo sfondamento" },
          { type: "p", text: "Una maggioranza di pedoni su un lato può creare un pedone passato. A volte basta un sacrificio di pedone per farlo nascere: è lo **sfondamento**." },
          { type: "exercise", exercise: {
            fen: "8/ppp3k1/8/PPP5/8/8/8/7K w - - 0 1",
            prompt: "Tre pedoni contro tre, ma il Re nero è lontano. Crea un pedone passato e vinci.",
            solution: ["b5b6"],
            hint: "Sacrifica un pedone per scardinare la catena nera.",
            explanation: "1.b6! Se 1...axb6 2.c6! bxc6 3.a6 e il pedone a promuove; se 1...cxb6 2.a6! bxa6 3.c6. Qualsiasi altra mossa lascia al Re nero il tempo di tornare."
          } },
          { type: "exercise", exercise: {
            fen: "7k/8/8/8/ppp5/8/PPP3K1/8 b - - 0 1",
            prompt: "Lo stesso sfondamento, a colori invertiti. Tocca al Nero.",
            solution: ["b4b3"],
            hint: "Sacrifica il pedone centrale della catena.",
            explanation: "1...b3! Se 2.cxb3 a3! 3.bxa3 c3 e il pedone c promuove; se 2.axb3 c3! 3.bxc3 a3. Il Re bianco è troppo lontano."
          } }
        ]
      },
      {
        id: "s5-l2",
        title: "Case deboli, avamposti e pezzi buoni o cattivi",
        minutes: 12,
        content: [
          { type: "p", text: "Una **casa debole** è una casa che non può più essere difesa da un pedone. Se si trova nel campo avversario ed è protetta da un tuo pedone, diventa un **avamposto**: il posto ideale per un Cavallo, che da lì non può essere scacciato." },
          { type: "board", fen: "r2q1rk1/1b2bppp/p2p1n2/1p1Pp3/4P3/1N1B4/PPP1QPPP/R1B2RK1 w - - 0 1", caption: "Dopo ...b5, ...d6 ed ...e5 nessun pedone nero può più difendere c6, mentre il pedone d5 la protegge: è un avamposto perfetto per un Cavallo bianco (Cb3-a5-c6).", highlights: ["c6"] },
          { type: "h", text: "Alfiere buono e Alfiere cattivo" },
          { type: "p", text: "Un Alfiere è **cattivo** quando i suoi pedoni stanno sulle case del suo stesso colore: si chiude la strada da solo. È **buono** quando i pedoni sono sull'altro colore. Regola pratica: metti i pedoni sul colore opposto a quello del tuo Alfiere, e scambia volentieri il tuo Alfiere cattivo." },
          { type: "board", fen: "8/5k2/2b1p3/1pNpPp2/1P1P1P2/4K3/8/8 w - - 0 1", caption: "Cavallo buono contro Alfiere cattivo: i pedoni neri sono tutti su case chiare, come l'Alfiere. Il Cavallo in c5 è un mostro, l'Alfiere è un grosso pedone.", highlights: ["c5"] },
          { type: "tip", text: "Il Cavallo ama le posizioni chiuse e gli avamposti centrali; l'Alfiere preferisce le posizioni aperte con pedoni su entrambi i lati." },
          { type: "drill", fen: "8/5k2/2b1p3/1pNpPp2/1P1P1P2/4K3/8/8 w - - 0 1", goal: "win", caption: "Cavallo buono contro Alfiere cattivo. Usa il Re per attaccare i pedoni deboli (f5, e6) e vinci." }
        ]
      },
      {
        id: "s5-l3",
        title: "Colonne aperte e settima traversa",
        minutes: 10,
        content: [
          { type: "p", text: "Le Torri hanno bisogno di colonne aperte. Una Torre su una colonna aperta controlla tutta la scacchiera in verticale e prepara l'ingresso in **settima traversa**, dove attacca i pedoni non ancora mossi e chiude il Re avversario sull'ultima traversa." },
          { type: "list", items: [
            "Metti le Torri sulle colonne aperte o semiaperte (con un pedone avversario come bersaglio).",
            "Raddoppia le Torri sulla colonna per conquistarla.",
            "Una Torre in settima vale spesso un pedone; due Torri in settima (\"i maiali\") spesso valgono la partita.",
            "Se l'avversario contesta la colonna, valuta se scambiare o cedere: conta chi entrerà per primo."
          ] },
          { type: "board", fen: "r5k1/1RR3pp/8/8/8/8/r4PPP/6K1 w - - 0 1", caption: "Due Torri in settima: Txg7+ e il Re nero viene braccato. Le Torri in settima traversa minacciano matto e pedoni allo stesso tempo.", arrows: ["c7g7", "b7f7"] },
          { type: "line", fen: "r5k1/1RR3pp/8/8/8/8/r4PPP/6K1 w - - 0 1", moves: "Rxg7+ Kf8 Rbf7+ Ke8 Rxh7", caption: "I maiali in settima: le due Torri divorano i pedoni con scacco e creano un pedone passato." },
          { type: "exercise", exercise: {
            fen: "4kr2/6R1/1Pp4p/2PbP3/7P/6K1/1P1r1P2/4R3 b - - 2 36",
            prompt: "Tocca al Nero. Una Torre è già in seconda traversa: trova come raddoppiare.",
            solution: ["f8f2"],
            hint: "Il pedone f2 cade con tempo, e il Re bianco resta esposto.",
            explanation: "36...Tfxf2! Le due Torri in seconda traversa minacciano ...Tf3+ e ...Tg2+. Per esempio 37.e6 Tf3+ 38.Rg4 Tg2+ 39.Rh5 Txg7 e il Nero vince la Torre. Torri raddoppiate sulla settima (o seconda) traversa sono una forza devastante."
          } }
        ]
      },
      {
        id: "s5-l4",
        title: "La posizione di Lucena",
        minutes: 12,
        content: [
          { type: "p", text: "La Lucena è la posizione vincente fondamentale dei finali di Torre: pedone in settima, Re davanti al pedone, Re avversario tagliato di almeno una colonna. Il problema è che il Re non riesce a uscire da davanti al pedone senza subire scacchi infiniti. La soluzione si chiama **costruire il ponte**." },
          { type: "list", items: [
            "Prima di tutto taglia il Re avversario con uno scacco sulla colonna (Td1+).",
            "Porta la Torre in **quarta traversa** (Td4): sarà il ponte.",
            "Esci con il Re verso il lato della Torre avversaria, avvicinandoti alla Torre nera.",
            "Quando arriva lo scacco giusto, interponi la Torre (Tb4): niente più scacchi, il pedone promuove."
          ] },
          { type: "line", fen: "1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1", moves: "Rd1+ Ke7 Rd4 Ra1 Kc7 Rc1+ Kb6 Rb1+ Kc6 Rc1+ Kb5 Rb1+ Rb4", caption: "Costruire il ponte: la Torre in d4 ripara il Re dagli scacchi e il pedone b7 promuove." },
          { type: "h", text: "Un trucco da conoscere: l'infilata con il pedone in settima" },
          { type: "exercise", exercise: {
            fen: "R7/P4k2/8/8/8/8/r7/6K1 w - - 0 1",
            prompt: "La Torre bianca è bloccata davanti al pedone. Il Re nero ha sbagliato casa: vinci!",
            solution: ["a8h8"],
            hint: "Libera la casa a8 per il pedone: se la Torre nera cattura in a7, prepara un'infilata.",
            explanation: "1.Th8! Se 1...Txa7 2.Th7+ infilata e la Torre a7 cade. Altrimenti 2.a8=D. Per questo il Re difensore deve stare in g7 o h7, le uniche case dove Th8 non funziona."
          } },
          { type: "drill", fen: "1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1", goal: "win", caption: "Posizione di Lucena: costruisci il ponte e promuovi il pedone." }
        ]
      },
      {
        id: "s5-l5",
        title: "La posizione di Philidor",
        minutes: 12,
        content: [
          { type: "p", text: "La Philidor è il metodo di difesa più importante: con il Re davanti al pedone, la Torre difende sulla **terza traversa** (la sesta per il Nero) e impedisce al Re avversario di avanzare. Quando il pedone avanza in sesta, la Torre va subito in fondo e dà scacco da dietro: il Re attaccante non ha più rifugi." },
          { type: "list", items: [
            "Re davanti al pedone, sulla casa di promozione.",
            "Torre sulla sesta traversa (per il Nero) finché il pedone è in quinta.",
            "Appena il pedone avanza in sesta, Torre in prima traversa e scacchi da dietro.",
            "Non lasciare mai la sesta traversa prima che il pedone sia avanzato."
          ] },
          { type: "line", fen: "4k3/R7/1r6/3KP3/8/8/8/8 b - - 0 1", moves: "Rh6 e6 Rh1 Kd6 Rd1+ Ke5 Re1+ Kd6 Rd1+", caption: "La Torre resta in sesta. Quando il pedone spinge e6, il Re bianco perde il riparo e la Torre nera lo tormenta da dietro: patta." },
          { type: "warn", text: "L'errore tipico è la difesa passiva con la Torre in ottava: il Re attaccante arriva in sesta e il finale diventa perso." },
          { type: "drill", fen: "4k3/R7/1r6/3KP3/8/8/8/8 b - - 0 1", goal: "draw", caption: "Difesa Philidor con il Nero: tieni la sesta traversa, poi scacchi da dietro." }
        ]
      },
      {
        id: "s5-l6",
        title: "Costruire il proprio repertorio",
        minutes: 10,
        content: [
          { type: "p", text: "A questo livello conviene smettere di cambiare apertura ogni settimana. Un repertorio stabile ti fa risparmiare tempo sull'orologio, ti fa conoscere le strutture tipiche e ti permette di imparare dalle partite precedenti." },
          { type: "list", items: [
            "**Col Bianco**: una prima mossa (1.e4 o 1.d4) e una risposta a ciascuna difesa principale.",
            "**Col Nero contro 1.e4**: una difesa (es. 1...e5, Siciliana, Caro-Kann o Francese).",
            "**Col Nero contro 1.d4**: una difesa (es. Gambetto di Donna rifiutato, Slava o Nimzo/Est-Indiana).",
            "Scegli aperture che portano a posizioni che ti piacciono: aperte e tattiche, oppure chiuse e manovrate.",
            "Per ogni linea impara **i piani e le strutture**, non solo le mosse: dove vanno i pezzi, quali spinte di pedone liberano il gioco."
          ] },
          { type: "line", moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7", caption: "Esempio di scelta solida col Nero: la Caro-Kann classica. Struttura sana, Alfiere chiaro fuori dalla catena, piani chiari." },
          { type: "line", moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6", caption: "Gambetto di Donna rifiutato, sistema ortodosso: il Nero cede un po' di spazio ma ha una posizione solidissima." },
          { type: "tip", text: "Crea un file (o un quaderno) per ogni apertura: le prime 8-10 mosse principali, le idee chiave e le tue partite giocate. Dopo ogni partita aggiorna il file nel punto in cui sei uscito dalla teoria." }
        ]
      }
    ]
  }
  ,
  {
    id: "s6",
    title: "Pianificazione, attacco e calcolo",
    eloFrom: 1600,
    eloTo: 1900,
    summary: "Qui si passa dal giocare mosse al giocare piani. Impari a formulare un piano partendo dalla valutazione della posizione, a pensare alle intenzioni dell'avversario (profilassi), ad attaccare il Re con i sacrifici tematici e, soprattutto, a calcolare in modo ordinato le varianti candidate. Chiude lo stadio la gestione del tempo, che a questo livello decide moltissime partite.",
    goals: [
      "Valutare una posizione con criteri concreti (materiale, sicurezza del Re, attività, struttura) e ricavarne un piano",
      "Chiederti a ogni mossa \"cosa vuole fare il mio avversario?\" e prevenirlo",
      "Conoscere e applicare i sacrifici tematici sull'arrocco: Axh7+, Dxh7+, sacrifici in f7 ed e6",
      "Calcolare con il metodo delle mosse candidate, senza saltare da una variante all'altra",
      "Gestire il tempo: niente più partite perse per zeitnot in posizione vinta"
    ],
    habits: [
      "Ogni giorno 3 esercizi di calcolo \"profondo\" (risolti a mente, scrivendo tutte le varianti prima di controllare)",
      "10 puzzle veloci al giorno per mantenere la visione tattica",
      "Per ogni partita lenta, annota durante il gioco il piano che stai seguendo; dopo la partita verifica se era giusto",
      "Analizza ogni partita persa senza motore (30 minuti) prima di accenderlo",
      "Una partita commentata di un grande attaccante a settimana (Tal, Kasparov, Shirov)",
      "Allenati a cadenza 45+15 almeno una volta a settimana, contando il tempo usato a ogni fase della partita"
    ],
    recommendedBotElo: 1800,
    lessons: [
      {
        id: "s6-l1",
        title: "Dalla valutazione al piano",
        minutes: 12,
        content: [
          { type: "p", text: "Un piano non nasce dal nulla: è la risposta alla domanda \"cosa c'è di importante in questa posizione?\". Prima di cercare la mossa, valuta la posizione con una lista fissa di criteri." },
          { type: "list", items: [
            "**Materiale**: chi ha di più? Ci sono compensi?",
            "**Sicurezza dei Re**: quale Re è più esposto? Ci sono pezzi vicini per attaccarlo o difenderlo?",
            "**Attività dei pezzi**: chi ha i pezzi migliori? Quale è il mio pezzo peggiore?",
            "**Struttura pedonale**: debolezze, pedoni passati, colonne aperte, case forti.",
            "**Spazio e centro**: chi controlla il centro? Chi ha più spazio?"
          ] },
          { type: "p", text: "Dai criteri nasce il piano: se il Re avversario è debole, attacca; se ha un pedone debole, bloccalo e attaccalo; se hai un pezzo cattivo, migliorarlo è un piano a sé. Un buon piano ha 2-3 tappe concrete (\"porto il Cavallo in d5, raddoppio le Torri sulla colonna c, spingo b4-b5\")." },
          { type: "board", fen: "r2q1rk1/pp1bppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R w - - 0 1", caption: "Dragone Jugoslavo: arrocchi opposti. Valutazione rapida: il Re nero in g8 è il bersaglio. Piano del Bianco: Ah6 per cambiare l'Alfiere g7, h4-h5 per aprire la colonna h.", arrows: ["e3h6", "h2h4"] },
          { type: "line", fen: "r2q1rk1/pp1bppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R w - - 0 1", moves: "Bh6 Bxh6 Qxh6 Nxd4 Rxd4 Qa5 h4 Rfc8 h5", caption: "Il piano in azione: cambio dell'Alfiere difensore e apertura della colonna h. Il Nero contrattacca sull'altra ala con ...Da5 e ...Tfc8: è la gara di velocità tipica degli arrocchi opposti." },
          { type: "tip", text: "Quando non sai che piano scegliere, migliora il tuo pezzo peggiore. È raramente sbagliato e spesso rivela il piano giusto." }
        ]
      },
      {
        id: "s6-l2",
        title: "La profilassi",
        minutes: 10,
        content: [
          { type: "p", text: "Nimzowitsch chiamava **profilassi** l'arte di impedire i piani dell'avversario prima che diventino pericolosi. Karpov e Petrosian ne hanno fatto un'arma: invece di chiedersi solo \"cosa voglio fare?\", si chiedevano \"cosa vuole fare lui, e come lo fermo?\"." },
          { type: "list", items: [
            "Dopo ogni mossa dell'avversario chiediti: **qual è la sua minaccia** e **qual è il suo piano** a lungo termine?",
            "Immagina che tocchi di nuovo a lui: quale sarebbe la sua mossa migliore? Se è pericolosa, prevenirla è spesso la tua mossa migliore.",
            "Le mosse profilattiche tipiche: h3 contro ...Ag4/...Cg4, a4 contro ...b5, Rh1 per togliere il Re dalla diagonale, un pezzo che controlla la casa di rottura avversaria."
          ] },
          { type: "board", fen: "r1bq1rk1/ppp1bppp/2n1pn2/3p2B1/2PP4/2N1PN2/PP3PPP/R2QKB1R w KQ - 0 8", caption: "Prima di sviluppare l'Alfiere in d3, il Bianco può chiedersi cosa vuole il Nero: ...dxc4 seguito da ...b5 o ...Cb4. A volte a3 (che toglie b4 al Cavallo) o cxd5 prevengono questi piani.", highlights: ["b4", "c4"] },
          { type: "line", moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O a4", caption: "Siciliana Najdorf: 9.a4 è profilassi pura. Impedisce ...b5, la spinta che darebbe al Nero gioco sull'ala di Donna." },
          { type: "warn", text: "La profilassi non è passività: serve a togliere all'avversario il suo gioco, così che il tuo piano arrivi per primo." }
        ]
      },
      {
        id: "s6-l3",
        title: "L'attacco al Re",
        minutes: 14,
        content: [
          { type: "p", text: "Un attacco al Re riesce quando hai **più pezzi** vicino al Re avversario di quanti lui ne abbia per difendersi. Prima di sacrificare, conta attaccanti e difensori." },
          { type: "list", items: [
            "**Apri le linee**: colonne e diagonali verso il Re (spinte di pedone, sacrifici).",
            "**Elimina i difensori**: il Cavallo in f6 e l'Alfiere fianchettato sono i difensori principali.",
            "**Porta tutti i pezzi**: la Torre che si sposta lungo la terza traversa (Tf3-h3) è un classico.",
            "**Con gli arrocchi opposti** conta la velocità: i pedoni avanzano contro il Re avversario senza indebolire il proprio."
          ] },
          { type: "line", moves: "d4 e6 Nf3 f5 Nc3 Nf6 Bg5 Be7 Bxf6 Bxf6 e4 fxe4 Nxe4 b6 Ne5 O-O Bd3 Bb7 Qh5 Qe7 Qxh7+ Kxh7 Nxf6+ Kh6 Neg4+ Kg5 h4+ Kf4 g3+ Kf3 Be2+ Kg2 Rh2+ Kg1 Kd2#", caption: "Ed. Lasker - Thomas, Londra 1912: la Donna si sacrifica in h7 e il Re nero viene trascinato fino in g1, dove riceve matto." },
          { type: "exercise", exercise: {
            fen: "rn3rk1/pbppq1pp/1p2pb2/4N2Q/3PN3/3B4/PPP2PPP/R3K2R w KQ - 6 11",
            prompt: "Ed. Lasker - Thomas, 1912. Il Bianco ha Donna, due Cavalli e Alfiere puntati sull'arrocco. Trova il colpo decisivo.",
            solution: ["h5h7", "g8h7", "e4f6", "h7h6", "e5g4"],
            hint: "Il Re nero difende da solo h7. Dopo la cattura, uno scacco doppio di scoperta lo trascina in avanti.",
            explanation: "11.Dxh7+!! Rxh7 12.Cxf6+ (scacco doppio di Cavallo e Alfiere) Rh6 13.Ceg4+ Rg5 14.h4+ Rf4 15.g3+ Rf3 16.Ae2+ Rg2 17.Th2+ Rg1 18.Rd2#. Una caccia al Re con matto in sette mosse."
          } },
          { type: "exercise", exercise: {
            fen: "3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13",
            prompt: "Morphy - Duca di Brunswick e Conte Isouard, Parigi 1858 (\"la partita dell'Opera\"). Il Re nero è ancora al centro. Come prosegui l'attacco?",
            solution: ["d1d7"],
            hint: "Il Cavallo d7 è inchiodato due volte: eliminalo e apri la colonna d.",
            explanation: "13.Txd7! Txd7 14.Td1 Qe6 15.Axd7+ Cxd7 16.Db8+!! Cxb8 17.Td8#. Il Bianco ha sviluppato tutti i pezzi, il Nero no: con il Re in centro, ogni linea aperta è fatale."
          } },
          { type: "exercise", exercise: {
            fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16",
            prompt: "La stessa partita, tre mosse dopo. Matto in due.",
            solution: ["b3b8", "d7b8", "d1d8"],
            hint: "Il Cavallo d7 è l'unico difensore della casa d8.",
            explanation: "16.Db8+!! Cxb8 17.Td8#. Il sacrificio di Donna devia il Cavallo e la Torre, protetta dall'Alfiere g5, dà matto. Una delle conclusioni più famose della storia."
          } },
          { type: "exercise", exercise: {
            fen: "r3k2r/2p1pp2/pn1p3p/3n1qNQ/1p1P4/5PP1/PPP5/1K2RB1R w kq - 1 20",
            prompt: "La colonna h è semiaperta e la Donna nera è in f5. Trova la mossa che sfrutta entrambe le cose.",
            solution: ["f1d3"],
            hint: "Attacca la Donna: le sue case di fuga sono poche.",
            explanation: "20.Ad3! La Donna nera è attaccata e la sua difesa migliore è 20...Dxg5 21.Dxg5 hxg5 22.Txh8+: con la colonna h aperta il Bianco vince la Torre h8. Sviluppare un pezzo con tempo è spesso più forte di un attacco diretto."
          } }
        ]
      },
      {
        id: "s6-l4",
        title: "Il sacrificio greco: Axh7+",
        minutes: 14,
        content: [
          { type: "p", text: "Il **sacrificio greco** (già descritto da Gioachino Greco nel Seicento) è il sacrificio di Alfiere in h7 (h2 per il Nero) seguito da Cg5+ e Dh5. Funziona quando sono presenti alcune condizioni precise." },
          { type: "list", items: [
            "Alfiere sulla diagonale b1-h7, Cavallo che può arrivare in g5, Donna che può arrivare in h5 (o sulla colonna h).",
            "Nessun Cavallo nero in f6 a difendere h7 e h5 (spesso un pedone bianco in e5 lo ha cacciato).",
            "Il Nero non può catturare facilmente in g5 (attenzione all'Alfiere e7 e al pedone h).",
            "Il Re nero non ha una fuga comoda in f8 o g6. Un pedone in h4 e la Torre in h1 rendono il sacrificio molto più forte."
          ] },
          { type: "line", fen: "r1bq1rk1/pp1nbppp/2n1p3/2ppP3/3P3P/2PB1N2/PP3PP1/RNBQK2R w KQ - 0 8", moves: "Bxh7+ Kxh7 Ng5+ Bxg5 hxg5+ Kg8 Qh5 Re8 g6", caption: "Lo schema classico con il pedone in h4: la colonna h si apre e il matto in h7/h8 è inevitabile." },
          { type: "exercise", exercise: {
            fen: "r1bq1rk1/pp1nbppp/2n1p3/2ppP3/3P3P/2PB1N2/PP3PP1/RNBQK2R w KQ - 0 8",
            prompt: "Tutte le condizioni del sacrificio greco sono presenti. Cosa giochi?",
            solution: ["d3h7", "g8h8", "f3g5"],
            hint: "Alfiere, Cavallo, Donna e pedone h4: tutti pronti.",
            explanation: "8.Axh7+! Il Nero non può accettare: 8...Rxh7 9.Cg5+ Axg5 10.hxg5+ Rg8 11.Dh5 e il matto sulla colonna h è imparabile. Dopo 8...Rh8 9.Cg5 il Bianco ha un pedone in più e un attacco travolgente."
          } },
          { type: "h", text: "Il doppio sacrificio di Alfieri" },
          { type: "exercise", exercise: {
            fen: "r4rk1/1b2bppp/ppq1p3/2ppB2n/5P2/1P1BP3/P1PPQ1PP/R4RK1 w - - 0 15",
            prompt: "Lasker - Bauer, Amsterdam 1889. Il Nero ha appena catturato in h5. Trova il celebre doppio sacrificio.",
            solution: ["d3h7", "g8h7", "e2h5", "h7g8", "e5g7"],
            hint: "Prima un Alfiere in h7, poi l'altro in g7.",
            explanation: "15.Axh7+! Rxh7 16.Dxh5+ Rg8 17.Axg7!! Rxg7 18.Dg4+ Rh7 19.Tf3 e5 20.Th3+ Dh6 21.Txh6+ Rxh6 22.Dd7 e il Bianco vince un pezzo con la doppia minaccia. Il primo doppio sacrificio di Alfieri della storia."
          } },
          { type: "exercise", exercise: {
            fen: "rnbqk2r/pp3pp1/2pb1n2/3p3p/2PPp3/2N1P3/PP1NBPPP/R1BQ1RK1 b kq - 0 8",
            prompt: "Il sacrificio greco funziona anche per il Nero. Trova la mossa.",
            solution: ["d6h2", "g1h1", "f6g4"],
            hint: "Alfiere in d6, Cavallo pronto per g4, pedone in h5.",
            explanation: "8...Axh2+! 9.Rh1 Cg4 e l'attacco nero su h2 e f2 è travolgente. Se 9.Rxh2 Cg4+ e ...Dh4: la colonna h aperta dal pedone h5 porta un attacco decisivo."
          } }
        ]
      },
      {
        id: "s6-l5",
        title: "Sacrifici per attaccare: le partite immortali",
        minutes: 14,
        content: [
          { type: "p", text: "Le grandi partite dell'Ottocento sono una miniera di schemi d'attacco. Sacrificare materiale ha senso quando in cambio ottieni **tempo** (l'avversario è in ritardo di sviluppo), **linee aperte** verso il Re e un **attacco concreto**, calcolabile." },
          { type: "exercise", exercise: {
            fen: "r1bk2nr/p2p1pNp/n2B4/1p1NP2P/6P1/3P1Q2/P1P1K3/q5b1 w - - 1 22",
            prompt: "Anderssen - Kieseritzky, Londra 1851 (\"l'Immortale\"). Il Bianco ha già dato due Torri. Matto in due.",
            solution: ["f3f6", "g8f6", "d6e7"],
            hint: "Devia il Cavallo g8 dalla casa e7.",
            explanation: "22.Df6+!! Cxf6 23.Ae7#. Tre pezzi minori danno matto al Re nero, mentre il Nero ha Donna, due Torri e un Alfiere in più. Lo sviluppo vale più del materiale."
          } },
          { type: "exercise", exercise: {
            fen: "1r2k1r1/pbppnp1p/1bn2P2/8/Q7/B1PB1q2/P4PPP/3RR1K1 w - - 0 20",
            prompt: "Anderssen - Dufresne, Berlino 1852 (\"la Sempreverde\"). Il Nero minaccia matto in g2. Trova la combinazione vincente.",
            solution: ["e1e7"],
            hint: "Il Cavallo e7 difende il Re. Comincia con uno scacco che lo elimina.",
            explanation: "20.Txe7+! Cxe7 21.Dxd7+!! Rxd7 22.Af5+ (scacco doppio) Re8 23.Ad7+ Rf8 24.Axe7#. Una combinazione con sacrificio di Torre e Donna che si conclude con un matto di soli Alfieri."
          } },
          { type: "tip", text: "Prima di un sacrificio chiediti: dopo la cattura, quali sono le mosse forzanti (scacchi e catture)? Se non vedi una continuazione forzante, il sacrificio è un salto nel buio." }
        ]
      },
      {
        id: "s6-l6",
        title: "Mosse candidate e calcolo",
        minutes: 15,
        content: [
          { type: "p", text: "Kotov, nel suo \"Pensa come un Grande Maestro\", propose un metodo che è ancora oggi la base del calcolo:" },
          { type: "list", items: [
            "**Elenca le mosse candidate** prima di calcolare (di solito 2-4), partendo da quelle forzanti: scacchi, catture, minacce.",
            "**Calcola ogni variante una sola volta**, fino a una posizione chiara, senza tornare continuamente indietro.",
            "**Valuta la posizione finale** di ogni variante (materiale, Re, attività) e confronta.",
            "**Cerca la miglior risposta dell'avversario**, non quella che speri.",
            "Se due mosse sembrano simili, scegli quella che lascia meno controgioco."
          ] },
          { type: "exercise", exercise: {
            fen: "r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17",
            prompt: "D. Byrne - Fischer, New York 1956 (\"la partita del secolo\"). La Donna nera è attaccata dall'Alfiere c5. Elenca le candidate e scegli.",
            solution: ["g4e6"],
            hint: "La mossa più forte non salva la Donna: attacca e sviluppa con tempo.",
            explanation: "17...Ae6!! Il Nero lascia la Donna in presa. Dopo 18.Axb6 Axc4+ 19.Rg1 Ce2+ 20.Rf1 Cxd4+ 21.Rg1 Ce2+ 22.Rf1 Cc3+ 23.Rg1 axb6 il Nero ha Torre, due Alfieri e un pedone per la Donna, e un attacco vincente. Il tredicenne Fischer calcolò tutto questo."
          } },
          { type: "warn", text: "L'errore più comune nel calcolo è fermarsi una mossa troppo presto: dopo la tua combinazione, chiediti sempre \"e adesso, qual è la sua mossa migliore?\"." },
          { type: "exercise", exercise: {
            fen: "2rq1rk1/1p1nbbpp/2p1p3/p1npNp2/3P1N2/1P3PP1/P1Q1P1BP/R1BR2K1 w - - 0 20",
            prompt: "Il Cavallo c5 è attaccato dal pedone d4, ma il tuo Cavallo e5 è attaccato dal Cavallo d7. Elenca le candidate e calcola.",
            solution: ["e5f7"],
            hint: "Prima elimina un difensore, poi cattura.",
            explanation: "20.Cxf7! Txf7 21.dxc5 e il Bianco ha vinto un pezzo: il Nero recupera solo un pedone (21...Axc5+ 22.Rh1). L'ordine delle mosse è decisivo: confronta sempre le candidate fino alla fine delle catture."
          } }
        ]
      },
      {
        id: "s6-l7",
        title: "La gestione del tempo",
        minutes: 8,
        content: [
          { type: "p", text: "Molte partite tra 1600 e 1900 si perdono per zeitnot: si spende mezz'ora in apertura e si gioca l'attacco decisivo con trenta secondi. Il tempo è una risorsa come il materiale: va investito dove serve." },
          { type: "list", items: [
            "**Apertura**: gioca le mosse che conosci velocemente. Pensa a fondo solo quando esci dalla teoria.",
            "**Momenti critici**: cambi di struttura, sacrifici, passaggio al finale, scambio della Donna. Qui investi il tempo.",
            "**Mosse ovvie**: ricatture forzate e mosse uniche si giocano rapidamente (dopo un rapido controllo di sicurezza).",
            "**Regola pratica a 90+30**: non più di 15-20 minuti nelle prime 15 mosse, e mai meno di 10 minuti a mossa 30.",
            "**Non ricalcolare** varianti già calcolate: fidati del lavoro fatto e prendi una decisione."
          ] },
          { type: "tip", text: "Se esiti tra due mosse ugualmente buone da più di 5 minuti, scegline una. La differenza è quasi sempre minore del costo del tempo perso." },
          { type: "warn", text: "In zeitnot l'avversario gioca spesso mosse rapide per metterti fretta. Prendi un respiro, fai la routine scacchi-catture-minacce e gioca in sicurezza." }
        ]
      }
    ]
  }
  ,
  {
    id: "s7",
    title: "I vantaggi posizionali",
    eloFrom: 1900,
    eloTo: 2100,
    summary: "A questo livello gli avversari non regalano più nulla: le partite si vincono accumulando piccoli vantaggi e trasformandoli. Studi i vantaggi strutturali classici (spazio, coppia degli Alfieri), le strutture tipiche del mediogioco (attacco di minoranza, pedone isolano, pedoni sospesi), i finali complessi e l'arte di convertire un vantaggio senza dare controgioco.",
    goals: [
      "Sfruttare il vantaggio di spazio senza sovraestendersi",
      "Giocare con e contro la coppia degli Alfieri",
      "Conoscere i piani tipici delle strutture Carlsbad, pedone isolano e pedoni sospesi",
      "Gestire finali con pedoni su entrambi i lati, Re attivo e pedone passato lontano",
      "Convertire un vantaggio con metodo: prima limitare il controgioco, poi semplificare"
    ],
    habits: [
      "Ogni settimana studia a fondo una struttura pedonale con 3-4 partite modello di grandi maestri",
      "5 esercizi di calcolo al giorno da 2000+, più 1 finale teorico o di studio",
      "Analizza ogni partita lenta per almeno un'ora: prima da solo e per iscritto, poi con il motore",
      "Gioca partite di allenamento da posizioni tipiche (isolano, Carlsbad) contro un compagno o il motore",
      "Tieni un elenco dei tuoi errori ricorrenti (piani sbagliati, conversioni fallite) e rileggilo prima dei tornei"
    ],
    recommendedBotElo: 2000,
    lessons: [
      {
        id: "s7-l1",
        title: "Il vantaggio di spazio",
        minutes: 10,
        content: [
          { type: "p", text: "Avere più spazio significa avere più case a disposizione per manovrare i propri pezzi, mentre l'avversario soffoca. Lo spazio si misura di solito con la posizione dei pedoni centrali: un pedone in quinta traversa (e5, d5) controlla case nel campo avversario." },
          { type: "list", items: [
            "**Chi ha spazio** deve evitare gli scambi: meno pezzi ci sono, meno l'avversario soffre la mancanza di case.",
            "**Chi ha spazio** deve prevenire le rotture di pedone che liberano il gioco avversario (profilassi!).",
            "**Chi è in svantaggio di spazio** deve cercare scambi e preparare la rottura liberatoria al momento giusto.",
            "Attenzione a non sovraestendersi: ogni pedone avanzato lascia case deboli alle sue spalle."
          ] },
          { type: "board", fen: "r1bq1rk1/pp2ppbp/2np1np1/8/2P1P3/2N1BP2/PP1QN1PP/R3KB1R b KQ - 0 9", caption: "Struttura Maroczy (pedoni c4-e4): il Bianco controlla d5 e ha più spazio. Il Nero cerca scambi e le rotture ...b5 o ...d5, con grande cura.", highlights: ["d5", "c4", "e4"] },
          { type: "line", moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7", caption: "Est-Indiana: dopo d5 il Bianco ha più spazio sull'ala di Donna e attacca lì (c5), il Nero risponde con ...f5 sull'ala di Re. Due piani opposti, entrambi nati dalla struttura." }
        ]
      },
      {
        id: "s7-l2",
        title: "La coppia degli Alfieri",
        minutes: 12,
        content: [
          { type: "p", text: "Due Alfieri contro Alfiere e Cavallo (o due Cavalli) sono un vantaggio a lungo termine, soprattutto in posizioni aperte e nei finali con pedoni su entrambi i lati. Insieme coprono case di entrambi i colori e nessun pezzo avversario sfugge al loro controllo." },
          { type: "list", items: [
            "**Apri la posizione**: scambiare pedoni centrali dà spazio agli Alfieri.",
            "**Limita i Cavalli**: togli loro gli avamposti con le spinte di pedone.",
            "**Scambia al momento giusto**: spesso si cede un Alfiere per entrare in un finale favorevole (Alfiere contro Cavallo con pedoni su due lati).",
            "Chi ha i Cavalli deve tenere la posizione chiusa e cercare avamposti stabili."
          ] },
          { type: "board", fen: "8/pp3kpp/2p2p2/8/2P5/1P2B3/P3BPPP/6K1 w - - 0 1", caption: "Una posizione aperta e pedoni su entrambi i lati: qui due Alfieri sono più forti di qualsiasi combinazione di pezzi minori.", highlights: ["e2", "e3"] },
          { type: "h", text: "Il matto con due Alfieri" },
          { type: "p", text: "Re e due Alfieri danno matto al Re solo, ma serve tecnica: gli Alfieri, uno accanto all'altro, formano una \"barriera\" diagonale che restringe il Re nemico, mentre il tuo Re lo spinge verso un angolo. Il matto arriva nell'angolo, con un Alfiere che dà scacco e l'altro che copre la casa di fuga." },
          { type: "drill", fen: "8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1", goal: "win", caption: "Re e due Alfieri contro Re: spingi il Re nero nell'angolo con la barriera degli Alfieri e dai matto (entro 50 mosse!)." }
        ]
      },
      {
        id: "s7-l3",
        title: "L'attacco di minoranza",
        minutes: 12,
        content: [
          { type: "p", text: "Nella **struttura Carlsbad** (nata dalla Variante di cambio del Gambetto di Donna) il Bianco ha due pedoni sull'ala di Donna (a e b) contro tre (a, b, c). L'idea dell'**attacco di minoranza** è spingere b4-b5 per creare una debolezza nel campo nero: un pedone arretrato in c6 o un pedone isolato in d5." },
          { type: "line", moves: "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 c6 Bd3 Nbd7 Qc2 O-O Nf3 Re8 O-O Nf8 Rab1 a5 a3 Ng6 b4 axb4 axb4", caption: "Struttura Carlsbad: il Bianco prepara b4-b5. Dopo bxc6 bxc6 il pedone c6 diventa un bersaglio sulla colonna semiaperta." },
          { type: "list", items: [
            "**Bianco**: Tb1, b4-b5, poi pressione su c6 con Torri e Donna; un Cavallo che arriva in c5 o a4-c5 è fortissimo.",
            "**Nero**: contrattacco sull'ala di Re (...Ce4, ...f5, ...Tf6-h6), oppure ...b5 per bloccare, accettando la debolezza in c6 ma ottenendo la casa c4.",
            "Il controgioco nero sull'ala di Re è reale: l'attacco di minoranza funziona solo se il Re bianco è al sicuro."
          ] },
          { type: "tip", text: "Studia le partite di Botvinnik e Kasparov nella Variante di cambio: mostrano entrambe le facce della struttura, l'attacco di minoranza e l'attacco centrale con f3-e4." }
        ]
      },
      {
        id: "s7-l4",
        title: "Il pedone isolano",
        minutes: 12,
        content: [
          { type: "p", text: "Il pedone isolato in d4 (o d5) è la struttura più discussa della storia. Dà attività e spazio, ma è debole nel finale. La regola è semplice: **chi ha l'isolano attacca in mediogioco, chi lo combatte cerca gli scambi e il finale**." },
          { type: "list", items: [
            "**Con l'isolano**: pezzi attivi, Cavallo in e5, batteria Donna-Alfiere verso h7, Torre che passa per la terza traversa, e la spinta d4-d5 quando i pezzi avversari sono mal piazzati.",
            "**Contro l'isolano**: blocca la casa davanti al pedone (d5) con un Cavallo, scambia i pezzi minori, attacca il pedone con le Torri sulla colonna d.",
            "Il miglior bloccatore è il Cavallo: non viene disturbato dal pedone e da d5 controlla molte case."
          ] },
          { type: "board", fen: "r2q1rk1/pp2bppp/2n1bn2/8/3P4/2NB1N2/PP2QPPP/R1B2RK1 w - - 0 11", caption: "Posizione tipica con l'isolano bianco: il Nero vorrebbe un Cavallo in d5 e lo scambio dei pezzi; il Bianco cerca attività (Ae3, Tfd1, Tac1) e la spinta d4-d5 al momento giusto.", highlights: ["d4", "d5"] },
          { type: "line", fen: "r2q1rk1/pp2bppp/2n1bn2/8/3P4/2NB1N2/PP2QPPP/R1B2RK1 w - - 0 11", moves: "Be3 Rc8 Rfe1 Nd5 Rac1 Bf6 h3 Re8", caption: "Il Nero ha piazzato il Cavallo in d5, il bloccatore ideale; il Bianco ha messo tutti i pezzi al loro posto e ora deve trovare un piano attivo prima che arrivi il finale." }
        ]
      },
      {
        id: "s7-l5",
        title: "I pedoni sospesi",
        minutes: 10,
        content: [
          { type: "p", text: "I **pedoni sospesi** sono due pedoni affiancati (di solito c5 e d5) senza pedoni amici sulle colonne vicine e su colonne semiaperte per l'avversario. Sono dinamici, perché controllano molte case centrali e possono avanzare, ma diventano un bersaglio se vengono bloccati." },
          { type: "list", items: [
            "**Chi li ha**: tienili affiancati e cerca la spinta (d5-d4 o c5-c4) quando crea minacce concrete.",
            "**Chi li attacca**: costringili ad avanzare (attaccandone uno con pezzi), poi blocca il pedone rimasto indietro e attaccalo.",
            "Se uno dei due avanza, l'altro diventa spesso un pedone arretrato o isolato: la struttura cambia natura."
          ] },
          { type: "board", fen: "r2q1rk1/p3bppp/1p2bn2/2pp4/8/1P2PN2/PB1NBPPP/R2Q1RK1 w - - 0 12", caption: "Pedoni sospesi neri in c5 e d5. Il Bianco li attaccherà con Tc1, Df1 e la pressione sulla colonna d; il Nero cerca ...d4 o ...c4 al momento giusto.", highlights: ["c5", "d5"] },
          { type: "tip", text: "Quando i pedoni sospesi avanzano senza un motivo tattico, lasciano dietro di sé case deboli (c4, d4, e5). Chiediti sempre quale casa diventerà debole dopo la spinta." }
        ]
      },
      {
        id: "s7-l6",
        title: "Finali complessi: Re attivo e pedoni passati",
        minutes: 14,
        content: [
          { type: "p", text: "Nei finali con più pezzi e pedoni contano tre principi: **attività del Re**, **pedoni passati** e **attività della Torre**. Un Re centralizzato vale spesso più di un pedone; un pedone passato lontano distrae il Re avversario mentre il tuo Re fa razzia sull'altro lato." },
          { type: "list", items: [
            "Centralizza il Re appena le Donne sono scambiate.",
            "La Torre va dietro al pedone passato: il tuo, per spingerlo; quello avversario, per fermarlo.",
            "Due pedoni passati uniti in sesta traversa battono una Torre.",
            "Non avere fretta: prima migliora tutti i pezzi, poi passa all'azione."
          ] },
          { type: "h", text: "Lo studio di Saavedra" },
          { type: "exercise", exercise: {
            fen: "8/8/1KP5/3r4/8/8/8/k7 w - - 0 1",
            prompt: "Studio di Saavedra (1895). Il Bianco muove e vince.",
            solution: ["c6c7"],
            hint: "Il pedone deve avanzare subito; il resto (dopo una serie di scacchi) richiede una promozione sorprendente.",
            explanation: "1.c7! Td6+ 2.Rb5 Td5+ 3.Rb4 Td4+ 4.Rb3 Td3+ 5.Rc2 Td4! (minaccia 6.c8=D? Tc4+ 7.Dxc4 stallo) 6.c8=T!! Ta4 7.Rb3 e la doppia minaccia Tc1# e Rxa4 vince. Il motore risponde spesso in modo diverso, ma 1.c7 resta l'unica mossa vincente."
          } },
          { type: "h", text: "La posizione di Vancura" },
          { type: "p", text: "Con Torre e pedone di Torre (in a6) contro Torre, la difesa migliore è la **posizione di Vancura**: la Torre attacca lateralmente il pedone dalla colonna f (o dalla sesta traversa), così il Re bianco non può avvicinarsi al pedone senza subire scacchi e il Re nero resta vicino a g7." },
          { type: "drill", fen: "R7/6k1/P4r2/8/8/8/8/6K1 b - - 0 1", goal: "draw", caption: "Posizione di Vancura: con il Nero tieni la Torre sulla sesta traversa ad attaccare il pedone e dai scacchi laterali quando il Re bianco si avvicina." },
          { type: "exercise", exercise: {
            fen: "8/1p5k/p3PRrp/P1pp3P/1PPp4/7P/3N4/6K1 w - - 0 38",
            prompt: "Il pedone e6 è pronto a correre, ma la Torre g6 lo tiene d'occhio. Trova la mossa decisiva.",
            solution: ["f6g6"],
            hint: "Elimina il difensore: la Torre g6 non può essere ripresa dal Re.",
            explanation: "38.Txg6! Il Re non può riprendere (g6 è protetta dal pedone h5) e il pedone e6 non può più essere fermato. Per esempio 38...dxc4 39.e7 c3 40.e8=D cxd2 41.Dg8#."
          } }
        ]
      },
      {
        id: "s7-l7",
        title: "Convertire il vantaggio",
        minutes: 10,
        content: [
          { type: "p", text: "\"La cosa più difficile è vincere una partita vinta\" (attribuita a Lasker). Con un vantaggio deciso il rischio maggiore non è l'avversario, ma la nostra fretta o il nostro rilassamento." },
          { type: "list", items: [
            "**Prima la sicurezza**: elimina ogni controgioco (scacchi, pedoni passati avversari, attacchi al tuo Re).",
            "**Il principio delle due debolezze**: una sola debolezza si difende; attaccane due, su lati diversi della scacchiera.",
            "**Non fare nulla di affrettato** (Dvoretsky): se la posizione non scappa, migliora i pezzi prima di passare all'azione.",
            "**Semplifica nel modo giusto**: scambia i pezzi attivi dell'avversario, non i suoi pezzi cattivi.",
            "**Calcola il finale di pedoni** prima di scambiare l'ultimo pezzo: è il finale in cui un errore di conteggio costa tutto."
          ] },
          { type: "exercise", exercise: {
            fen: "8/4P1k1/3q4/8/8/8/5PPP/6K1 w - - 0 1",
            prompt: "La Donna nera minaccia di catturare il pedone. Converti il vantaggio con la mossa più precisa.",
            solution: ["e7e8n"],
            hint: "Prima di promuovere a Donna, controlla gli scacchi del Nero sulla tua prima traversa.",
            explanation: "1.e8=C+! forchetta di Re e Donna: dopo 2.Cxd6 il Bianco resta con un Cavallo in più e un finale vinto. Attenzione a 1.e8=D??, che perde: 1...Dd1+ 2.De1 Dxe1#, perché il Re bianco non ha una casa di fuga. Anche in vantaggio, controlla sempre scacchi e matti dell'avversario."
          } },
          { type: "tip", text: "Quando sei in vantaggio, ad ogni mossa chiediti: \"Qual è l'unica cosa che può fare il mio avversario per complicare?\" Poi impediscila." }
        ]
      }
    ]
  }
  ,
  {
    id: "s8",
    title: "Dinamica, sacrifici e calcolo profondo",
    eloFrom: 2100,
    eloTo: 2300,
    summary: "Il livello del candidato maestro e del maestro FIDE. La preparazione d'apertura diventa profonda e personale, la valutazione delle posizioni dinamiche (iniziativa contro materiale) diventa decisiva e il calcolo deve reggere varianti lunghe e ramificate. Completano lo stadio i finali teorici avanzati, che a questo livello devi conoscere senza esitazioni.",
    goals: [
      "Preparare le aperture in profondità, con file personali e idee nuove nelle linee principali",
      "Valutare correttamente compensi dinamici (sviluppo, iniziativa, attacco) contro vantaggi statici (materiale, struttura)",
      "Usare il sacrificio di qualità come arma posizionale",
      "Calcolare varianti forzate di 5-7 mosse e valutare correttamente la posizione finale",
      "Conoscere i finali teorici avanzati: Alfiere e Cavallo, Vancura, Philidor e Lucena con tutte le eccezioni"
    ],
    habits: [
      "Ogni giorno 30-45 minuti di calcolo su posizioni complesse, senza muovere i pezzi, scrivendo le varianti",
      "Due ore a settimana di preparazione d'apertura sul tuo repertorio, sempre partendo da partite di alto livello",
      "Un finale teorico a settimana, giocato contro il motore fino a padroneggiarlo",
      "Analizza ogni partita da torneo per almeno due ore, cercando i momenti critici e i tuoi errori di valutazione",
      "Gioca regolarmente tornei a cadenza classica (90+30): almeno 4-6 partite al mese"
    ],
    recommendedBotElo: 2200,
    lessons: [
      {
        id: "s8-l1",
        title: "La preparazione profonda delle aperture",
        minutes: 12,
        content: [
          { type: "p", text: "Sopra i 2100 l'apertura non è più solo \"arrivare a una posizione giocabile\": gli avversari sono preparati e conoscono le linee principali. Serve un lavoro sistematico, ma intelligente: memorizzare 25 mosse senza capirle è inutile." },
          { type: "list", items: [
            "**Parti dalle partite modello**: per ogni variante raccogli 10-20 partite di giocatori forti e studiale prima di usare il motore.",
            "**Capisci la struttura**: quali pedoni si spingono, quali pezzi si scambiano, quali finali derivano.",
            "**Usa il motore per controllare**, non per decidere: cerca mosse giocabili e scomode per l'avversario, non solo la \"migliore\".",
            "**Prepara armi secondarie**: una linea solida per le partite in cui ti basta la patta, una più tagliente per quando devi vincere.",
            "**Ripeti**: rivedi il file d'apertura prima di ogni torneo; un'idea studiata e dimenticata non serve a nulla."
          ] },
          { type: "line", moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7 g4 b5 g5 b4", caption: "Attacco Inglese contro la Najdorf: arrocchi opposti e attacchi di pedoni. In linee come questa un tempo vale una partita: la preparazione deve arrivare fino ai piani del mediogioco." },
          { type: "tip", text: "Per ogni partita giocata, segna il punto esatto in cui tu o l'avversario siete usciti dalla preparazione. Quella è la posizione da studiare dopo il torneo." }
        ]
      },
      {
        id: "s8-l2",
        title: "Dinamica contro statica",
        minutes: 12,
        content: [
          { type: "p", text: "Un vantaggio **statico** dura nel tempo: materiale, struttura pedonale migliore, Alfiere buono contro Cavallo cattivo. Un vantaggio **dinamico** è temporaneo: sviluppo, iniziativa, attacco, pezzi più attivi. Chi ha il vantaggio dinamico deve agire subito, prima che svanisca; chi ha quello statico deve neutralizzare l'iniziativa e portare la partita verso il finale." },
          { type: "list", items: [
            "Chiediti: il mio vantaggio sparirà se gioco lentamente? Se sì, è dinamico: forza i tempi.",
            "Sacrificare materiale ha senso quando l'iniziativa che ottieni è maggiore e più duratura del materiale dato.",
            "Il difensore deve chiedersi quale pezzo restituire per spegnere l'attacco: restituire materiale al momento giusto è un'arte."
          ] },
          { type: "exercise", exercise: {
            fen: "r3qr1k/pp3pbp/2pn4/7Q/3pP3/2NB3P/PPP3P1/R4RK1 w - - 0 19",
            prompt: "Fischer - Benko, Campionato USA 1963. Il Bianco ha l'iniziativa sull'ala di Re. Trova la mossa che la trasforma in un attacco decisivo.",
            solution: ["f1f6"],
            hint: "Una Torre entra in sesta traversa: non può essere catturata.",
            explanation: "19.Tf6!! Il Nero non può prendere la Torre (19...Axf6 20.e5 con matto in h7), e minaccia Txd6 o Dh6. Benko giocò 19...Rg8 20.e5 h6 21.Ce2 e abbandonò poco dopo. La forza della mossa è dinamica: blocca l'Alfiere g7 e porta un nuovo pezzo all'attacco."
          } },
          { type: "exercise", exercise: {
            fen: "8/1p4pk/p2pP2p/P3n2q/4P1N1/5P1n/3Q1P2/2R4K w - - 3 35",
            prompt: "Posizione da partita. Il pedone e6 è il tuo vantaggio statico, ma il Re bianco è scoperto. Trova la sequenza che chiude la partita.",
            solution: ["d2h6", "h5h6", "g4h6"],
            hint: "Scambiare le Donne con scacco elimina il controgioco nero e lascia correre il pedone e.",
            explanation: "35.Dxh6+! Dxh6 36.Cxh6: le Donne sono sparite e il Re nero non può più fermare il pedone e6 (36...Rxh6 37.e7). Trasformare un vantaggio dinamico in uno statico decisivo al momento giusto è il cuore della conversione."
          } }
        ]
      },
      {
        id: "s8-l3",
        title: "Il sacrificio di qualità",
        minutes: 12,
        content: [
          { type: "p", text: "Cedere una Torre per un pezzo minore (la \"qualità\") è uno dei sacrifici più profondi. Petrosian lo usava per difendersi, Kasparov e Tal per attaccare. In cambio si ottengono una struttura migliore, un pezzo minore dominante, case scure o chiare, o un attacco." },
          { type: "list", items: [
            "**Sacrificio in c3 nella Siciliana**: ...Txc3 distrugge la struttura dell'arrocco lungo bianco e apre linee contro il Re.",
            "**Sacrificio difensivo**: si cede la qualità per eliminare un pezzo attaccante fortissimo e calmare la posizione.",
            "**Sacrificio per le case**: un Cavallo inattaccabile su un avamposto vale spesso più di una Torre senza colonne aperte."
          ] },
          { type: "line", fen: "2rq1rk1/pp1bppbp/3p1np1/4n3/3NP3/1BN1BP2/PPPQ2PP/2KR3R b - - 0 12", moves: "Nc4 Bxc4 Rxc4 g4 b5 h4 Qa5", caption: "Dragone, Attacco Jugoslavo: il Nero porta la Torre in c4 e prepara ...Txc3. Con bxc3 la struttura dell'arrocco bianco va in pezzi e la Donna nera arriva in a5." },
          { type: "exercise", exercise: {
            fen: "2rr2k1/1b3ppp/pb2p3/1p2P3/1P2BPnq/P1N3P1/1B2Q2P/R4R1K b - - 0 22",
            prompt: "Rotlewi - Rubinstein, Lodz 1907. La Donna nera è attaccata dal pedone g3. Trova la combinazione immortale.",
            solution: ["c8c3"],
            hint: "Lascia la Donna in presa: le Torri e gli Alfieri neri valgono di più.",
            explanation: "22...Txc3!! 23.gxh4 Td2!! 24.Dxd2 Axe4+ 25.Dg2 Th3!! e il matto in h2 è inevitabile. Il Nero ha dato Donna e Torre: la \"Immortale di Rubinstein\"."
          } }
        ]
      },
      {
        id: "s8-l4",
        title: "Il calcolo profondo",
        minutes: 15,
        content: [
          { type: "p", text: "Calcolare in profondità non significa vedere 20 mosse in tutte le varianti: significa individuare le varianti **forzate**, seguirle fino a una posizione stabile e valutarla correttamente. Ecco tre strumenti dei giocatori forti." },
          { type: "list", items: [
            "**Il punto di arrivo**: prima immagina la posizione finale desiderata (matto, pedone che promuove), poi cerca la sequenza che ci arriva.",
            "**Le mosse difensive \"invisibili\"**: mosse di Re, ritirate all'indietro e mosse intermedie dell'avversario sono quelle che si dimenticano. Cercale apposta.",
            "**Il controllo finale (blunder check)**: prima di giocare la prima mossa della combinazione, ricontrolla la variante principale cercando un'eccezione.",
            "**Allenamento**: risolvi posizioni complesse a mente, scrivi le varianti e solo dopo controlla. Stoyko e Dvoretsky consigliavano di farlo con limiti di tempo."
          ] },
          { type: "exercise", exercise: {
            fen: "r1r1k3/pp1qn2p/5pp1/3p2N1/6Q1/8/PP3PPP/2R1R1K1 w - - 2 22",
            prompt: "Steinitz - von Bardeleben, Hastings 1895. Il Re nero è in e8 e la colonna e è aperta. Inizia la combinazione.",
            solution: ["e1e7"],
            hint: "La Torre in e7 non può essere catturata: perché?",
            explanation: "22.Txe7+! Rf8 (22...Dxe7 23.Txc8+ Txc8 24.Dxc8+; 22...Rxe7 23.Te1+ Rd6 24.Db4+) 23.Tf7+ Rg8 24.Tg7+ Rh8 25.Txh7+ e von Bardeleben lasciò la sala. Steinitz aveva pronto il matto in dieci mosse: 25...Rg8 26.Tg7+ Rh8 27.Dh4+ Rxg7 28.Dh7+ Rf8 29.Dh8+ Re7 30.Dg7+ Re8 31.Dg8+ Re7 32.Df7+ Rd8 33.Df8+ De8 34.Cf7+ Rd7 35.Dd6#."
          } },
          { type: "exercise", exercise: {
            fen: "8/p3q1kp/1p2Pnp1/3pQ3/2pP4/1nP3N1/1B4PP/6K1 w - - 5 30",
            prompt: "Botvinnik - Capablanca, AVRO 1938. Il pedone e6 è fortissimo, ma la Donna nera lo blocca. Trova la mossa che devia il bloccatore.",
            solution: ["b2a3"],
            hint: "Offri un Alfiere per togliere la Donna nera dalla diagonale e7.",
            explanation: "30.Aa3!! Dxa3 31.Ch5+! gxh5 32.Dg5+ Rf8 33.Dxf6+ Rg8 34.e7 e il pedone promuove; dopo una serie di scacchi neri il Re bianco trova riparo in h5. Una delle combinazioni più celebri del Novecento."
          } },
          { type: "exercise", exercise: {
            fen: "r2q1rk1/3bbpp1/2p1p2p/p2pP3/B3n2B/2N4P/PPPQ1PP1/3RR1K1 w - - 1 18",
            prompt: "Il Cavallo e4 attacca la Donna bianca. Prima di spostarla, cerca la mossa intermedia.",
            solution: ["h4e7", "e4d2", "e7d8"],
            hint: "Anche la Donna nera è su una linea attaccabile.",
            explanation: "18.Axe7! Cxd2 19.Axd8 e il Bianco recupera la Donna mantenendo un pezzo in più: dopo 19...Cf3+ 20.gxf3 Tfxd8 il saldo è favorevole al Bianco. Ritirare la Donna avrebbe solo pareggiato il materiale."
          } }
        ]
      },
      {
        id: "s8-l5",
        title: "I finali teorici avanzati",
        minutes: 12,
        content: [
          { type: "p", text: "Un candidato maestro deve conoscere a memoria un piccolo insieme di finali teorici: sono i \"mattoni\" su cui si basano tutti i calcoli nei finali pratici." },
          { type: "list", items: [
            "**Torre e pedone contro Torre**: Lucena, Philidor, difesa dal lato corto/lungo, Vancura con il pedone di Torre.",
            "**Donna contro pedone in settima**: si vince contro i pedoni centrali e di Cavallo; con i pedoni di Alfiere e di Torre il difensore patta, salvo che il Re attaccante sia vicino.",
            "**Torre e Alfiere contro Torre**: teoricamente patta (difesa di Cochrane e di seconda traversa), ma nella pratica si perde spesso.",
            "**Alfiere di colore contrario**: con un pedone o due pedoni uniti, il difensore patta quasi sempre bloccando con il Re.",
            "**Due Cavalli contro pedone** (Troitzky): vincono solo se il pedone è bloccato abbastanza indietro."
          ] },
          { type: "board", fen: "8/8/8/7Q/8/1K6/2pk4/8 b - - 0 1", caption: "Donna contro pedone d'Alfiere in settima. Con il Re bianco lontano il Nero patta: dopo ...Rb1-a1 la cattura del pedone darebbe stallo. Qui il Re bianco è vicino e può partecipare: in questi casi decide il calcolo concreto.", highlights: ["c2"] },
          { type: "tip", text: "Studia i finali con un libro (Dvoretsky, \"Manuale dei finali\") e poi giocali contro il motore: la teoria si dimentica, la pratica resta." },
          { type: "drill", fen: "6K1/8/8/8/4Q3/8/1kp5/8 b - - 0 1", goal: "draw", caption: "Donna contro pedone d'Alfiere in settima, con il Re bianco lontano. Giochi con il Nero: tieni il Re vicino al pedone e sfrutta lo stallo nell'angolo." }
        ]
      },
      {
        id: "s8-l6",
        title: "Il matto di Alfiere e Cavallo",
        minutes: 15,
        content: [
          { type: "p", text: "È il matto elementare più difficile: Re, Alfiere e Cavallo contro Re. Il matto è possibile solo nell'angolo del **colore dell'Alfiere**, e va dato in meno di 50 mosse. Il metodo si divide in tre fasi." },
          { type: "list", items: [
            "**Fase 1**: centralizza i pezzi e spingi il Re avversario verso un bordo qualsiasi.",
            "**Fase 2**: se il Re nemico finisce nell'angolo sbagliato, trasferiscilo verso l'angolo giusto con la **manovra a W** del Cavallo (per esempio Cf7-e5-d7-c5 con Alfiere chiaro).",
            "**Fase 3**: nell'angolo giusto, coordina i tre pezzi: Re in opposizione, Alfiere che dà scacco, Cavallo che copre la casa di fuga."
          ] },
          { type: "board", fen: "k7/3N4/1K6/8/8/8/8/5B2 w - - 0 1", caption: "Il matto nell'angolo giusto: l'Alfiere è chiaro e a8 è una casa chiara. Ag2# chiude la partita: il Cavallo d7 controlla b8, il Re b6 copre a7 e b7.", arrows: ["f1g2"], highlights: ["a8"] },
          { type: "warn", text: "Se il Re avversario scappa nell'angolo del colore sbagliato, non provare a dare matto lì: è impossibile. Applica la manovra a W e spingilo lungo il bordo." },
          { type: "drill", fen: "8/8/8/4k3/8/8/8/1N2KB2 w - - 0 1", goal: "win", caption: "Re, Alfiere e Cavallo contro Re. L'Alfiere f1 è chiaro: il matto va dato in a8 o h1. Hai 50 mosse." }
        ]
      }
    ]
  }
  ,
  {
    id: "s9",
    title: "Verso il titolo di maestro",
    eloFrom: 2300,
    eloTo: 2500,
    summary: "L'ultimo tratto del percorso non riguarda nuove regole o nuovi motivi, ma il modo di lavorare. Studi le partite dei campioni come un professionista, costruisci un metodo di analisi rigoroso, prepari i tornei e gli avversari, alleni la mente a reggere la pressione e organizzi una routine settimanale sostenibile. In chiusura, una prova finale con esercizi da maestro.",
    goals: [
      "Studiare in profondità le partite dei campioni del mondo, una per volta, con commento scritto",
      "Analizzare le proprie partite con un metodo fisso, prima senza motore e poi con il motore",
      "Preparare un torneo: repertorio aggiornato, studio degli avversari, condizione fisica",
      "Gestire emozioni, errori e risultati: giocare ogni mossa con la stessa concentrazione",
      "Seguire una routine settimanale equilibrata tra calcolo, aperture, finali e gioco"
    ],
    habits: [
      "Una partita classica al giorno studiata a fondo (30-60 minuti), cercando di indovinare le mosse prima di guardarle",
      "Ogni giorno 45-60 minuti di calcolo su posizioni difficili, con soluzioni scritte",
      "Analisi completa di ogni partita da torneo entro 48 ore, con un file di \"lezioni apprese\"",
      "Attività fisica regolare: la concentrazione nelle partite di 5-6 ore dipende anche dal fisico",
      "Almeno un torneo a cadenza classica al mese contro avversari più forti di te"
    ],
    recommendedBotElo: 2450,
    lessons: [
      {
        id: "s9-l1",
        title: "Studiare le partite classiche",
        minutes: 12,
        content: [
          { type: "p", text: "Tutti i grandi maestri si sono formati studiando le partite dei predecessori. Non basta guardarle scorrere: serve uno studio attivo, che obblighi a pensare come il campione." },
          { type: "list", items: [
            "**Indovina la mossa**: copri le mosse e prova a prevedere quella giocata, prendendoti il tempo di una partita vera. Annota i punti in cui hai sbagliato.",
            "**Un campione alla volta**: per un mese studia solo Capablanca (finali e semplicità), poi Alekhine (attacco), Botvinnik (pianificazione), Petrosian (profilassi), Fischer (chiarezza), Karpov (manovra), Kasparov (dinamica), Carlsen (finali e pressione).",
            "**Commenta per iscritto**: spiega a parole il piano di ogni fase della partita. Se non riesci a spiegarlo, non l'hai capito.",
            "**Raccogli le posizioni chiave**: crea un archivio delle posizioni più istruttive e ripassale."
          ] },
          { type: "line", moves: "e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#", caption: "Morphy - Duca di Brunswick e Conte Isouard, Parigi 1858: sviluppo, linee aperte, sacrifici al momento giusto. Ogni lezione di questo percorso è racchiusa in 17 mosse." },
          { type: "exercise", exercise: {
            fen: "kbK5/pp6/1P6/8/8/8/8/R7 w - - 0 1",
            prompt: "Un problema attribuito a Paul Morphy. Matto in due mosse.",
            solution: ["a1a6", "b7a6", "b6b7"],
            hint: "La Torre deve togliere al Nero l'unica mossa utile del pedone b7.",
            explanation: "1.Ta6!! Il Nero è in zugzwang: 1...bxa6 2.b7#; 1...Axa7 2.bxa7# (oppure 2.Txa7#); ogni altra mossa dell'Alfiere permette 2.Txa7#. Un esempio perfetto di come una mossa tranquilla possa essere più forte di uno scacco."
          } }
        ]
      },
      {
        id: "s9-l2",
        title: "Il metodo di analisi",
        minutes: 12,
        content: [
          { type: "p", text: "Il miglioramento a questo livello nasce quasi tutto dall'analisi delle proprie partite. Il motore è indispensabile, ma se lo accendi subito impari poco: ti dice cosa era meglio, non perché tu non l'hai visto." },
          { type: "list", items: [
            "**Subito dopo la partita**: scrivi le tue impressioni, le varianti calcolate e i momenti in cui eri incerto. Se possibile, confrontale con l'avversario.",
            "**Analisi senza motore**: ripercorri la partita e cerca i momenti critici (cambi di struttura, scelte di piano, errori). Scrivi le tue conclusioni.",
            "**Analisi con il motore**: controlla le tue conclusioni. Per ogni errore chiediti di che tipo è: tattico, di valutazione, di calcolo, di tempo, psicologico.",
            "**Le lezioni**: ricava 1-3 regole pratiche da ogni partita e aggiungile al tuo file personale.",
            "**Le statistiche**: ogni tre mesi rileggi il file e individua le debolezze ricorrenti su cui allenarti."
          ] },
          { type: "warn", text: "Il motore valuta, non spiega. Una mossa da +0.3 a +0.1 non è un errore umano significativo; un cambio di piano sbagliato da +1 a 0 lo è. Concentrati sugli errori che cambiano la natura della posizione." },
          { type: "tip", text: "Usa il motore anche al contrario: nelle posizioni critiche gioca contro di lui con il tuo lato e vedi se riesci a mantenere la valutazione. È il miglior allenamento per le posizioni del tuo repertorio." }
        ]
      },
      {
        id: "s9-l3",
        title: "Preparare un torneo",
        minutes: 10,
        content: [
          { type: "p", text: "Un torneo si prepara nelle settimane precedenti, non la sera prima. La preparazione ha tre livelli: tecnico, sugli avversari e personale." },
          { type: "list", items: [
            "**Tecnica (2-4 settimane prima)**: ripassa i file del repertorio, aggiorna le linee con le partite recenti, gioca partite di allenamento con le aperture che userai.",
            "**Avversari (il giorno prima o la mattina)**: studia le aperture che l'avversario gioca più spesso, il suo stile e le sue debolezze. Scegli una linea che lo porti fuori dal suo terreno, non per forza la più forte in assoluto.",
            "**Forma (la settimana prima)**: riduci il carico di studio, curati del sonno, risolvi esercizi facili per arrivare con la mente fresca e fiduciosa.",
            "**Durante il torneo**: routine fissa (sonno, pasti, breve preparazione), niente analisi infinite delle sconfitte durante l'evento."
          ] },
          { type: "tip", text: "Prepara sempre anche un piano B: se l'avversario devia alla terza mossa, sapere già cosa giocare evita di bruciare 20 minuti di orologio e di fiducia." }
        ]
      },
      {
        id: "s9-l4",
        title: "La psicologia del giocatore",
        minutes: 10,
        content: [
          { type: "p", text: "Tra giocatori di livello simile, la differenza la fa spesso la testa. Gli errori più gravi nascono da stati emotivi: euforia dopo un vantaggio, panico dopo un errore, paura di un avversario più forte." },
          { type: "list", items: [
            "**Dopo un errore**: fermati, accetta la nuova situazione e valuta la posizione da zero. La partita non è quella che speravi, ma è ancora una partita.",
            "**In vantaggio**: aumenta la concentrazione invece di rilassarti. Le partite vinte si perdono negli ultimi dieci passi.",
            "**Contro i più forti**: gioca la scacchiera, non il punteggio Elo. I giocatori forti sbagliano più spesso di quanto si pensi, ma solo contro chi resta lucido.",
            "**Dopo una sconfitta**: concediti un momento, poi una breve analisi oggettiva e via al turno successivo. Le serie negative nascono quando la sconfitta precedente gioca la partita successiva.",
            "**Obiettivi di processo**: \"giocare ogni mossa con la routine completa\" è un obiettivo migliore di \"fare 6 punti\"."
          ] },
          { type: "warn", text: "Il nemico peggiore non è la mossa che non hai visto, ma la mossa giocata per impazienza. Se senti fretta, alzati, respira e ricontrolla la posizione." }
        ]
      },
      {
        id: "s9-l5",
        title: "La routine del candidato maestro",
        minutes: 10,
        content: [
          { type: "p", text: "Per salire da 2300 a 2500 servono anni di lavoro costante. Una routine equilibrata conta più di qualche giornata di studio intenso seguita da settimane di pausa." },
          { type: "list", items: [
            "**Calcolo (30%)**: esercizi difficili ogni giorno, risolti a mente e per iscritto.",
            "**Aperture (20%)**: aggiornamento del repertorio e preparazione mirata.",
            "**Partite classiche e strategia (20%)**: una partita commentata al giorno.",
            "**Finali (15%)**: teoria e finali pratici, giocati contro il motore.",
            "**Gioco e analisi (15%)**: tornei a cadenza lunga e analisi approfondita di ogni partita."
          ] },
          { type: "p", text: "Una settimana tipo con 15 ore di studio: 6 ore di calcolo (un'ora al giorno per 6 giorni), 3 ore di aperture, 3 ore di partite classiche, 2 ore di finali, 1 ora di revisione degli errori, più le partite di torneo e la loro analisi." },
          { type: "tip", text: "Lavora con un allenatore o con un compagno di studio di livello simile: confrontare le analisi e allenarsi a vicenda nelle posizioni critiche accelera moltissimo i progressi." }
        ]
      },
      {
        id: "s9-l6",
        title: "Prova finale: esercizi da maestro",
        minutes: 15,
        content: [
          { type: "p", text: "Sei posizioni tratte da partite di allenamento, di difficoltà crescente. Risolvile come in partita: elenca le candidate, calcola le varianti forzate fino in fondo, valuta la posizione finale e solo allora muovi." },
          { type: "exercise", exercise: {
            fen: "r3r1k1/q2b1ppp/n2b1n2/Ppp5/3PP3/3B2NP/2RBN1P1/1R2Q2K w - - 0 30",
            prompt: "Il Nero ha pezzi minori un po' disordinati in d6 e f6. Trova la mossa che ne approfitta.",
            solution: ["e4e5"],
            hint: "Un pedone può attaccare due pezzi contemporaneamente.",
            explanation: "30.e5! forchetta di pedone su d6 e f6. Dopo 30...c4 31.Af5 Axf5 32.Cxf5 il Bianco vince un pezzo: l'Alfiere d6 e il Cavallo f6 restano entrambi sotto attacco."
          } },
          { type: "exercise", exercise: {
            fen: "2r3k1/5p2/1r2p1P1/pb1pPB2/Pp3P2/5Rp1/P1P5/1K1R4 b - - 0 34",
            prompt: "Il Nero muove. Le due Torri bianche sono su case dello stesso colore: approfittane.",
            solution: ["b5e2"],
            hint: "Un Alfiere può attaccare due pezzi lungo due diagonali diverse.",
            explanation: "34...Ae2! attacca la Torre d1 e la Torre f3. Il Bianco può salvarne una sola (35.Txg3 Axd1) e il Nero resta con un pezzo in più."
          } },
          { type: "exercise", exercise: {
            fen: "4r3/5pk1/p1q3pp/4n2b/8/P1Q1P3/1P1K1P2/2R3R1 w - - 0 28",
            prompt: "La Donna bianca e la Torre c1 sono sulla colonna c, dietro c'è la Donna nera. Trova il colpo.",
            solution: ["c3e5", "e8e5", "c1c6"],
            hint: "Muovi la Donna con scacco e lascia lavorare la Torre.",
            explanation: "28.Dxe5+! Txe5 29.Txc6: la Donna cattura il Cavallo con scacco e scopre la Torre c1 sulla Donna c6. Il Bianco resta con un pezzo in più."
          } },
          { type: "exercise", exercise: {
            fen: "r2q2rk/1pp2b2/1b1p1n1N/p3p3/P2PP2n/2P5/1PB2PP1/R1BQR1K1 w - - 0 21",
            prompt: "Il Cavallo h6 è in mezzo all'arrocco nero. Trova la mossa più forte.",
            solution: ["h6f7"],
            hint: "Cattura con scacco e poi guarda la diagonale c1-h6.",
            explanation: "21.Cxf7+! Rh7 22.Ag5: il Bianco ha vinto l'Alfiere e ora il Cavallo f6, inchiodato sulla Donna d8, cade. Il Nero perde ancora materiale."
          } },
          { type: "exercise", exercise: {
            fen: "r5rk/1bp2p1n/p2q1P2/4p1BQ/1p1n4/1BNR4/PPP3PP/5R1K w - - 4 25",
            prompt: "Il pedone f6 soffoca il Re nero. Trova la mossa che crea una minaccia decisiva.",
            solution: ["d3h3"],
            hint: "Raddoppia sulla colonna h.",
            explanation: "25.Th3! minaccia Dxh7#. La difesa 25...Axg2+ 26.Rxg2 Txg5+ 27.Dxg5 Tg8 28.Dg7+! Txg7 29.fxg7+ lascia il Bianco con un vantaggio decisivo."
          } },
          { type: "exercise", exercise: {
            fen: "r4k2/bpp2p2/p2q1r2/Pb6/2P4Q/5N1n/1PB3P1/R3RK2 b - - 0 27",
            prompt: "Il Re bianco in f1 è scoperto. Il Nero muove: trova l'attacco vincente.",
            solution: ["b5c4", "h4c4", "d6g3"],
            hint: "Inizia con uno scacco che allontana la Donna bianca dalla difesa.",
            explanation: "27...Axc4+! 28.Dxc4 Dg3! La Donna bianca è lontana e le minacce ...Dxg2+, ...Txf3 e ...Cf4 sono troppe: il Bianco non può parare tutto."
          } }
        ]
      }
    ]
  }
];
