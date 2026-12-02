import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { JOB_STAGE_TARGET } from '@linkedapi/node';
import { Args, Flags } from '@oclif/core';

export default class JobsUnarchive extends BaseCommand {
  static override description = `Take a job out of the archived stage of the account's job tracker into the stage you name.

A job already in that stage succeeds without changes; a job in any other stage fails with jobNotArchived, so move it with 'jobs stage' instead.

LinkedIn decides which stages it offers for each job: a stage it does not offer fails with stageNotAvailable. To move an archived job to an earlier stage, unarchive it to applied and move it from there with 'jobs stage'. stageNotHonoured: the job moved, but to another stage; do not retry, read it back with 'jobs tracked'.`;

  static override args = {
    url: Args.string({
      description: 'LinkedIn job URL',
      required: true,
    }),
  };

  static override flags = {
    ...BaseCommand.baseFlags,
    stage: Flags.string({
      description: 'Stage to take the job into',
      options: Object.values(JOB_STAGE_TARGET),
      required: true,
    }),
  };

  static override examples = [
    '<%= config.bin %> jobs unarchive https://www.linkedin.com/jobs/view/4416248954/ --stage saved',
    '<%= config.bin %> jobs unarchive https://www.linkedin.com/jobs/view/4416248954/ --stage applied --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(JobsUnarchive);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runVoidWorkflow(
        client.unarchiveJob,
        { jobUrl: args.url, stage: flags.stage },
        { isQuiet: flags.quiet },
      );

      formatVoidOutput({
        successMessage: 'Unarchive job completed.',
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
