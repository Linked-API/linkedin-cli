import { BaseCommand } from '@base-command';
import { formatOutput } from '@core/output/formatter';
import { runWorkflow } from '@core/workflow/workflow-runner';
import { JOB_STAGE } from '@linkedapi/node';
import { Flags } from '@oclif/core';

export default class JobsTracked extends BaseCommand {
  static override description = `Retrieve the jobs in one stage of the account's LinkedIn job tracker.

Each job carries postedDate (how long ago it was posted) and markedAppliedDate (how long ago it first reached applied or a later stage, or null). markedAppliedDate is not proof that an application was sent.`;

  static override flags = {
    ...BaseCommand.baseFlags,
    stage: Flags.string({
      description:
        'Stage to read: saved, draft (an application started on LinkedIn and not submitted), clickedApply, applied, interview or archived',
      options: Object.values(JOB_STAGE),
      required: true,
    }),
    limit: Flags.integer({
      description: 'Max jobs to return, from 1 to 100 (default 10)',
      min: 1,
      max: 100,
    }),
  };

  static override examples = [
    '<%= config.bin %> jobs tracked --stage saved',
    '<%= config.bin %> jobs tracked --stage applied --limit 50 --json',
  ];

  public async run(): Promise<void> {
    const { flags } = await this.parse(JobsTracked);

    const client = await this.buildAuthenticatedClient();

    const params: Record<string, unknown> = {
      stage: flags.stage,
    };
    if (flags.limit) params.limit = flags.limit;

    try {
      const result = await runWorkflow(client.retrieveTrackedJobs, params, {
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
