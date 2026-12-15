import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { Args } from '@oclif/core';
import { buildPostTarget } from '@utils/post-target';

export default class PostUnsave extends BaseCommand {
  static override description =
    'Unsave a post from the account’s saved list. Already unsaved posts remain unchanged.';

  static override args = {
    url: Args.string({
      description: 'LinkedIn post URL or URN',
      required: true,
    }),
  };

  static override flags = {
    ...BaseCommand.baseFlags,
  };

  static override examples = [
    '<%= config.bin %> post unsave https://www.linkedin.com/feed/update/urn:li:activity:1234567890123456789',
    '<%= config.bin %> post unsave urn:li:activity:1234567890123456789 --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(PostUnsave);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runVoidWorkflow(client.unsavePost, buildPostTarget(args.url), {
        isQuiet: flags.quiet,
      });

      formatVoidOutput({
        successMessage: 'Unsave post completed.',
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
