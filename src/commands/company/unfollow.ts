import { BaseCommand } from '@base-command';
import { formatVoidOutput } from '@core/output/formatter';
import { runVoidWorkflow } from '@core/workflow/workflow-runner';
import { Args } from '@oclif/core';

export default class CompanyUnfollow extends BaseCommand {
  static override description =
    'Unfollow a LinkedIn company page. Unfollowing a company you do not follow succeeds without changing anything. Each success counts toward the stCompanyPageViews limit.';

  static override args = {
    url: Args.string({
      description: 'LinkedIn company URL',
      required: true,
    }),
  };

  static override flags = {
    ...BaseCommand.baseFlags,
  };

  static override examples = [
    '<%= config.bin %> company unfollow https://www.linkedin.com/company/microsoft',
    '<%= config.bin %> company unfollow https://www.linkedin.com/company/microsoft --json',
  ];

  public async run(): Promise<void> {
    const { args, flags } = await this.parse(CompanyUnfollow);

    const client = await this.buildAuthenticatedClient();

    try {
      const result = await runVoidWorkflow(
        client.unfollowCompany,
        { companyUrl: args.url },
        { isQuiet: flags.quiet },
      );

      formatVoidOutput({
        successMessage: 'Company unfollowed.',
        errors: result.errors,
        isJson: flags.json,
        isQuiet: flags.quiet,
      });
    } catch (error) {
      this.handleError(error);
    }
  }
}
