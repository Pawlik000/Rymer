
export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface RhymeWithExplanation {
  rhyme: string;
  explanation: string;
}
