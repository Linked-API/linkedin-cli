import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { Flags } from '@oclif/core';

export default class ConnectionWithdrawPending extends BaseCommand {
  static override readonly description =
    'Withdraw pending outgoing connection requests, oldest matching first. Cannot be undone; re-inviting is blocked for up to three weeks.';

  static override readonly flags = {
    ...BaseCommand.baseFlags,
    'older-than': Flags.string({
      description:
        'Minimum age: a positive whole number with h, d, w or mo, such as 12h, 5d, 2w or 3mo. Above three weeks, use months. Omit for no age filter',
    }),
    limit: Flags.integer({
      description: 'Max requests to withdraw (1-50, default 20)',
      min: 1,
      max: 50,
    }),
  };

  static override readonly examples = [
    '<%= config.bin %> connection withdraw-pending --older-than 3mo --limit 20 --json',
  ];

  public async run(): Promise<void> {
    const { flags } = await this.parse(ConnectionWithdrawPending);
    const client = await this.buildAuthenticatedClient();
    const params = {
      ...(flags['older-than'] === undefined ? {} : { olderThan: flags['older-than'] }),
      ...(flags.limit === undefined ? {} : { limit: flags.limit }),
    };

    try {
      const result = await runVoidWorkflow(client.withdrawConnectionRequests, params, {
        isQuiet: flags.quiet,
      });

      formatVoidOutput({
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
        successMessage: 'Pending request withdrawal completed.',
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
