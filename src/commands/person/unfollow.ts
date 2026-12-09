import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { Args } from '@oclif/core';

export default class PersonUnfollow extends BaseCommand {
  static override description =
    'Unfollow a LinkedIn person. A connection with the person stays. Unfollowing a person you do not follow succeeds without changing anything. Each success counts toward the stPersonProfileViews limit.';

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
    '<%= config.bin %> person unfollow https://www.linkedin.com/in/john-doe',
    '<%= config.bin %> person unfollow https://www.linkedin.com/in/john-doe --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(PersonUnfollow);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runVoidWorkflow(
        client.unfollowPerson,
        { personUrl: args.url },
        { isQuiet: flags.quiet },
      );

      formatVoidOutput({
        successMessage: 'Person unfollowed.',
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
