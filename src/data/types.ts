// Tipi condivisi per i contenuti dell'app (aperture, puzzle, percorso di studio).

export type Level = 'principiante' | 'intermedio' | 'avanzato';

export interface Opening {
  eco: string;            // es. "C50"
  name: string;           // nome italiano, es. "Partita Italiana: Giuoco Piano"
  family: string;         // gruppo, es. "Partita Italiana"
  moves: string;          // SAN separate da spazi, senza numeri: "e4 e5 Nf3 Nc6 Bc4 Bc5"
  side: 'white' | 'black' | 'both'; // per chi è pensata
  level: Level;
  description: string;    // 1-3 frasi in italiano
  ideas: string[];        // 2-5 piani/idee chiave in italiano
}

// Il giocatore che risolve muove per primo (è il lato al tratto nel FEN).
// moves alterna: risolutore, avversario, risolutore, ... e finisce sempre con una mossa del risolutore.
export interface Puzzle {
  id: string;
  fen: string;
  moves: string[];        // UCI, es. ["e2e4","e7e5"], promozione "e7e8q"
  rating: number;         // 400..2800
  themes: string[];       // chiavi di PUZZLE_THEMES
  title?: string;
}

export interface Exercise {
  fen: string;
  prompt: string;         // cosa deve fare lo studente
  solution: string[];     // UCI, stesso formato dei puzzle (risolutore per primo)
  hint?: string;
  explanation: string;    // spiegazione mostrata dopo
}

export type Block =
  | { type: 'h'; text: string }
  | { type: 'p'; text: string }                 // supporta **grassetto**
  | { type: 'list'; items: string[] }
  | { type: 'tip'; text: string }
  | { type: 'warn'; text: string }
  | { type: 'board'; fen: string; caption: string; arrows?: string[]; highlights?: string[]; orientation?: 'white' | 'black' }
  | { type: 'line'; fen?: string; moves: string; caption: string } // sequenza SAN dimostrativa da sfogliare
  | { type: 'exercise'; exercise: Exercise }
  | { type: 'drill'; fen: string; goal: 'win' | 'draw'; caption: string }; // giocare la posizione contro il motore

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  content: Block[];
}

export interface Stage {
  id: string;
  title: string;
  eloFrom: number;
  eloTo: number;
  summary: string;
  goals: string[];
  habits: string[];       // abitudini/routine di allenamento consigliate per questo livello
  recommendedBotElo: number;
  lessons: Lesson[];
}
