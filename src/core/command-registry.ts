export interface CommandContext {
  notify(message: string): void;
}

export interface EditorCommand {
  id: string;
  title: string;
  keybinding?: string;
  run(context: CommandContext): void | Promise<void>;
}

export class CommandRegistry {
  private readonly commands = new Map<string, EditorCommand>();

  register(command: EditorCommand): () => void {
    if (!command.id.trim()) throw new TypeError("Command id is required.");
    if (this.commands.has(command.id)) {
      throw new Error(`Command already registered: ${command.id}`);
    }
    this.commands.set(command.id, command);
    return () => this.commands.delete(command.id);
  }

  execute(id: string, context: CommandContext): boolean {
    const command = this.commands.get(id);
    if (!command) return false;
    void command.run(context);
    return true;
  }

  search(query: string): EditorCommand[] {
    const term = query.trim().toLocaleLowerCase();
    return [...this.commands.values()].filter(command =>
      command.title.toLocaleLowerCase().includes(term) ||
      command.id.toLocaleLowerCase().includes(term)
    );
  }

  list(): readonly EditorCommand[] {
    return [...this.commands.values()];
  }
}
