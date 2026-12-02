import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { JOB_STAGE } from '@linkedapi/node';
import { Args, Flags } from '@oclif/core';

export default class JobsArchive extends BaseCommand {
  static override description = `Move a job in the account's job tracker to the archived stage.

The job keeps its markedAppliedDate, and 'jobs unarchive' takes it out of archived again. A job already archived succeeds without changes. A job that is not in the tracker fails with jobNotTracked: save it with 'jobs save' first.`;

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
    '<%= config.bin %> jobs archive https://www.linkedin.com/jobs/view/4416248954/',
    '<%= config.bin %> jobs archive https://www.linkedin.com/jobs/view/4416248954/ --current-stage saved --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(JobsArchive);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runVoidWorkflow(
        client.archiveJob,
        {
          jobUrl: args.url,
          ...(flags['current-stage'] === undefined ? {} : { currentStage: flags['current-stage'] }),
        },
        { isQuiet: flags.quiet },
      );

      formatVoidOutput({
        successMessage: 'Archive job completed.',
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
