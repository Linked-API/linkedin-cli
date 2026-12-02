import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { Args } from '@oclif/core';

export default class JobsSave extends BaseCommand {
  static override description = `Save a LinkedIn job to the account's job tracker, in the saved stage.

A job that is already saved stays saved. A job that was unsaved or deleted and is saved again comes back without its earlier markedAppliedDate.`;

  static override args = {
    url: Args.string({
      description: 'LinkedIn job URL',
      required: true,
    }),
  };

  static override flags = {
    ...BaseCommand.baseFlags,
  };

  static override examples = [
    '<%= config.bin %> jobs save https://www.linkedin.com/jobs/view/4416248954/',
    '<%= config.bin %> jobs save https://www.linkedin.com/jobs/view/4416248954/ --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(JobsSave);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runVoidWorkflow(
        client.saveJob,
        { jobUrl: args.url },
        { isQuiet: flags.quiet },
      );

      formatVoidOutput({
        successMessage: 'Save job completed.',
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
