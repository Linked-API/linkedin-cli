import { BaseCommand } from '@base-command';
import { formatOutput } from '@core/output/formatter';
import { runWorkflow } from '@core/workflow/workflow-runner';
import { Flags } from '@oclif/core';

export default class InboxThreads extends BaseCommand {
  static override readonly description =
    'List the conversations of the LinkedIn inbox, newest activity first. Focused inbox, one-to-one conversations with members only. Pass a hashedUrl to "message get" to read a conversation';

  static override readonly flags = {
    ...BaseCommand.baseFlags,
    limit: Flags.integer({
      description: 'Max conversations to retrieve (1-500, default 50)',
      min: 1,
      max: 500,
    }),
    'newer-than': Flags.string({
      description:
        'Maximum age of the last activity: a positive whole number with h, d, w or mo, such as 12h, 5d, 2w or 3mo. Above three weeks, use months. Omit for no age bound',
    }),
  };

  static override readonly examples = [
    '<%= config.bin %> inbox threads',
    '<%= config.bin %> inbox threads --limit 100 --newer-than 2w --json',
  ];

  public async run(): Promise<void> {
    const { flags } = await this.parse(InboxThreads);
    const client = await this.buildAuthenticatedClient();
    const params = {
      ...(flags.limit === undefined ? {} : { limit: flags.limit }),
      ...(flags['newer-than'] === undefined ? {} : { newerThan: flags['newer-than'] }),
    };

    try {
      const result = await runWorkflow(client.retrieveThreads, params, {
        isQuiet: flags.quiet,
      });

      formatOutput({
        data: result.data,
        errors: result.errors,
        isJson: flags.json,
        fields: flags.fields,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
