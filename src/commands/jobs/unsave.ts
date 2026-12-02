import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { Args } from '@oclif/core';

export default class JobsUnsave extends BaseCommand {
  static override description = `Unsave a LinkedIn job, taking it out of the account's job tracker.

The job loses its markedAppliedDate. A job that is not saved stays unsaved. When it fails with saveControlNotOffered, use 'jobs delete' to take the job out of the tracker.`;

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
    '<%= config.bin %> jobs unsave https://www.linkedin.com/jobs/view/4416248954/',
    '<%= config.bin %> jobs unsave https://www.linkedin.com/jobs/view/4416248954/ --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(JobsUnsave);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runVoidWorkflow(
        client.unsaveJob,
        { jobUrl: args.url },
        { isQuiet: flags.quiet },
      );

      formatVoidOutput({
        successMessage: 'Unsave job completed.',
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
