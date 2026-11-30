import { LinkedApiError, LinkedApiWorkflowTimeoutError } from '@linkedapi/node';

import { EXIT_CODE, TExitCode } from './exit-codes';

interface TCliError {
  exitCode: TExitCode;
  error: string;
  message: string;
  workflowId?: string;
  hint?: string;
}

export function mapLinkedApiErrorToCliError(error: LinkedApiError): TCliError {
  if (error instanceof LinkedApiWorkflowTimeoutError) {
    return {
      exitCode: EXIT_CODE.TIMEOUT,
      error: 'workflowTimeout',
      message: `Workflow timed out. Use 'linkedin workflow status ${error.workflowId} --wait' to continue polling.`,
      workflowId: error.workflowId,
    };
  }

  switch (error.type) {
    case 'linkedApiTokenRequired':
    case 'invalidLinkedApiToken':
    case 'identificationTokenRequired':
    case 'invalidIdentificationToken':
      return {
        exitCode: EXIT_CODE.AUTH,
        error: error.type,
        message: error.message,
        hint: 'Run "linkedin account update" to refresh your tokens.',
      };

    case 'subscriptionRequired':
      return {
        exitCode: EXIT_CODE.SUBSCRIPTION,
        error: error.type,
        message: error.message,
      };

    case 'plusPlanRequired':
      return {
        exitCode: EXIT_CODE.SUBSCRIPTION,
        error: error.type,
        message: error.message,
        hint: 'Sales Navigator actions need a Plus seat and a Sales Navigator subscription on the LinkedIn account – switch your subscription to Plus at https://app.linkedapi.io/accounts (Manage Subscription → Billing & Invoices). Your LinkedIn account stays connected.',
      };

    case 'trialLimitReached':
      return {
        exitCode: EXIT_CODE.SUBSCRIPTION,
        error: error.type,
        message: error.message,
        hint: 'Open the URL in the error to pick a plan. Your LinkedIn account stays connected.',
      };

    case 'insufficientEnrichmentCredits':
      return {
        exitCode: EXIT_CODE.SUBSCRIPTION,
        error: error.type,
        message: error.message,
        hint: 'Email lookups through the provider are paid with enrichment credits – buy a pack at https://app.linkedapi.io/enrichment. A lookup that finds nothing uses no credits.',
      };

    case 'linkedinAccountSignedOut':
    case 'languageNotSupported':
      return {
        exitCode: EXIT_CODE.ACCOUNT,
        error: error.type,
        message: error.message,
      };

    case 'accountNotFound':
    case 'accountIdRequired':
    case 'sessionNotFound':
    case 'noAvailableSeats':
    case 'dailyConnectionAttemptsExceeded':
    case 'signalNotFound':
    case 'signalLimitReached':
    case 'signalStopped':
      return {
        exitCode: EXIT_CODE.VALIDATION,
        error: error.type,
        message: error.message,
      };

    case 'tooManyRequests':
      return {
        exitCode: EXIT_CODE.RATE_LIMIT,
        error: error.type,
        message: error.message,
      };

    case 'invalidRequestPayload':
    case 'invalidWorkflow':
      return {
        exitCode: EXIT_CODE.VALIDATION,
        error: error.type,
        message: error.message,
      };

    case 'httpError':
      return {
        exitCode: EXIT_CODE.NETWORK,
        error: error.type,
        message: error.message,
      };

    default:
      return {
        exitCode: EXIT_CODE.GENERAL,
        error: error.type,
        message: error.message,
      };
  }
}

export function writeErrorToStderr(cliError: TCliError): void {
  const output: Record<string, unknown> = {
    error: cliError.error,
    message: cliError.message,
  };

  if (cliError.workflowId) {
    output.workflowId = cliError.workflowId;
  }

  process.stderr.write(JSON.stringify(output) + '\n');

  if (cliError.hint) {
    process.stderr.write(`\n${cliError.hint}\n`);
  }
}
