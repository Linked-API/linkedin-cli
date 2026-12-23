import { BaseCommand } from '@base-command';
import { formatOutput } from '@core/output/formatter';
import { runWorkflow } from '@core/workflow/workflow-runner';
import type { TNvThreadSummary, TThreadSummary } from '@linkedapi/node';
import { Flags } from '@oclif/core';

export default class InboxThreads extends BaseCommand {
  static override readonly description =
    'List one-to-one conversations with people, newest activity first. Choose a standard inbox folder or use --nv for Sales Navigator. Either inbox opens a conversation while it is read, which marks it as read and can send a read receipt. Use "message get <hashedUrl>" to load a standard conversation and "navigator message get <hashedUrl>" for a Sales Navigator one';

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
    'older-than': Flags.string({
      description:
        'Minimum age of the last activity, in the same format as --newer-than. Must be shorter than --newer-than when both are given',
    }),
    folder: Flags.string({
      description:
        "Standard inbox mailbox (default focused). LinkedIn's new messaging page supports only focused; unavailable mailboxes return folderUnavailable",
      options: ['focused', 'other', 'archived', 'spam'],
      exclusive: ['nv'],
    }),
    nv: Flags.boolean({
      description: 'Read the Sales Navigator inbox; has no folder picker and marks nothing as read',
      default: false,
    }),
  };

  static override readonly examples = [
    '<%= config.bin %> inbox threads',
    '<%= config.bin %> inbox threads --limit 100 --newer-than 2w --json',
    '<%= config.bin %> inbox threads --older-than 1d --folder archived --json',
    '<%= config.bin %> inbox threads --nv --newer-than 2w --older-than 1d --json',
  ];

  public async run(): Promise<void> {
    const { flags } = await this.parse(InboxThreads);
    const client = await this.buildAuthenticatedClient();
    const params = {
      ...(flags.limit === undefined ? {} : { limit: flags.limit }),
      ...(flags['newer-than'] === undefined ? {} : { newerThan: flags['newer-than'] }),
      ...(flags['older-than'] === undefined ? {} : { olderThan: flags['older-than'] }),
      ...(flags.folder === undefined ? {} : { folder: flags.folder }),
    };

    try {
      const operation = flags.nv ? client.nvRetrieveThreads : client.retrieveThreads;
      const result = await runWorkflow<Array<TThreadSummary | TNvThreadSummary>>(
        operation,
        params,
        {
          isQuiet: flags.quiet,
        },
      );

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
