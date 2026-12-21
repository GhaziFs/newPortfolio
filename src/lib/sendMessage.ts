export type Message = {
  name: string;
  email: string;
  message: string;
  /** The hidden field: people leave it empty, spam robots fill it. */
  trap: string;
};

/**
 * Sends a message from the typewriter to Ghazi. Resolves when it is off, throws when it is not: the
 * typewriter then prints an error on the paper and keeps the text.
 *
 * NOT CONNECTED YET: nothing is sent, and it always succeeds. Connect it to an email service here
 * before the site is published (see CLAUDE.md); nothing else has to change.
 */
export async function sendMessage({ trap, ...message }: Message): Promise<void> {
  // A robot: answer as if it worked, and drop it.
  if (trap) return;
  void message;
}
