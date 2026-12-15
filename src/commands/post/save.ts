import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { Args } from '@oclif/core';
import { buildPostTarget } from '@utils/post-target';

export default class PostSave extends BaseCommand {
  static override description =
    'Save a post to the account’s saved list. Already saved posts remain unchanged.';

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
    '<%= config.bin %> post save https://www.linkedin.com/feed/update/urn:li:activity:1234567890123456789',
    '<%= config.bin %> post save urn:li:activity:1234567890123456789 --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(PostSave);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runVoidWorkflow(client.savePost, buildPostTarget(args.url), {
        isQuiet: flags.quiet,
      });

      formatVoidOutput({
        successMessage: 'Save post completed.',
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
