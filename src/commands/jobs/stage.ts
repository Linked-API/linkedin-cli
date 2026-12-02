import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { JOB_STAGE, JOB_STAGE_TARGET } from '@linkedapi/node';
import { Args, Flags } from '@oclif/core';

export default class JobsStage extends BaseCommand {
  static override description = `Move a job in the account's job tracker to another stage.

It records a stage in the account's own tracker and submits no application. A job already in the requested stage succeeds without changes.

A job that is not in the tracker fails with jobNotTracked: save it with 'jobs save' first. An archived job fails with jobArchived: unarchive it with 'jobs unarchive' first; to move an archived job to an earlier stage, unarchive it to applied and move it from there.

LinkedIn decides which stages it offers for each job. stageNotAvailable: the stage is not offered; read the current stage with 'jobs tracked' and ask for another. stageManagedByLinkedIn: the stage cannot be changed. stageNotHonoured: the job moved, but to another stage; do not retry, read it back with 'jobs tracked'.`;

  static override args = {
    url: Args.string({
      description: 'LinkedIn job URL',
      required: true,
    }),
  };

  static override flags = {
    ...BaseCommand.baseFlags,
    stage: Flags.string({
      description: 'Stage to move the job to; a job moved to inProgress reads back as clickedApply',
      options: Object.values(JOB_STAGE_TARGET),
      required: true,
    }),
    'current-stage': Flags.string({
      description:
        'The stage the job is in now; it is searched first, which is faster and avoids trackerTooLarge',
      options: Object.values(JOB_STAGE),
    }),
  };

  static override examples = [
    '<%= config.bin %> jobs stage https://www.linkedin.com/jobs/view/4416248954/ --stage applied',
    '<%= config.bin %> jobs stage https://www.linkedin.com/jobs/view/4416248954/ --stage interview --current-stage applied --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(JobsStage);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runVoidWorkflow(
        client.setJobStage,
        {
          jobUrl: args.url,
          stage: flags.stage,
          ...(flags['current-stage'] === undefined ? {} : { currentStage: flags['current-stage'] }),
        },
        { isQuiet: flags.quiet },
      );

      formatVoidOutput({
        successMessage: 'Set job stage completed.',
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
