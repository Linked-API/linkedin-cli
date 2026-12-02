import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { JOB_STAGE } from '@linkedapi/node';
import { Args, Flags } from '@oclif/core';

export default class JobsDelete extends BaseCommand {
  static override description = `Remove a job from the account's job tracker permanently.

The job loses its markedAppliedDate. Use it to take a job out of the tracker when 'jobs unsave' fails with saveControlNotOffered. A job that is not in the tracker fails with jobNotTracked.`;

  static override args = {
    url: Args.string({
      description: 'LinkedIn job URL',
      required: true,
    }),
  };

  static override flags = {
    ...BaseCommand.baseFlags,
    'current-stage': Flags.string({
      description:
        'The stage the job is in now; it is searched first, which is faster and avoids trackerTooLarge',
      options: Object.values(JOB_STAGE),
    }),
  };

  static override examples = [
    '<%= config.bin %> jobs delete https://www.linkedin.com/jobs/view/4416248954/',
    '<%= config.bin %> jobs delete https://www.linkedin.com/jobs/view/4416248954/ --current-stage applied --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(JobsDelete);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runVoidWorkflow(
        client.deleteTrackedJob,
        {
          jobUrl: args.url,
          ...(flags['current-stage'] === undefined ? {} : { currentStage: flags['current-stage'] }),
        },
        { isQuiet: flags.quiet },
      );

      formatVoidOutput({
        successMessage: 'Delete tracked job completed.',
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
