// types/index.ts

// 1. Individual Chat Message
export interface IMessage {
  _id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt?: Date;
}

export interface IConflicts {
  oldMemoryId: string;
  // newMemoryId: string;
  oldFact: string;
  newFact: string;
}
// 2. Full Chat Session
export interface IChat {
  _id?: string;
  title: string;
  messages: IMessage[];
  createdAt?: Date;
  updatedAt?: Date;
}

// 3. The Long-Term Memory Fact (For Track 1)
export interface IMemoryFact {
  _id?: string;
  chatId: string;       // To track which conversation this fact came from
  category: "preference" | "technical" | "personal" | "project_rule";
  fact: string;         // e.g., "Prefers dark mode and Tailwind CSS"
  isActive: boolean;    // To handle the "timely forgetting" requirement
  createdAt?: Date;

}