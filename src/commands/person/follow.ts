import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { Args } from '@oclif/core';

export default class PersonFollow extends BaseCommand {
  static override description =
    'Follow a LinkedIn person. Following sends no connection request. Following a person you already follow succeeds without changing anything. Each success counts toward the stPersonProfileViews limit.';

  static override args = {
    url: Args.string({
      description: 'LinkedIn person URL',
      required: true,
    }),
  };

  static override flags = {
    ...BaseCommand.baseFlags,
  };

  static override examples = [
    '<%= config.bin %> person follow https://www.linkedin.com/in/john-doe',
    '<%= config.bin %> person follow https://www.linkedin.com/in/john-doe --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(PersonFollow);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runVoidWorkflow(
        client.followPerson,
        { personUrl: args.url },
        { isQuiet: flags.quiet },
      );

      formatVoidOutput({
        successMessage: 'Person followed.',
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
