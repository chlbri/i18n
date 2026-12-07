/**
 * A message template paired with the options needed to format its arguments.
 *
 * Instances are created through {@linkcode defineTranslation} and consumed by
 * {@linkcode getTranslation}.
 *
 * @template S - Literal message string, including typed placeholders.
 * @template T - Shape of the associated formatting options.
 */
export class CustomMessage<S extends string = string, T = unknown> {
  /**
   * Stores the message template and its formatting options.
   *
   * @param _translate - Message template to store.
   * @param _args - Formatting options associated with the template.
   */
  constructor(
    /** Message template held by this instance. */
    private _translate: S,
    /** Formatting options associated with the template. */
    private _args: T,
  ) {}

  /**
   * Message template passed to the formatter.
   *
   * @returns The stored template string.
   */
  get translate() {
    return this._translate;
  }

  /**
   * Formatting options associated with the message.
   *
   * @returns The stored options.
   */
  get args() {
    return this._args;
  }
}
